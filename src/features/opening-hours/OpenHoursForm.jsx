// Feature: Opening hours and sold out
// Owner: 2415845

import { useState } from 'react'
import { saveOpenHours } from './openingHoursService.js'

function OpenHoursForm({ vendor }) {
    const [open, setOpen] = useState(vendor.openHours.open ?? '')
    const [close, setClose] = useState(vendor.openHours.close ?? '')
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    function handleSubmit(event) {
        event.preventDefault()
        setMessage('')
        setError('')

        if (!open || !close) {
            setError('Choose both times.')
            return
        }
        if (close <= open) {
            setError('Closing time must be later than opening time.')
            return
        }

        // No await: offline, it would wait until the phone reconnects.
        saveOpenHours(vendor.id, open, close)
            .then(() => setMessage('Opening hours saved.'))
            .catch((err) => setError(`Could not save. ${err.message}`))
    }

    return (
        <form className="card form" style={{ marginTop: '1.5rem' }} onSubmit={handleSubmit}>
            <h3>Opening hours</h3>

            <label htmlFor="open-time">Opens at</label>
            <input id="open-time" type="time" value={open} onChange={(e) => setOpen(e.target.value)} />

            <label htmlFor="close-time">Closes at</label>
            <input id="close-time" type="time" value={close} onChange={(e) => setClose(e.target.value)} />

            {error && <p className="field-error" role="alert">{error}</p>}
            {message && !vendor.pending && <p role="status">{message}</p>}
            {vendor.pending && <p className="pending-note" role="status">Waiting to send</p>}
            <button type="submit" className="btn">Save Changes</button>
        </form>
    )
}

export default OpenHoursForm