// Feature: Opening hours and sold out
// Owner: 2415845

import { useState } from 'react'
import { isSoldOut } from './hours.js'
import { setSoldOut } from './openingHoursService.js'

// One button for one menu item. MenuManager shows it in each row.
function SoldOutToggle({ item }) {
    const [error, setError] = useState('')
    const soldOut = isSoldOut(item)

    // No await: offline, it would wait until the phone reconnects.
    function handleClick() {
        setError('')
        setSoldOut(item.vendorId, item.id, !soldOut)
            .catch((err) => setError(`Could not update. ${err.message}`))
    }

    return (
        <div>
            <button type="button" className={soldOut ? 'btn btn-small' : 'btn btn-small btn-outline'}
                style={{ marginTop: 0, minWidth: '8rem' }} onClick={handleClick}>
                {soldOut ? 'Back on sale' : 'Mark sold out'}
            </button>
            {item.pending && <p className="pending-note" role="status">Waiting to send</p>}
            {error && <p className="field-error" role="alert">{error}</p>}
        </div>
    )
}

export default SoldOutToggle