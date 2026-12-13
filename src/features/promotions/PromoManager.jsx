// Feature: Promotions code
// Owner: 2410997
import { useState } from "react";
import { useSubscription } from "../../hooks/useSubscription.js";
import {
  createPromo,
  setPromoActive,
  subscribeToPromos,
} from "./promoService.js";
import { describePromo, validatePromoForm } from "./promoUtils.js";

const EMPTY = {
  code: "",
  type: "percent",
  value: "",
  minSpend: "",
  expiresOn: "",
};


function PromoManager({ vendorId }) {
  const { data: promos } = useSubscription(subscribeToPromos, [vendorId], []);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validatePromoForm(values);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await createPromo(vendorId, {
        code: values.code,
        type: values.type,
        value: Number(values.value),
        minSpend: Number(values.minSpend) || 0,
        // valid until the END of the chosen day
        expiresAt: values.expiresOn
          ? new Date(`${values.expiresOn}T23:59:59`)
          : null,
      });
      setValues(EMPTY);
            } catch (err) {
            console.error(err)
            setFormError(err.reason === 'taken' ? err.message : `Could not create the code. (${err.code ?? err.message})`)
        } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop:'1.5rem' }} className="card">
      <h3>Promo codes</h3>
      <p className="muted">
        Create a code and share it with students yourself (WhatsApp, Instagram,
        poster…). Each student can redeem a code once.
      </p>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="promo-code">Code</label>
        <input
          id="promo-code"
          name="code"
          value={values.code}
          onChange={handleChange}
          placeholder="e.g. ARO10"
        />
        {errors.code && <p className="field-error">{errors.code}</p>}

        <label htmlFor="promo-type">Discount type</label>
        <select
          id="promo-type"
          name="type"
          value={values.type}
          onChange={handleChange}
        >
          <option value="percent">Percentage (%)</option>
          <option value="fixed">Fixed amount (RM)</option>
        </select>

        <label htmlFor="promo-value">
          {values.type === "percent" ? "Percent off" : "RM off"}
        </label>
        <input
          id="promo-value"
          name="value"
          type="number"
          step="any"
          min="0"
          value={values.value}
          onChange={handleChange}
        />
        {errors.value && <p className="field-error">{errors.value}</p>}

        <label htmlFor="promo-min">Minimum spend, RM (optional)</label>
        <input
          id="promo-min"
          name="minSpend"
          type="number"
          step="any"
          min="0"
          value={values.minSpend}
          onChange={handleChange}
        />
        {errors.minSpend && <p className="field-error">{errors.minSpend}</p>}

        <label htmlFor="promo-until">Valid until (optional)</label>
        <input
          id="promo-until"
          name="expiresOn"
          type="date"
          value={values.expiresOn}
          onChange={handleChange}
        />

        {formError && (
          <p className="field-error" role="alert">
            {formError}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Creating…" : "Create code"}
        </button>
      </form>

      <ul className="cart-list">
        {promos.length === 0 && <li className="muted">No codes yet.</li>}
        {promos.map((p) => (
          <li key={p.id} className="promo-row">
            <div>
              <p className="cart-name">{p.code}</p>
              <p className="muted">
                {describePromo(p)}
                {p.minSpend > 0 && ` · min RM ${p.minSpend.toFixed(2)}`}
                {p.expiresAt &&
                  ` · until ${p.expiresAt.toDate().toLocaleDateString("en-MY")}`}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setPromoActive(vendorId, p.id, !p.active)}
            >
              {p.active ? "Turn off" : "Turn on"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PromoManager;
