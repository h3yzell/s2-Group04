// Feature: Promotions code
// Owner: 2410997
import { useEffect, useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'

function PromoTerms() {
    const online = useOnlineStatus()
    const [info, setInfo] = useState(null)

    useEffect(() => {
        let cancelled = false
        fetch('/data/promos.json')
            .then((response) => response.json())
            .then((data) => { if (!cancelled) setInfo(data) })
            .catch(() => {})
        return () => { cancelled = true }
    }, [])

    const offlineText = info?.offlineNote ?? 'Checking a code needs an internet connection.'
    return (
        <>
            {info && <p className="muted promo-note">{info.note}</p>}
            {!online && <p className="muted promo-note">You're offline. {offlineText}</p>}
        </>
    )
}

export default PromoTerms