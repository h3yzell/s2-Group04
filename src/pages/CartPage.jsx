import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { placeOrders } from '../services/orders.js'
import SoldOutNotice from '../features/opening-hours/SoldOutNotice.jsx'
import { useSoldOutInCart } from '../features/opening-hours/useSoldOutInCart.js'

function CartPage() {
    const { cart, total, changeQty, removeFromCart, clearCart } = useCart()
    const { user } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const [placing, setPlacing] = useState(false)
    const soldOutItems = useSoldOutInCart(cart)

    async function handlePlaceOrder(details) {
        if (placing) return
        if (soldOutItems.length > 0) {
            setError('Remove the sold out items first.')
            return
        }
        setError('')
        setPlacing(true)
        try {
            await placeOrders(user, cart, details)
            clearCart()
            navigate('/orders')
        } catch (error) {
            setError(`Could not place the order. ${error.message}`)
        } finally {
            setPlacing(false)
        }
    }

    if (cart.length === 0) {
        return (
            <p className="muted">
                Your cart is empty. <Link to="/">Pick something from a menu first.</Link>
            </p>
        )
    }

    return (
        <>
            <h2 className="section-title">Your cart</h2>
            <SoldOutNotice items={soldOutItems} />
            <div className="cart-layout">
                <div className="card">
                    <ul className="cart-list">
                        {cart.map((line) => (
                            <CartItem key={JSON.stringify([line.item.vendorId, line.item.id])} line={line}
                                onChangeQty={changeQty} onRemove={removeFromCart} disabled={placing} />
                        ))}
                    </ul>
                    <p className="cart-total">Total: RM {total.toFixed(2)}</p>
                </div>
                <CheckoutForm defaultName={user.displayName ?? ''} onPlaceOrder={handlePlaceOrder}
                    placing={placing} error={error} />
            </div>
        </>
    )
}

export default CartPage
