// Feature: Allergen and halal info · owner 2410233

export const COMMON_ALLERGENS = [
  'Peanuts',
  'Tree Nuts',
  'Dairy',
  'Eggs',
  'Gluten',
  'Soy',
  'Seafood',
  'Sesame'
]

export const HALAL_STATUSES = [
  'Halal Certified',
  'Muslim-Owned',
  'Pork-Free',
  'Not Specified'
]

export async function updateItemDietaryInfo(shopId, itemId, { allergens, halalStatus }) {
  const { doc, updateDoc } = await import('firebase/firestore')
  const { db } = await import('../../firebase.js')
  const itemRef = doc(db, 'vendors', shopId, 'menu', itemId)
  await updateDoc(itemRef, {
    allergens: Array.isArray(allergens) ? allergens : [],
    halalStatus: halalStatus || 'Not Specified'
  })
}
