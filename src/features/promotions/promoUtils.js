// Feature: Promotions code
// Owner: 2410997
export function normaliseCode(code) {
  return String(code).trim().toUpperCase().replace(/\s+/g, "");
}

export function eligibleSubtotal(cart, vendorId) {
  return cart
    .filter((line) => line.item.vendorId === vendorId)
    .reduce((sum, line) => sum + line.item.price * line.qty, 0);
}

export function discountFor(promo, eligible) {
  if (!promo || eligible <= 0) return 0;
  if (promo.minSpend && eligible < promo.minSpend) return 0;
  const raw =
    promo.type === "percent" ? (eligible * promo.value) / 100 : promo.value;
  return Math.round(Math.min(raw, eligible) * 100) / 100;
}

export function describePromo(promo) {
  return promo.type === "percent"
    ? `${promo.value}% off`
    : `RM ${promo.value.toFixed(2)} off`;
}

export function validatePromoForm(values) {
  const errors = {};
  if (!/^[A-Z0-9]{4,20}$/.test(normaliseCode(values.code))) {
    errors.code = "Use 4–20 letters or numbers, no spaces.";
  }
  const value = Number(values.value);
  if (!values.value || Number.isNaN(value) || value <= 0) {
    errors.value = "Enter a discount bigger than 0.";
  } else if (values.type === "percent" && value > 100) {
    errors.value = "A percentage cannot be more than 100.";
  }
  if (values.minSpend && Number(values.minSpend) < 0) {
    errors.minSpend = "Minimum spend cannot be negative.";
  }
    if (values.maxUses && !/^[1-9]\d*$/.test(String(values.maxUses).trim())) {
    errors.maxUses = "Use a whole number of 1 or more, or leave it empty.";
  }
  if (values.description && values.description.trim().length > 100) {
    errors.description = "Keep the description under 100 characters.";
  }
  return errors;
}
export function promoStatus(promo, now = Date.now()) {
  if (promo.expiresAt && promo.expiresAt.toMillis() < now) return "expired";
  if (promo.maxUses > 0 && (promo.usedCount ?? 0) >= promo.maxUses) return "full";
  return promo.active ? "active" : "off";
}