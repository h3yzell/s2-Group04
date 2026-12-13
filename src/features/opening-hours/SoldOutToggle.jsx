// Feature: Opening hours and sold out
// Owner: 2415845

import { useState } from 'react'
import { isSoldOut } from './hours.js'
import { setSoldOut } from './openingHoursService.js'

// One button for one menu item. MenuManager shows it in each row.
function SoldOutToggle({ item }) {
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const soldOut = isSoldOut(item)

    async function handleClick() {
        setError('')
        setSaving(true)
        try {
            await setSoldOut(item.vendorId, item.id, !soldOut)
        } catch (err) {
            setError(`Could not update. ${err.message}`)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <button type="button" className={soldOut ? 'btn btn-small' : 'btn btn-small btn-outline'}
                style={{ marginTop: 0, minWidth: '8rem' }} disabled={saving} onClick={handleClick}>
                {soldOut ? 'Back on sale' : 'Mark sold out'}
            </button>
            {error && <p className="field-error" role="alert">{error}</p>}
        </div>
    )
}

export default SoldOutToggle