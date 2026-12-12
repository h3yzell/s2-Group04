import { useEffect, useState } from 'react'
import { subscribeToMyOrders } from '../services/orders.js'
import { useAuth } from './useAuth.js'

export function useMyOrders() {
    const { user } = useAuth()
    const uid = user?.uid
    const [result, setResult] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        if (!uid) return
        return subscribeToMyOrders(
            uid,
            (orders) => setResult({ uid, orders, error: null }),
            (error) => setResult({ uid, orders: [], error: error.message }),
        )
    }, [uid, reloadKey])

    function reload() {
        setResult(null)
        setReloadKey((key) => key + 1)
    }

    if (!uid || result?.uid !== uid) {
        return { orders: [], loading: Boolean(uid), error: null, reload }
    }
    return { orders: result.orders, loading: false, error: result.error, reload }
}
