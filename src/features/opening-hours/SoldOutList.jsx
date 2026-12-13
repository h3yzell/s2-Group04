// Feature: Opening hours and sold out
// Owner: 2415845

import { useState } from 'react'
import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToMenu } from '../../services/vendors.js'
import { isSoldOut } from './hours.js'
import { setSoldOut } from './openingHoursService.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'

function SoldOutList({ shopId }) {
    const { data: menu, loading, error: loadError } = useSubscription(subscribeToMenu, [shopId], [])
    const [error, setError] = useState('')

    async function handleChange(item, soldOut) {
        setError('')
        try {
            await setSoldOut(shopId, item.id, soldOut)
        } catch (err) {
            setError(`Could not update ${item.name}. ${err.message}`)
        }
    }

    if (loading) return <Loading label="menu" />
    if (loadError) return <ErrorMessage label="menu" message={loadError} />

    return (
        <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3>Sold out items</h3>
            {error && <p className="field-error" role="alert">{error}</p>}
            <ul className="cart-list">
                {menu.map((item) => (
                    <li key={item.id} className="cart-line">
                        <p className="cart-name">{item.name}</p>
                        <label>
                            <input type="checkbox" checked={isSoldOut(item)}
                                onChange={(e) => handleChange(item, e.target.checked)} /> Sold out
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default SoldOutList
