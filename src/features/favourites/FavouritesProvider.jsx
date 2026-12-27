//Feature: Favourites
//Owner: 2417035





import { useState, useEffect, useMemo } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { FavouritesContext } from './FavouritesContext'
import { auth, db } from '../../firebase.js'

export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useState([])
  const [loading, setLoading] = useState(true)
  const [fromCache, setFromCache] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let stopFavourites = null

    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopFavourites?.()
      stopFavourites = null
      setLoading(true)

      if (!user) {
        setFavourites([])
        setLoading(false)
        return
      }

      const favouritesRef = doc(db, 'users', user.uid, 'favourites', 'list')
      stopFavourites = onSnapshot(favouritesRef, { includeMetadataChanges: true }, (snapshot) => {
        const raw = snapshot.exists() ? snapshot.data()?.items : []
        const list = Array.isArray(raw) ? raw.filter((fav) => fav && fav.id && fav.type) : []
        setFavourites(list)
        setFromCache(snapshot.metadata.fromCache)
        setPending(snapshot.metadata.hasPendingWrites)
        setLoading(false)
      }, (error) => {
        console.error('Error loading favorites:', error)
        setFavourites([])
        setLoading(false)
      })
    })

    return () => {
      stopFavourites?.()
      stopAuth()
    }
  }, [])

  const toggleFav = async (item) => {
    const user = auth.currentUser
    if (!user) {
      console.info('Sign in to save favorites to your account.')
      return
    }

    const sanitizedItem = Object.fromEntries(
      Object.entries(item).filter(([, value]) => value !== undefined),
    )
    const exists = favourites.some((fav) => fav.id === sanitizedItem.id && fav.type === sanitizedItem.type)
    const next = exists
      ? favourites.filter((fav) => !(fav.id === sanitizedItem.id && fav.type === sanitizedItem.type))
      : [...favourites, sanitizedItem]

    // Update immediately for a responsive UI; Firestore queues offline writes and syncs when back online.
    setFavourites(next)
    setPending(true)
    setDoc(doc(db, 'users', user.uid, 'favourites', 'list'), { items: next }).catch((error) => {
      console.error('Error saving favorites:', error)
      setFavourites(favourites)
      setPending(false)
    })
  }

  const isFav = (id, type) => favourites.some((fav) => fav.id === id && fav.type === type)

  const value = useMemo(() => ({ favourites, loading, fromCache, pending, toggleFav, isFav }), [favourites, loading, fromCache, pending])

  return (
    <FavouritesContext.Provider value={value}>
      {children}
    </FavouritesContext.Provider>
  )
}
