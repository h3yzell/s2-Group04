import { Link } from 'react-router'
import ShopHours from '../features/opening-hours/ShopHours.jsx'

// VendorCard is now a link to /vendor/:id instead of a button that sets state.
function VendorCard({ vendor }) {
  return (
    <Link to={`/vendor/${vendor.id}`} className="card vendor-card">
      <div className="thumb" aria-hidden="true">
        {vendor.name.charAt(0)}
      </div>
      <div>
        <h3>{vendor.name}</h3>
        <p className="muted">{vendor.location}</p>
        <ShopHours vendor={vendor} />
      </div>
    </Link>
  )
}

export default VendorCard
