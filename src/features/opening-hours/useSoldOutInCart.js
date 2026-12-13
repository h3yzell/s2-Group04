// Feature: Opening hours and sold out
// Owner: 2415845

import { useEffect, useState } from 'react'
import { subscribeToMenu } from '../../services/vendors.js'
import { isSoldOut } from './hours.js'

// Returns the items in the cart that are sold out right now.
export function useSoldOutInCart(cart) {
    const [soldOutIds, setSoldOutIds] = useState({}) // { shopId: [item ids] }

    // "shopA,shopB": text, so the effect only runs again when the shops change
    const shopIds = [...new Set(cart.map((line) => line.item.vendorId))].filter(Boolean).join(',')

    useEffect(() => {
        if (!shopIds) return

        const stops = shopIds.split(',').map((shopId) =>
            subscribeToMenu(
                shopId,
                (menu) => {
                    const ids = menu.filter(isSoldOut).map((item) => item.id)
                    setSoldOutIds((prev) => ({ ...prev, [shopId]: ids }))
                },
                (err) => console.error(err),
            ),
        )
        return () => stops.forEach((stop) => stop())
    }, [shopIds])

    return cart
        .map((line) => line.item)
        .filter((item) => soldOutIds[item.vendorId]?.includes(item.id))
}