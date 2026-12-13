// Feature: Opening hours and sold out
// Owner: 2415845

import { useState } from 'react'
import { saveOpenHours } from './openingHoursService.js'

function OpenHoursForm({ vendor }) {
    const [open, setOpen] = useState(vendor.openHours.open ?? '')
    const [close, setClose] = useState(vendor.openHours.close ?? '')
    const [message, setMessage] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(event) {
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

        setSaving(true)

        try {
            await saveOpenHours(vendor.id, open, close)
            setMessage('Opening hours saved.')
        } catch (err) {
            setError(`Could not save. ${err.message}`)
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className="card form" style={{ marginTop: '1.5rem' }} onSubmit={handleSubmit}>
            <h3>Opening hours</h3>

            <label htmlFor="open-time">Opens at</label>
            <input id="open-time" type="time" value={open} onChange={(e) => setOpen(e.target.value)} />

            <label htmlFor="close-time">Closes at</label>
            <input id="close-time" type="time" value={close} onChange={(e) => setClose(e.target.value)} />

            {error && <p className="field-error" role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            <button type="submit" className="btn" disabled={saving}>
                {saving ? 'Saving…' : 'Save Changes'}
            </button>
        </form>
    )
}

export default OpenHoursForm