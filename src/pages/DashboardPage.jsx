import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMyVendor } from '../services/vendors.js'
import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'
import { Loading } from '../components/Status.jsx'
import VendorReviewsPanel from '../features/ratings-and-reviews/VendorReviewsPanel.jsx'
import OpenHoursForm from '../features/opening-hours/OpenHoursForm.jsx'
import SoldOutList from '../features/opening-hours/SoldOutList.jsx'
import PromoManager from '../features/promotions/PromoManager.jsx'

function DashboardPage() {
  const { user } = useAuth()
  const { data: vendor, loading } = useSubscription(subscribeToMyVendor, [user?.uid])
  if (loading) return <Loading />
  if (!vendor) return <p className="muted">You do not own a shop yet. <Link to="/become-vendor">Apply</Link>.</p>
  return (
    <section>
      <h2 className="section-title">{vendor.name} dashboard</h2>
      <VendorOrders ownerUid={user.uid} />
      {/* Vendor features: add your component here, one line each */}
      <VendorReviewsPanel shopId={vendor.id} />
      <OpenHoursForm vendor={vendor} />
      <SoldOutList shopId={vendor.id} />
      <MenuManager vendorId={vendor.id} />
      <PromoManager vendorId={vendor.id} />
    </section>
  )
}

export default DashboardPage
