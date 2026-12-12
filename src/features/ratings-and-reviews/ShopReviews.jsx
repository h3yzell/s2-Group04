// Feature: ratings-and-reviews · owner 2410063
// Shop ratings summary, student review form, and vendor replies on /vendor/:id.

import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useSubscription } from '../../hooks/useSubscription.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import {
  addReview,
  deleteReview,
  getReviewSummary,
  replyToReview,
  subscribeToShopReviews,
  updateReview,
} from './reviewsService.js'
import { StarDisplay, StarPicker } from './StarRating.jsx'

function formatDate(timestamp) {
  if (!timestamp?.toDate) return 'Just now'
  return timestamp.toDate().toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function ReviewForm({ initialRating = 5, initialComment = '', submitLabel, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit({ rating, comment })
      if (!onCancel) {
        setRating(5)
        setComment('')
      }
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>Rating</label>
      <StarPicker value={rating} onChange={setRating} disabled={saving} />

      <label htmlFor="review-comment">Comment</label>
      <textarea
        id="review-comment"
        rows={3}
        maxLength={500}
        placeholder="Share your experience with this shop..."
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        disabled={saving}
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
        <button type="submit" className="btn btn-small" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="btn btn-outline btn-small"
            style={{ marginTop: 0 }}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function VendorReplyForm({ review, onDone }) {
  const [replyText, setReplyText] = useState(review.vendorReply ?? '')
  const [saving, setSaving] = useState(false)
  const [replyError, setReplyError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setReplyError(null)
    setSaving(true)
    try {
      await replyToReview(review.id, replyText)
      onDone()
    } catch (err) {
      setReplyError(err.message)
    } finally {
      setSaving(false)
    }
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
        disabled={saving}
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
        <button type="submit" className="btn btn-small" disabled={saving}>
          {saving ? 'Saving...' : 'Save reply'}
        </button>
        <button
          type="button"
          className="btn btn-outline btn-small"
          style={{ marginTop: 0 }}
          onClick={onDone}
          disabled={saving}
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
  const { data: reviews, loading, error } = useSubscription(
    subscribeToShopReviews,
    [shopId],
    [],
  )
  const [editingId, setEditingId] = useState(null)
  const [replyingId, setReplyingId] = useState(null)
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    if (hash === '#reviews' && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [hash, shopId])

  const isShopOwner = Boolean(user && vendorOwnerUid && user.uid === vendorOwnerUid)
  const isAdmin = role === 'admin'
  const summary = getReviewSummary(reviews)
  const myReview = user ? reviews.find((review) => review.studentUid === user.uid) : null

  async function handleCreate({ rating, comment }) {
    const studentName =
      profile?.name || user.displayName || user.email?.split('@')[0] || 'Student'
    await addReview({
      shopId,
      studentUid: user.uid,
      studentName,
      rating,
      comment,
    })
  }

  async function handleUpdate(reviewId, { rating, comment }) {
    await updateReview(reviewId, { rating, comment })
    setEditingId(null)
  }

  async function handleDelete(reviewId) {
    setActionError(null)
    try {
      await deleteReview(reviewId)
      if (editingId === reviewId) setEditingId(null)
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <section id="reviews" ref={sectionRef} aria-labelledby="reviews-heading" style={{ marginTop: '2rem' }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h3 id="reviews-heading" className="section-title" style={{ margin: 0 }}>
          Ratings &amp; Reviews
        </h3>
        {!loading && (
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

      {!loading && !error && user && !isShopOwner && !myReview && (
        <div className="card" style={{ marginTop: '0.75rem' }}>
          <h3>Write a review</h3>
          <ReviewForm submitLabel="Post review" onSubmit={handleCreate} />
        </div>
      )}

      {actionError && (
        <div className="card error" role="alert" style={{ marginTop: '0.75rem' }}>
          <p style={{ margin: 0 }}>{actionError}</p>
        </div>
      )}

      {loading && <Loading label="reviews" />}
      {error && (
        <ErrorMessage
          label="reviews"
          message={error}
          onRetry={() => window.location.reload()}
        />
      )}

      {!loading && !error && reviews.length === 0 && (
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
                  />
                ) : (
                  <>
                    <div className="row" style={{ flexWrap: 'wrap' }}>
                      <div>
                        <strong>{review.studentName}</strong>{' '}
                        <StarDisplay rating={review.rating} />
                      </div>
                      <span className="muted">{formatDate(review.createdAt)}</span>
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
