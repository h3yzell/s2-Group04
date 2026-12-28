import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useCart } from '../hooks/useCart.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { placeOrders } from '../services/orders.js'
import SoldOutNotice from '../features/opening-hours/SoldOutNotice.jsx'
import { useSoldOutInCart } from '../features/opening-hours/useSoldOutInCart.js'
import PromoCodeInput from '../features/promotions/PromoCodeInput.jsx'
import AlreadyRedeemedDialog from '../features/promotions/AlreadyRedeemDialog.jsx'
import { hasRedeemed } from '../features/promotions/promoService.js'
import { discountFor, eligibleSubtotal } from '../features/promotions/promoUtils.js'
import PromoTerms from '../features/promotions/PromoTerms.jsx'


function CartPage() {
    const { cart, total, changeQty, removeFromCart, clearCart } = useCart()
    const { user } = useAuth()
    const navigate = useNavigate()
    const [error, setError] = useState('')
    const [placing, setPlacing] = useState(false)
    const [promo, setPromo] = useState(null)
    const [showRedeemed, setShowRedeemed] = useState(false)
    const soldOutItems = useSoldOutInCart(cart)

    const vendorIds = [...new Set(cart.map((line) => line.item.vendorId).filter(Boolean))]
    const discount = promo ? discountFor(promo, eligibleSubtotal(cart, promo.vendorId)) : 0
    const payable = Math.max(0, total - discount)

    async function handlePlaceOrder(details) {
        if (placing) return
        if (soldOutItems.length > 0) {
            setError('Remove the sold out items first.')
            return
        }
        setError('')
        setPlacing(true)
        try {
            await placeOrders(user, cart, details, promo)
            clearCart()
            navigate('/orders')
        } catch (error) {
             const usedAlready = error.reason === 'already-redeemed'
                || (promo && error.code === 'permission-denied' && await hasRedeemed(promo, user.uid).catch(() => false))
            if (usedAlready) {
                setPromo(null)
                setShowRedeemed(true)
            } else if (error.reason) {
                setPromo(null)
                setError(error.message)
            } else {
                setError(`Could not place the order. ${error.message}`)
            }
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
                    <PromoCodeInput vendorIds={vendorIds} promo={promo} discount={discount} disabled={placing}
                        onApply={setPromo} onRemove={() => setPromo(null)}
                        onAlreadyRedeemed={() => setShowRedeemed(true)} /><PromoTerms />
                    {discount > 0 && <p className="muted">Subtotal: RM {total.toFixed(2)}</p>}
                    {discount > 0 && <p className="muted">Promo {promo.code}: −RM {discount.toFixed(2)}</p>}
                     <p className="cart-total">Total: RM {payable.toFixed(2)}</p>
                </div>
                <CheckoutForm defaultName={user.displayName ?? ''} onPlaceOrder={handlePlaceOrder}
                    placing={placing} error={error} />
            </div>
             <AlreadyRedeemedDialog open={showRedeemed} onClose={() => setShowRedeemed(false)} />
        </>
    )
}

export default CartPage