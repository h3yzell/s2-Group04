import { collection, doc, onSnapshot, query, where, addDoc, setDoc, deleteDoc, writeBatch, serverTimestamp, getDocs } from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

function readDocument(snapshot) {
    return { ...snapshot.data(), id: snapshot.id }
}

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
    const q = query(collection(db, 'vendors'), where('approved', '==', true))
    return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToMyVendor(uid, onData, onError) {
    const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
    // pending: a change to this shop is still waiting on this phone
    return onSnapshot(q, { includeMetadataChanges: true }, (s) => {
        const shop = s.docs[0]
        onData(shop ? { ...readDocument(shop), pending: shop.metadata.hasPendingWrites } : null)
    }, onError)
}

export function subscribeToPendingVendors(onData, onError) {
    const q = query(collection(db, 'vendors'), where('approved', '==', false))
    return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
    return addDoc(collection(db, 'vendors'), {
        name, location, openHours, isOpen: false,
        approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
    })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
    const batch = writeBatch(db)
    batch.update(doc(db, 'vendors', vendor.id), { approved: true })
    batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
    await batch.commit()
}

export async function addMenuItem(vendorId, item) {
    const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
    await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

export function subscribeToVendor(vendorId, onData, onError) {
    return onSnapshot(
        doc(db, 'vendors', vendorId),
        { includeMetadataChanges: true },
        (snapshot) => onData(snapshot.exists()
            ? { ...readDocument(snapshot), fromCache: snapshot.metadata.fromCache }
            : null),
        onError,
    )
}

export function subscribeToMenu(vendorId, onData, onError) {
    return onSnapshot(
        collection(db, 'vendors', vendorId, 'menu'),
        { includeMetadataChanges: true },
        (snapshot) => onData(snapshot.docs.map((item) => ({
            ...readDocument(item),
            vendorId,
            pending: item.metadata.hasPendingWrites,
        }))),
        onError,
    )
}

export async function loadLegacyCartVendors() {
    const snapshot = await getDocs(query(collection(db, 'vendors'), where('approved', '==', true)))
    const menus = await Promise.all(snapshot.docs.map(async (vendor) => {
        const menu = await getDocs(collection(vendor.ref, 'menu'))
        return menu.docs.map((item) => [item.id, {
            vendorId: vendor.id,
            vendorName: vendor.data().name,
            vendorOwnerUid: vendor.data().ownerUid ?? null,
        }])
    }))
    return new Map(menus.flat())
}

// Shops already in Firestore are skipped, so seeding again never resets an owner or a vendor's edits.
export async function seedDemoData(vendors) {
    const existing = await getDocs(collection(db, 'vendors'))
    const existingIds = existing.docs.map((vendor) => vendor.id)
    const newVendors = vendors.filter((vendor) => !existingIds.includes(vendor.id))
    const batch = writeBatch(db)

    for (const { id, menu, ...vendor } of newVendors) {
        batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
        for (const { id: itemId, ...item } of menu) {
            batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
        }
    }

    await batch.commit()
    return newVendors.length
}
