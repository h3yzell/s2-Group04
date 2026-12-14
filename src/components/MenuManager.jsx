import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMenu, addMenuItem, deleteMenuItem } from '../services/vendors.js'
import SoldOutToggle from '../features/opening-hours/SoldOutToggle.jsx'
import VendorAllergenEditor from '../features/allergens/VendorAllergenEditor.jsx'
import { COMMON_ALLERGENS, HALAL_STATUSES } from '../features/allergens/allergenData.js'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '', halalStatus: 'Not Specified', allergens: [] }

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleAllergenToggle = (allergen) => {
    setValues((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter((a) => a !== allergen)
        : [...prev.allergens, allergen]
    }))
  }

  async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)
    if (!values.name.trim() || !(price > 0)) return setError('Name and a price above 0 are required.')
    setError('')
    try {
      await addMenuItem(vendorId, { ...values, name: values.name.trim(), price })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="dash-grid">
      <ul className="card cart-list">
        {menu.map((item) => (
          <li key={item.id} className="cart-line" style={{ flexWrap: 'wrap' }}>
            <p style={{ marginLeft: '1.5rem' }} className="cart-name">{item.name} · RM {Number(item.price).toFixed(2)}</p>
            <button type="button" className="link danger" onClick={() => deleteMenuItem(vendorId, item.id)}>Delete</button>
            <SoldOutToggle item={item} />
            <VendorAllergenEditor shopId={vendorId} item={item} />
          </li>
        ))}
      </ul>
      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
          <input key={f} name={f} placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
            type={f === 'price' ? 'number' : 'text'} value={values[f]} onChange={handleChange} />
        ))}

        <select name="halalStatus" value={values.halalStatus} onChange={handleChange}>
          {HALAL_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: '0.25rem 0' }}>
          {COMMON_ALLERGENS.map((allergen) => (
            <label key={allergen} style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <input
                type="checkbox"
                checked={values.allergens.includes(allergen)}
                onChange={() => handleAllergenToggle(allergen)}
              />
              {allergen}
            </label>
          ))}
        </div>

        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit" className="btn">Add item</button>
      </form>
    </div>
  )
}

export default MenuManager
