// Feature: Promotions code
// Owner: 2410997
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { findPromo } from "./promoService.js";
import { describePromo } from "./promoUtils.js";
import { useOnlineStatus } from "../../hooks/useOnlineStatus.js";

function PromoCodeInput({
  vendorIds,
  promo,
  discount,
  disabled,
  onApply,
  onRemove,
  onAlreadyRedeemed,
}) {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const DRAFT_KEY = "campuseats-promo-draft";
  const [code, setCode] = useState(() => sessionStorage.getItem(DRAFT_KEY) ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  
  function handleChange(event) {
    setCode(event.target.value);
    sessionStorage.setItem(DRAFT_KEY, event.target.value);
  }

  async function handleApply(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      onApply(await findPromo(code, user.uid, vendorIds));
      sessionStorage.removeItem(DRAFT_KEY);
      setCode("");
    } catch (err) {
      if (err.reason === "already-redeemed")
        onAlreadyRedeemed(); // the pop-up
      else
        setError(
          err.reason
            ? err.message
            : "Could not check the code. Check your connection.",
        );
    } finally {
      setBusy(false);
    }
  }

  if (promo) {
    return (
      <div className="promo-applied">
        <p>
          <strong>{promo.code}</strong> · {describePromo(promo)}
           {promo.description && <p className="muted">{promo.description}</p>}
        </p>
        {discount > 0 ? (
          <p className="muted">You save RM {discount.toFixed(2)}.</p>
        ) : (
          <p className="field-error">
            This code does not apply yet
            {promo.minSpend > 0
              ? ` (minimum spend RM ${promo.minSpend.toFixed(2)} at that shop)`
              : ""}
            .
          </p>
        )}
        <button
          type="button"
          className="link danger"
          onClick={onRemove}
          disabled={disabled}
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <form className="promo-form" onSubmit={handleApply}>
      <label htmlFor="promo">Promo code</label>
      <div className="promo-input">
        <input
          id="promo"
          value={code}
          onChange={handleChange}
          placeholder="Enter code"
          autoComplete="off"
        />
        <button
          type="submit"
          className="btn"
          disabled={busy || disabled || !online || !code.trim()}
        >
          {busy ? "Checking…" : "Apply"}
        </button>
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default PromoCodeInput;
