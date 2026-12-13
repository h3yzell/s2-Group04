// Feature: Opening hours and sold out
// Owner: 2415845

import { formatHours, isOpenNow } from './hours.js'

function ShopHours({ vendor }) {
    const open = isOpenNow(vendor)

    return (
        <>
            <p className="muted">Open: {formatHours(vendor.openHours)}</p>
            <span className={open ? 'status open' : 'status closed'}>
                {open ? 'Open now' : 'Closed'}
            </span>
        </>
    )
}

export default ShopHours