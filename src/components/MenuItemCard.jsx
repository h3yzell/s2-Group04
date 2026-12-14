import { memo } from 'react'
import { useFavourites } from '../features/favourites/useFavourites'
import AllergenBadges from '../features/allergens/AllergenBadges.jsx'

function MenuItemCard({ item, onAdd }) {
  const { isFav, toggleFav } = useFavourites()
  if (!item) return null

  const name = item.name || 'Menu item'
  const price = Number(item.price ?? 0)

  return (
    <article className="card menu-card">
        <div className="thumb" aria-hidden="true">{name.charAt(0)}</div>
        <button
          type="button"
          className={isFav(item.id, 'item') ? 'fav-btn active' : 'fav-btn'}
          onClick={() => toggleFav({
            id: item.id,
            type: 'item',
            name,
            category: item.category ?? '',
            price,
            vendorName: item.vendorName ?? ''
          })}
        >
          {isFav(item.id, 'item') ? '♥' : '♡'}
        </button>
        <p className="tag">{item.category}</p>
        <h3>{name}</h3>
        <AllergenBadges item={item} />
        <p className="muted">{item.description}</p>
        <p className="price">RM {price.toFixed(2)}</p>
        <button className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
            {item.available ? 'Add to cart' : 'Sold out'}
        </button>
    </article>
  )
}
export default memo(MenuItemCard)