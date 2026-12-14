// Feature: Allergen and halal info · owner 2410233

import { useState } from 'react'
import { COMMON_ALLERGENS, HALAL_STATUSES, updateItemDietaryInfo } from './allergenData.js'

function VendorAllergenEditor({ shopId, item }) {
  const [open, setOpen] = useState(false)
  const [allergens, setAllergens] = useState(Array.isArray(item.allergens) ? item.allergens : [])
  const [halalStatus, setHalalStatus] = useState(item.halalStatus || 'Not Specified')
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const toggleAllergen = (name) => {
    setAllergens((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    )
  }

  async function handleSave() {
    setSaving(true)
    setStatusMsg('')
    try {
      await updateItemDietaryInfo(shopId, item.id, { allergens, halalStatus })
      setStatusMsg('Saved!')
      setTimeout(() => { setStatusMsg(''); setOpen(false) }, 900)
    } catch (err) {
      setStatusMsg(err.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ width: '100%', marginTop: '0.4rem' }}>
      <button type="button" className="link" onClick={() => setOpen((o) => !o)} style={{ fontSize: '0.85rem' }}>
        {open ? 'Close Dietary Info' : 'Edit Allergens / Halal'}
      </button>

      {open && (
        <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', marginBottom: '0.3rem' }}>
            Halal Status:
            <select
              value={halalStatus}
              onChange={(e) => setHalalStatus(e.target.value)}
              style={{ marginLeft: '0.5rem', padding: '0.25rem 0.5rem', borderRadius: '6px' }}
            >
              {HALAL_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <p style={{ fontSize: '0.8rem', fontWeight: '600', margin: '0.5rem 0 0.3rem' }}>Contains Allergens:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
            {COMMON_ALLERGENS.map((allergen) => (
              <label key={allergen} style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <input
                  type="checkbox"
                  checked={allergens.includes(allergen)}
                  onChange={() => toggleAllergen(allergen)}
                />
                {allergen}
              </label>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="btn" style={{ padding: '0.35rem 0.9rem', fontSize: '0.85rem' }} disabled={saving} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save Dietary Info'}
            </button>
            {statusMsg && <span style={{ fontSize: '0.8rem', color: '#00685e' }}>{statusMsg}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

export default VendorAllergenEditor
