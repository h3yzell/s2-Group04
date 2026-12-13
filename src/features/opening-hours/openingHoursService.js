// Feature: Opening hours and sold out
// Owner: 2415845

import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

export function saveOpenHours(shopId, open, close) {
    return updateDoc(doc(db, 'vendors', shopId), { openHours: { open, close } })
}

export function setSoldOut(shopId, itemId, soldOut) {
    return updateDoc(doc(db, 'vendors', shopId, 'menu', itemId), { soldOut })
}
