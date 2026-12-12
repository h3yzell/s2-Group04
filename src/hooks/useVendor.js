import { useEffect, useState } from 'react'
import { subscribeToMenu, subscribeToVendor } from '../services/vendors.js'

export function useVendor(vendorId) {
    const [vendor, setVendor] = useState(undefined)
    const [menu, setMenu] = useState(undefined)
    const [error, setError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const onError = (error) => setError(error.message)
        const stopVendor = subscribeToVendor(vendorId, setVendor, onError)
        const stopMenu = subscribeToMenu(vendorId, setMenu, onError)
        return () => {
            stopVendor()
            stopMenu()
        }
    }, [vendorId, reloadKey])

    function reload() {
        setVendor(undefined)
        setMenu(undefined)
        setError(null)
        setReloadKey((key) => key + 1)
    }

    const loading = !error && (vendor === undefined || (vendor !== null && menu === undefined))
    return { vendor, menu, loading, error, reload }
}
