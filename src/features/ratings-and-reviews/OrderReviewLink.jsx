// Feature: ratings-and-reviews · owner 2410063
// Link on collected orders in My Orders that jumps to the shop's reviews section.

import { Link } from 'react-router'

function OrderReviewLink({ order }) {
  if (!order || order.status !== 'Collected' || !order.vendorId) return null

  return (
    <div className="order-actions">
      <Link
        to={`/vendor/${order.vendorId}#reviews`}
        className="btn btn-outline btn-small"
        style={{ marginTop: 0, textDecoration: 'none', display: 'inline-block' }}
      >
        Leave a review
      </Link>
    </div>
  )
}

export default OrderReviewLink
