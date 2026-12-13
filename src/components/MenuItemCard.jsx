import { memo } from 'react'
import { useFavourites } from '../features/useFavourites'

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
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            float: 'right',
            color: isFav(item.id, 'item') ? '#e53e3e' : '#616e7c',
            fontSize: isFav(item.id, 'item') ? '2rem' : '1.5rem'
          }}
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
        <p className="muted">{item.description}</p>
        <p className="price">RM {price.toFixed(2)}</p>
        <button className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
            {item.available ? 'Add to cart' : 'Sold out'}
        </button>
    </article>
  )
}
export default memo(MenuItemCard)