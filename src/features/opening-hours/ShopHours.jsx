// Feature: Opening hours and sold out
// Owner: 2415845

import { formatHours, isOpenNow } from './hours.js'
import { useHoursNote } from './useHoursNote.js'

function HoursNote() {
    const hoursNote = useHoursNote()
    if (!hoursNote) return null
    return <p className="muted" style={{ fontSize: '0.68rem', opacity: 0.68 }}>{hoursNote}</p>
}

function ShopHours({ vendor, showNote = false }) {
    const open = isOpenNow(vendor)

    return (
        <>
            <p className="muted">Open: {formatHours(vendor.openHours)}</p>
            {showNote && <HoursNote />}
            <span className={open ? 'status open' : 'status closed'}>
                {open ? 'Open now' : 'Closed'}
            </span>
        </>
    )
}

export default ShopHours