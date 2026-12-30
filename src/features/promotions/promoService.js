// Feature: Promotions code
// Owner: 2410997
import {
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase.js";
import { normaliseCode } from "./promoUtils.js";

export class PromoError extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason;
  }
}

const MESSAGES = {
  "not-found": "This code is not valid for the shops in your cart.",
  inactive: "That promo code is no longer active.",
  expired: "That promo code has expired.",
  full: "That promo code has been fully claimed.",
  "already-redeemed": "You have already redeemed this code.",
};
const failure = (reason) => new PromoError(reason, MESSAGES[reason]);

const promoRef = (vendorId, code) =>
  doc(db, "vendors", vendorId, "promos", code);
const redemptionRef = (vendorId, code, uid) =>
  doc(db, "vendors", vendorId, "promos", code, "redemptions", uid);

function assertUsable(promo) {
  if (promo.deleted) throw failure("not-found");
  if (promo.expiresAt && promo.expiresAt.toMillis() < Date.now())
    throw failure("expired");
  if (!promo.active) throw failure("inactive");
  if (promo.maxUses > 0 && (promo.usedCount ?? 0) >= promo.maxUses)
    throw failure("full");
}

export function subscribeToPromos(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, "vendors", vendorId, "promos"),
    (snapshot) => {
      const promos = snapshot.docs
        .map((d) => ({
          ...d.data({ serverTimestamps: "estimate" }),
          id: d.id,
        }))
        .filter((p) => !p.deleted); // "deleted" codes are hidden, not removed
      promos.sort(
        (a, b) =>
          (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0),
      );
      onData(promos);
    },
    onError,
  );
}

export async function createPromo(
  vendorId,
  { code, type, value, minSpend, expiresAt, description, maxUses },
) {
  const clean = normaliseCode(code);
  //for prevent same promotion code
  if ((await getDoc(promoRef(vendorId, clean))).exists()) {
    throw new PromoError("taken", "You already have a code with that name.");
  }
  await setDoc(promoRef(vendorId, clean), {
    code: clean,
    type,
    value,
    minSpend: minSpend || 0,
    description: description || "",
    maxUses: maxUses || 0, // 0 = no limit
    usedCount: 0,
    active: true,
    deleted: false,
    expiresAt: expiresAt || null,
    createdAt: serverTimestamp(),
  });
}

export const setPromoActive = (vendorId, code, active) =>
  updateDoc(promoRef(vendorId, code), { active });

export const deletePromo = (vendorId, code) =>
  updateDoc(promoRef(vendorId, code), { deleted: true, active: false });

export async function findPromo(rawCode, uid, vendorIds) {
  const code = normaliseCode(rawCode);
  let alreadyUsed = false;
  let reason = "not-found";

  for (const vendorId of vendorIds) {
    const snap = await getDoc(promoRef(vendorId, code));
    if (!snap.exists()) continue;
    const promo = { ...snap.data(), vendorId, code: snap.id };
    try {
      assertUsable(promo);
    } catch (err) {
      reason = err.reason;
      continue;
    }
    if ((await getDoc(redemptionRef(vendorId, code, uid))).exists()) {
      alreadyUsed = true;
      continue;
    }
    return promo;
  }
  throw failure(alreadyUsed ? "already-redeemed" : reason);
}

export async function hasRedeemed(promo, uid) {
  return (
    await getDoc(redemptionRef(promo.vendorId, promo.code, uid))
  ).exists();
}

export async function addRedemptionToBatch(batch, promo, uid) {
  const fresh = await getDoc(promoRef(promo.vendorId, promo.code));
  if (!fresh.exists()) throw failure("not-found");
  assertUsable(fresh.data());
  if (await hasRedeemed(promo, uid)) throw failure("already-redeemed");
  batch.set(redemptionRef(promo.vendorId, promo.code, uid), {
    uid,
    redeemedAt: serverTimestamp(),
  });
  batch.update(promoRef(promo.vendorId, promo.code), {
    usedCount: increment(1),
  });
}