import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
    const { id } = useParams()
    return <VendorMenu key={id} id={id} />
}

function VendorMenu({ id }) {
    const { vendor, menu, loading, error, reload } = useVendor(id)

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
        vendorName: vendor.name,
        vendorOwnerUid: vendor.ownerUid ?? null,
    }))

    const hours = vendor.openHours && typeof vendor.openHours === 'object'
        ? [vendor.openHours.open, vendor.openHours.close].filter(Boolean).join(' - ')
        : vendor.openHours

    return (
        <section>
            <p><Link to="/">← All vendors</Link></p>
            <h2 className="section-title">Menu: {vendor.name}</h2>
            <p className="muted">{vendor.location}{hours ? ` · ${hours}` : ''}</p>
            <MenuList items={items} />
        </section>
    )
}

export default VendorPage
