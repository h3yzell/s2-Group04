import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import ShopReviews from '../features/ratings-and-reviews/ShopReviews.jsx'
import ShopHours from '../features/opening-hours/ShopHours.jsx'
import { isSoldOut } from '../features/opening-hours/hours.js'
import { useHoursNote } from '../features/opening-hours/useHoursNote.js'

function VendorPage() {
    const { id } = useParams()
    return <VendorMenu key={id} id={id} />
}

function VendorMenu({ id }) {
    const { vendor, menu, loading, error, reload } = useVendor(id)
    const hoursNote = useHoursNote()
    
    if (loading) return <Loading />
    if (error) return <ErrorMessage message={error} onRetry={reload} />

    if (!vendor) {
        return (
            <div className="card">
                <h2>Vendor not found</h2>
                <p className="muted">No vendor with id "{id}".</p>
                <Link to="/">Back to vendors</Link>
            </div>
        )
    }

    const items = (Array.isArray(menu) ? menu : []).map((item) => ({
        ...item,
        available: !isSoldOut(item),
        vendorName: vendor.name,
        vendorOwnerUid: vendor.ownerUid ?? null,
    }))

    return (
        <section>
            <p><Link to="/">← All vendors</Link></p>
            <h2 className="section-title">Menu: {vendor.name}</h2>
            <p className="muted">{vendor.location}</p>
            <ShopHours vendor={vendor} />
            {vendor.fromCache && (
                <p className="cache-note">
                    Saved copy from your last visit. Hours and sold-out items may have changed.
                </p>
            )}
            {hoursNote && <p className="muted">{hoursNote}</p>}
            <MenuList items={items} />
            <ShopReviews shopId={vendor.id} vendorOwnerUid={vendor.ownerUid ?? null} />
        </section>
    )
}

export default VendorPage
