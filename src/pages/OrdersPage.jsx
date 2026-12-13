import { Link } from 'react-router'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import { ErrorMessage, Loading } from '../components/Status.jsx'
import { useMyOrders } from '../hooks/useMyOrders.js'
import OrderReviewLink from '../features/ratings-and-reviews/OrderReviewLink.jsx'

function OrdersPage() {
    const { orders, loading, error, reload } = useMyOrders()

    if (loading) return <Loading label="orders" />
    if (error) return <ErrorMessage label="orders" message={error} onRetry={reload} />
    if (orders.length === 0) {
        return (
            <p className="muted">
                No orders yet. <Link to="/">Browse vendors</Link>
            </p>
        )
    }

    return (
        <section>
            <h2 className="section-title">My orders</h2>
            <ul className="order-list">
                {orders.map((order) => (
                    <li key={order.id} className="card">
                        <h3>{order.vendorName}</h3>
                        <p className="muted">
                            {order.studentName} · Mahallah {order.mahallah} · Pickup {order.pickupTime}
                        </p>
                        <ul>
                            {order.items.map((line, index) => (
                                <li key={`${line.itemId}-${index}`}>{line.qty} × {line.name}</li>
                            ))}
                        </ul>
                        <p className="muted">Placed {order.createdAt?.toDate().toLocaleString('en-MY') ?? 'just now'}</p>
                        {order.discount > 0 && (
                            <p className="muted">Promo {order.promoCode}: −RM {order.discount.toFixed(2)}</p>
                        )}
                        <p className="cart-total">Total: RM {order.total.toFixed(2)}</p>
                        <OrderStatus status={order.status} />
                        {order.status === 'Received' && <OrderActions order={order} />}
                        <OrderReviewLink order={order} />
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default OrdersPage
