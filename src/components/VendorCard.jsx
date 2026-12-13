import { Link } from 'react-router'
import { useFavourites } from '../features/useFavourites'

function formatOpenHours(openHours) {
  if (!openHours) return 'N/A'
  if (typeof openHours === 'object') {
    return [openHours.open, openHours.close].filter(Boolean).join(' - ') || 'N/A'
  }
  return String(openHours)
}
import ShopHours from '../features/opening-hours/ShopHours.jsx'

function VendorCard({ vendor }) {
  const { isFav, toggleFav } = useFavourites()
  if (!vendor) return null

  const name = vendor.name || 'Vendor'
  const hours = formatOpenHours(vendor.openHours)

  return (
    <Link to={`/vendor/${vendor.id}`} className="card vendor-card">
      <div className="thumb" aria-hidden="true">
        {name.charAt(0)}
      </div>
      <div>
        <h3>{name}</h3>
        <p className="muted">{vendor.location}</p>
        <p className="muted">Open: {hours}</p>
        <span className={vendor.isOpen ? 'status open' : 'status closed'}>
          {vendor.isOpen ? 'Open now' : 'Closed'}
        </span>
        <button
          type="button"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            marginTop: '0.5rem',
            color: isFav(vendor.id, 'vendor') ? '#e53e3e' : '#616e7c',
            fontSize: isFav(vendor.id, 'vendor') ? '2rem' : '1.5rem',
            position: 'relative',
            zIndex: 10
          }}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleFav({
              id: vendor.id,
              type: 'vendor',
              name,
              location: vendor.location ?? '',
              openHours: hours,
            })
          }}
        >
          {isFav(vendor.id, 'vendor') ? '♥' : '♡'}
        </button>
        <ShopHours vendor={vendor} />
      </div>
    </Link>
  )
}

export default VendorCard
