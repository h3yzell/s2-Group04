// Feature: ratings-and-reviews · owner 2410063
// Shop ratings summary, student review form, and vendor replies on /vendor/:id.

import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import {
  addReview,
  deleteReview,
  formatReviewSyncError,
  getReviewSummary,
  replyToReview,
  updateReview,
} from './reviewsService.js'
import { useShopReviews } from './useShopReviews.js'
import {
  PendingSyncBadge,
  ReviewsOfflineBanner,
  SyncErrorAlert,
} from './OfflineStatus.jsx'
import { StarDisplay, StarPicker } from './StarRating.jsx'

function formatDate(timestamp) {
  if (!timestamp?.toDate) return 'Just now'
  return timestamp.toDate().toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ReviewForm({
  initialRating = 5,
  initialComment = '',
  submitLabel,
  onSubmit,
  onCancel,
  onSyncError,
}) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)
  const [formError, setFormError] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)

    let promise
    try {
      promise = onSubmit({ rating, comment })
    } catch (err) {
      setFormError(err.message)
      return
    }

    promise?.catch((err) => onSyncError(formatReviewSyncError('save', err)))

    if (!onCancel) {
      setRating(5)
      setComment('')
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>Rating</label>
      <StarPicker value={rating} onChange={setRating} />

      <label htmlFor="review-comment">Comment</label>
      <textarea
        id="review-comment"
        rows={3}
        maxLength={500}
        placeholder="Share your experience with this shop..."
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        style={{
          padding: '0.5rem',
          border: '1px solid #c5cbd3',
          borderRadius: '8px',
          font: 'inherit',
          resize: 'vertical',
        }}
      />

      {formError && <p className="field-error">{formError}</p>}

      <div className="order-actions">
        <button type="submit" className="btn btn-small">
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline btn-small"
            style={{ marginTop: 0 }}
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function VendorReplyForm({ review, onDone, onSyncError }) {
  const [replyText, setReplyText] = useState(review.vendorReply ?? '')
  const [replyError, setReplyError] = useState(null)

  function handleSubmit(event) {
    event.preventDefault()
    setReplyError(null)

    let promise
    try {
      promise = replyToReview(review.id, replyText)
    } catch (err) {
      setReplyError(err.message)
      return
    }

    promise.catch((err) => onSyncError(formatReviewSyncError('reply', err)))
    onSyncError(null)
    onDone()
  }

  return (
    <form className="form" onSubmit={handleSubmit} style={{ marginTop: '0.5rem' }}>
      <label htmlFor={`reply-${review.id}`}>Vendor reply</label>
      <textarea
        id={`reply-${review.id}`}
        rows={2}
        maxLength={500}
        placeholder="Write a reply to this customer (leave blank to clear)..."
        value={replyText}
        onChange={(event) => setReplyText(event.target.value)}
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
          onClick={onDone}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

function ShopReviews({ shopId, vendorOwnerUid }) {
  const { user, profile, role } = useAuth()
  const { hash } = useLocation()
  const sectionRef = useRef(null)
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
  const [editingId, setEditingId] = useState(null)
  const [replyingId, setReplyingId] = useState(null)
  const [syncError, setSyncError] = useState(null)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (hash === '#reviews' && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash, shopId])

  function reportSyncError(message) {
    if (mountedRef.current) setSyncError(message)
  }

  const isShopOwner = Boolean(user && vendorOwnerUid && user.uid === vendorOwnerUid)
  const isAdmin = role === 'admin'
  const summary = getReviewSummary(reviews)
  const myReview = user ? reviews.find((review) => review.studentUid === user.uid) : null
  const hasCachedData = reviews.length > 0 || hasSyncedShop
  const showOfflineUnavailable = !isOnline && (loading || !hasCachedData)
  const isReconnectingEmpty = isOnline && showOfflineBanner && !hasCachedData
  const showSummary = !loading && !error && !showOfflineUnavailable && !isReconnectingEmpty

  function handleCreate({ rating, comment }) {
    const studentName =
      profile?.name || user.displayName || user.email?.split('@')[0] || 'Student'
    const promise = addReview({
      shopId,
      studentUid: user.uid,
      studentName,
      rating,
      comment,
    })
    setSyncError(null)
    return promise
  }

  function handleUpdate(reviewId, { rating, comment }) {
    const promise = updateReview(reviewId, { rating, comment })
    setSyncError(null)
    setEditingId(null)
    return promise
  }

  function handleDelete(reviewId) {
    setSyncError(null)
    if (editingId === reviewId) setEditingId(null)
    deleteReview(reviewId).catch((err) =>
      reportSyncError(formatReviewSyncError('delete', err)),
    )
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
    <section id="reviews" ref={sectionRef} aria-labelledby="reviews-heading" style={{ marginTop: '2rem' }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h3 id="reviews-heading" className="section-title" style={{ margin: 0 }}>
          Ratings &amp; Reviews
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
              'No ratings yet'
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

      {!user && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <p className="muted" style={{ margin: 0 }}>
            <Link to="/login">Sign in</Link> to leave a rating and review for this shop.
          </p>
        </div>
      )}

      {user && isShopOwner && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <p className="muted" style={{ margin: 0 }}>
            You own this shop. You can reply to customer reviews below.
          </p>
        </div>
      )}

      {!loading && !error && !showOfflineUnavailable && !isReconnectingEmpty && user && !isShopOwner && !myReview && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <h3>Write a review</h3>
          {reviewsMeta?.guidelines && (
            <p className="muted" style={{ marginTop: 0, fontSize: '0.85rem' }}>
              {reviewsMeta.guidelines}
            </p>
          )}
          <ReviewForm
            submitLabel="Post review"
            onSubmit={handleCreate}
            onSyncError={reportSyncError}
          />
        </div>
      )}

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
        <p className="muted" style={{ marginTop: '0.75rem' }}>
          Reviews aren&apos;t available offline for this shop yet. Reconnect once to load them.
        </p>
      )}

      {!loading && !error && !showOfflineUnavailable && !isReconnectingEmpty && reviews.length === 0 && (
        <p className="muted" style={{ marginTop: '0.75rem' }}>
          Be the first to review this shop!
        </p>
      )}

      {!loading && !error && reviews.length > 0 && (
        <ul className="order-list" style={{ marginTop: '0.75rem' }}>
          {reviews.map((review) => {
            const isMine = Boolean(user && review.studentUid === user.uid)
            const isEditing = editingId === review.id
            const isReplying = replyingId === review.id

            return (
              <li key={review.id} className="card">
                {isEditing ? (
                  <ReviewForm
                    initialRating={review.rating}
                    initialComment={review.comment}
                    submitLabel="Update review"
                    onSubmit={(values) => handleUpdate(review.id, values)}
                    onCancel={() => setEditingId(null)}
                    onSyncError={reportSyncError}
                  />
                ) : (
                  <>
                    <div className="row" style={{ flexWrap: 'wrap' }}>
                      <div>
                        <strong>{review.studentName}</strong>{' '}
                        <StarDisplay rating={review.rating} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <PendingSyncBadge show={Boolean(review.hasPendingWrites)} />
                        <span className="muted">{formatDate(review.createdAt)}</span>
                      </div>
                    </div>

                    <p style={{ margin: '0.5rem 0 0' }}>{review.comment}</p>

                    {review.vendorReply && !isReplying && (
                      <div
                        style={{
                          marginTop: '0.65rem',
                          padding: '0.6rem 0.75rem',
                          background: 'var(--green-light)',
                          borderRadius: '8px',
                        }}
                      >
                        <p className="muted" style={{ margin: 0, fontWeight: 600, color: 'var(--green)' }}>
                          Vendor reply
                        </p>
                        <p style={{ margin: '0.25rem 0 0' }}>{review.vendorReply}</p>
                      </div>
                    )}

                    {isReplying && (
                      <VendorReplyForm
                        review={review}
                        onDone={() => setReplyingId(null)}
                        onSyncError={reportSyncError}
                      />
                    )}

                    {(isMine || isShopOwner || isAdmin) && !isReplying && (
                      <div className="order-actions">
                        {isMine && (
                          <button
                            type="button"
                            className="btn btn-outline btn-small"
                            style={{ marginTop: 0 }}
                            onClick={() => setEditingId(review.id)}
                          >
                            Edit
                          </button>
                        )}
                        {(isMine || isAdmin) && (
                          <button
                            type="button"
                            className="link danger"
                            onClick={() => handleDelete(review.id)}
                          >
                            Delete
                          </button>
                        )}
                        {isShopOwner && (
                          <button
                            type="button"
                            className="btn btn-outline btn-small"
                            style={{ marginTop: 0 }}
                            onClick={() => setReplyingId(review.id)}
                          >
                            {review.vendorReply ? 'Edit reply' : 'Reply'}
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default ShopReviews
