// Feature: Opening hours and sold out
// Owner: 2415845

import { useEffect, useState } from 'react'

// Loaded over HTTP, so the service worker can cache it
export function useHoursNote() {
    const [note, setNote] = useState('')

    useEffect(() => {
        fetch('/data/opening-hours.json')
            .then((res) => res.json())
            .then((data) => setNote(data.note))
            .catch(() => setNote('')) // offline and never loaded before
    }, [])

    return note
}