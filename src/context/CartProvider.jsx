import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function matchesItem(line, item) {
    return line.item.id === item.id && line.item.vendorId === item.vendorId
}

export function CartProvider({ children }) {
    const [rawCart, setCart] = useLocalStorage('campuseats-cart', [])
    const cart = useMemo(
        () => (Array.isArray(rawCart)
            ? rawCart.filter((line) => line && line.item && typeof line.qty === 'number')
            : []),
        [rawCart],
    )

    // useCallback: the SAME function every render, so memo(MenuItemCard) can skip work.
    const addToCart = useCallback((item) => {
        setCart((prev) => {
            const list = Array.isArray(prev) ? prev : []
            const existing = list.find((line) => matchesItem(line, item))
            if (existing) return list.map((line) => (matchesItem(line, item) ? { ...line, qty: line.qty + 1 } : line))
            return [...list, { item, qty: 1 }]
        })
    }, [setCart])

    const changeQty = useCallback((item, delta) => {
        setCart((prev) => (Array.isArray(prev) ? prev : [])
            .map((line) => (matchesItem(line, item) ? { ...line, qty: line.qty + delta } : line))
            .filter((line) => line.qty > 0))
    }, [setCart])

    const removeFromCart = useCallback((item) => {
        setCart((prev) => (Array.isArray(prev) ? prev : []).filter((line) => !matchesItem(line, item)))
    }, [setCart])

    const clearCart = useCallback(() => {
        setCart([])
    }, [setCart])

    // useMemo: a new value object only when the cart changes.
    const value = useMemo(() => {
        const count = cart.reduce((sum, line) => sum + line.qty, 0)
        const total = cart.reduce((sum, line) => sum + Number(line.item.price ?? 0) * line.qty, 0)
        return { cart, count, total, addToCart, changeQty, removeFromCart, clearCart }
    }, [cart, addToCart, changeQty, removeFromCart, clearCart])

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
