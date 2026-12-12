import { useState } from 'react'
import { cancelOrder, changePickupTime } from '../services/orders.js'

function OrderActions({ order }) {
    const [editedTime, setEditedTime] = useState(null)
    const [error, setError] = useState('')
    const [pending, setPending] = useState(false)
    const time = editedTime ?? order.pickupTime

    async function handleSaveTime() {
        setError('')
        if (time < '07:00' || time > '22:00') {
            setError('Pickup must be between 07:00 and 22:00.')
            return
        }
        setPending(true)
        try {
            await changePickupTime(order.id, time)
            setEditedTime(null)
        } catch (error) {
            setError(`Could not change the time. ${error.message}`)
        } finally {
            setPending(false)
        }
    }

    async function handleCancel() {
        if (!window.confirm(`Cancel your order from ${order.vendorName}?`)) return
        setError('')
        setPending(true)
        try {
            await cancelOrder(order.id)
        } catch (error) {
            setError(`Could not cancel the order. ${error.message}`)
        } finally {
            setPending(false)
        }
    }

    return (
        <div className="order-actions">
            <label htmlFor={`time-${order.id}`}>Pickup</label>
            <input id={`time-${order.id}`} type="time" value={time} min="07:00" max="22:00"
                disabled={pending} onChange={(event) => setEditedTime(event.target.value)} />
            <button type="button" className="btn btn-small" onClick={handleSaveTime}
                disabled={pending || time === order.pickupTime}>Save time</button>
            <button type="button" className="link danger" onClick={handleCancel} disabled={pending}>
                Cancel order
            </button>
            {error && <p className="field-error" role="alert">{error}</p>}
        </div>
    )
}

export default OrderActions
