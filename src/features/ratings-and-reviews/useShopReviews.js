// Feature: ratings-and-reviews · owner 2410063
// Feature-local hook wrapping subscribeToShopReviews with offline/cache metadata.

import { useCallback, useEffect, useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { subscribeToShopReviews } from './reviewsService.js'

export function useShopReviews(shopId) {
  const isOnline = useOnlineStatus()
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [fromCache, setFromCache] = useState(false)
  const [wasOffline, setWasOffline] = useState(!isOnline)
  const [retryCount, setRetryCount] = useState(0)
  const [reviewsMeta, setReviewsMeta] = useState(null)

  useEffect(() => {
    if (!isOnline) setWasOffline(true)
  }, [isOnline])

  useEffect(() => {
    let cancelled = false
    fetch('/data/reviews.json')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setReviewsMeta(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (shopId == null) return
    setLoading(true)
    setError(null)

    return subscribeToShopReviews(
      shopId,
      (snapshot) => {
        setReviews(snapshot.reviews)
        setFromCache(snapshot.fromCache)
        setLoading(false)
        setError(null)
        if (!snapshot.fromCache) {
          setWasOffline(false)
        }
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [shopId, retryCount])

  const showOfflineBanner = !isOnline || (wasOffline && fromCache)
  const retry = useCallback(() => setRetryCount((count) => count + 1), [])

  return {
    reviews,
    loading,
    error,
    fromCache,
    isOnline,
    showOfflineBanner,
    reviewsMeta,
    retry,
  }
}
