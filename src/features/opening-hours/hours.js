// Feature: Opening hours and sold out
// Owner: 2415845

// Function to change format from 24-hour to 12-hour
export function formatTime(time) {
    const [hour, minute] = time.split(':')
    const h = Number(hour)
    const period = h < 12 ? 'am' : 'pm'
    return `${h % 12 || 12}:${minute} ${period}`
}

// Seeded shops store text, shops saved with our form store { open, close }.
export function formatHours(openHours){
    if(typeof openHours === 'string') return openHours || 'N/A'
    if (!openHours?.open || !openHours?.close) return 'N/A'

    return `${formatTime(openHours.open)} - ${formatTime(openHours.close)}`
}

export function isOpenNow(vendor) {
    if (typeof vendor.openHours === 'string') return vendor.isOpen
    if (!vendor.openHours?.open || !vendor.openHours?.close) return false
    const now = new Date().toTimeString().slice(0, 5) // "14:05"
    
    return now >= vendor.openHours.open && now < vendor.openHours.close
}

export function isSoldOut(item) {
    return item.soldOut ?? !item.available
}
