// Feature: ratings-and-reviews · owner 2410063
// Vendor dashboard panel to view customer ratings and reply to reviews.

import { useEffect, useRef, useState } from 'react'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import {
  formatReviewSyncError,
  getReviewSummary,
  replyToReview,
} from './reviewsService.js'
import { useShopReviews } from './useShopReviews.js'
import {
  PendingSyncBadge,
  ReviewsOfflineBanner,
  SyncErrorAlert,
} from './OfflineStatus.jsx'
import { StarDisplay } from './StarRating.jsx'

function VendorReviewsPanel({ shopId }) {
  const mountedRef = useRef(true)
  const {
    reviews,
    loading,
    error,
    hasSyncedShop,
    isOnline,
    showOfflineBanner,
    reviewsMeta,
    retry,
  } = useShopReviews(shopId)
  const [replyingId, setReplyingId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [replyError, setReplyError] = useState(null)
  const [syncError, setSyncError] = useState(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  function reportSyncError(message) {
    if (mountedRef.current) setSyncError(message)
  }

  const summary = getReviewSummary(reviews)
  const hasCachedData = reviews.length > 0 || hasSyncedShop
  const showOfflineUnavailable = !isOnline && (loading || !hasCachedData)
  const isReconnectingEmpty = isOnline && showOfflineBanner && !hasCachedData
  const showSummary = !loading && !error && !showOfflineUnavailable && !isReconnectingEmpty

  function startReply(review) {
    setReplyingId(review.id)
    setReplyText(review.vendorReply ?? '')
    setReplyError(null)
  }

  function handleSaveReply(event, reviewId) {
    event.preventDefault()
    setReplyError(null)

    let promise
    try {
      promise = replyToReview(reviewId, replyText)
    } catch (err) {
      setReplyError(err.message)
      return
    }

    promise.catch((err) => reportSyncError(formatReviewSyncError('reply', err)))
    setSyncError(null)
    setReplyingId(null)
    setReplyText('')
  }

  function handleRetry() {
    if (!isOnline) {
      setSyncError('You are offline. Reconnect to reload reviews.')
      return
    }
    setSyncError(null)
    retry()
  }

  return (
    <section style={{ marginTop: '1.5rem' }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h3 className="section-title" style={{ margin: 0 }}>
          Customer reviews
        </h3>
        {showSummary && (
          <p className="muted" style={{ margin: 0 }}>
            {summary.count > 0 ? (
              <>
                <StarDisplay rating={summary.average} />{' '}
                <strong>{summary.average.toFixed(1)}</strong> ({summary.count}{' '}
                {summary.count === 1 ? 'review' : 'reviews'})
              </>
            ) : (
              'No reviews yet'
            )}
          </p>
        )}
      </div>

      <ReviewsOfflineBanner
        isOnline={isOnline}
        showOfflineBanner={showOfflineBanner}
        offlineNote={reviewsMeta?.offlineNote}
        hasCachedReviews={hasCachedData}
      />

      <SyncErrorAlert message={syncError} onDismiss={() => setSyncError(null)} />

      {loading && isOnline && <Loading label="reviews" />}
      {error && (
        <ErrorMessage
          label="reviews"
          message={error}
          onRetry={handleRetry}
        />
      )}

      {!error && showOfflineUnavailable && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <p className="muted" style={{ margin: 0 }}>
            Reviews aren&apos;t available offline yet. Reconnect once to load them.
          </p>
        </div>
      )}

      {!loading && !error && !showOfflineUnavailable && !isReconnectingEmpty && reviews.length === 0 && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <p className="muted" style={{ margin: 0 }}>
            No customer reviews for your shop yet.
          </p>
        </div>
      )}

      {!loading && !error && reviews.length > 0 && (
        <ul className="order-list" style={{ marginTop: '0.75rem' }}>
          {reviews.map((review) => (
            <li key={review.id} className="card">
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <div>
                  <strong>{review.studentName}</strong>{' '}
                  <StarDisplay rating={review.rating} />
                </div>
                <PendingSyncBadge show={Boolean(review.hasPendingWrites)} />
              </div>
              <p style={{ margin: '0.45rem 0 0' }}>{review.comment}</p>

              {review.vendorReply && replyingId !== review.id && (
                <p className="muted" style={{ marginTop: '0.5rem' }}>
                  <strong>Your reply:</strong> {review.vendorReply}
                </p>
              )}

              {replyingId === review.id ? (
                <form
                  className="form"
                  onSubmit={(event) => handleSaveReply(event, review.id)}
                  style={{ marginTop: '0.5rem' }}
                >
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={replyText}
                    onChange={(event) => setReplyText(event.target.value)}
                    placeholder="Write a reply (leave blank to clear)..."
                    style={{
                      padding: '0.5rem',
                      border: '1px solid #c5cbd3',
                      borderRadius: '8px',
                      font: 'inherit',
                      resize: 'vertical',
                    }}
                  />
                  {replyError && <p className="field-error">{replyError}</p>}
                  <div className="order-actions">
                    <button type="submit" className="btn btn-small">
                      Save reply
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-small"
                      style={{ marginTop: 0 }}
                      onClick={() => setReplyingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="order-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-small"
                    style={{ marginTop: 0 }}
                    onClick={() => startReply(review)}
                  >
                    {review.vendorReply ? 'Edit reply' : 'Reply'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default VendorReviewsPanel
