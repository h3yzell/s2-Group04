// Feature: Allergen and halal info · owner 2410233

import { COMMON_ALLERGENS, HALAL_STATUSES } from './allergenData.js'

function AllergenFilterBar({ excludedAllergens, onToggleAllergen, halalFilter, onHalalFilterChange }) {
  return (
    <div className="card" style={{ padding: '0.85rem 1rem', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
        <strong style={{ fontSize: '0.9rem' }}>Dietary & Allergen Filter</strong>
        <select
          aria-label="Filter by Halal status"
          value={halalFilter}
          onChange={(e) => onHalalFilterChange(e.target.value)}
          style={{ padding: '0.35rem 0.6rem', borderRadius: '8px', border: '1px solid #c5cbd3', font: 'inherit', fontSize: '0.85rem' }}
        >
          <option value="ALL">All Halal Statuses</option>
          {HALAL_STATUSES.filter((s) => s !== 'Not Specified').map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
        <span className="muted" style={{ fontSize: '0.8rem', marginRight: '0.25rem' }}>Exclude allergens:</span>
        {COMMON_ALLERGENS.map((allergen) => {
          const active = excludedAllergens.includes(allergen)
          return (
            <button
              key={allergen}
              type="button"
              onClick={() => onToggleAllergen(allergen)}
              style={{
                padding: '0.25rem 0.65rem',
                borderRadius: '999px',
                border: active ? '1px solid #b45309' : '1px solid #c5cbd3',
                background: active ? '#fef3c7' : '#fff',
                color: active ? '#92400e' : '#4a5568',
                fontSize: '0.8rem',
                fontWeight: active ? '600' : '400',
                cursor: 'pointer'
              }}
            >
              {active ? `✕ No ${allergen}` : allergen}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default AllergenFilterBar
