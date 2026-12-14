import { useState } from 'react'
import { useCart } from '../hooks/useCart.js'
import MenuItemCard from './MenuItemCard.jsx'
import AllergenFilterBar from '../features/allergens/AllergenFilterBar.jsx'

function MenuList({ items }) {
  const { addToCart } = useCart()
  const [excludedAllergens, setExcludedAllergens] = useState([])
  const [halalFilter, setHalalFilter] = useState('ALL')

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  const toggleAllergen = (allergen) => {
    setExcludedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    )
  }

  const filteredItems = items.filter((item) => {
    const itemAllergens = Array.isArray(item.allergens) ? item.allergens : []
    const hasExcluded = excludedAllergens.some((a) => itemAllergens.includes(a))
    if (hasExcluded) return false

    if (halalFilter !== 'ALL' && item.halalStatus !== halalFilter) {
      return false
    }
    return true
  })

  return (
    <div>
      <AllergenFilterBar
        excludedAllergens={excludedAllergens}
        onToggleAllergen={toggleAllergen}
        halalFilter={halalFilter}
        onHalalFilterChange={setHalalFilter}
      />

      {filteredItems.length === 0 ? (
        <p className="muted">No menu items match your allergen/halal filters.</p>
      ) : (
        <div className="grid">
          {filteredItems.map((item) => (
            <MenuItemCard key={item.id} item={item} onAdd={addToCart} />
          ))}
        </div>
      )}
    </div>
  )
}

export default MenuList
