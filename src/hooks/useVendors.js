import { useEffect, useState } from 'react'
import { subscribeToVendors } from '../services/vendors.js'

export function useVendors() {
    const [vendors, setVendors] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        return subscribeToVendors(
            (data) => {
                setVendors(data)
                setLoading(false)
            },
            (error) => {
                setError(error.message)
                setLoading(false)
            },
        )
    }, [reloadKey])

    function reload() {
        setLoading(true)
        setError(null)
        setReloadKey((key) => key + 1)
    }

    return { vendors, loading, error, reload }
}
