// Feature: ratings-and-reviews · owner 2410063
// Vendor dashboard panel to view customer ratings and reply to reviews.

import { useState } from 'react'
import { useSubscription } from '../../hooks/useSubscription.js'
import { Loading, ErrorMessage } from '../../components/Status.jsx'
import {
  getReviewSummary,
  replyToReview,
  subscribeToShopReviews,
} from './reviewsService.js'
import { StarDisplay } from './StarRating.jsx'

function VendorReviewsPanel({ shopId }) {
  const { data: reviews, loading, error } = useSubscription(
    subscribeToShopReviews,
    [shopId],
    [],
  )
  const [replyingId, setReplyingId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [saving, setSaving] = useState(false)
  const [replyError, setReplyError] = useState(null)

  const summary = getReviewSummary(reviews)

  function startReply(review) {
    setReplyingId(review.id)
    setReplyText(review.vendorReply ?? '')
    setReplyError(null)
  }

  async function handleSaveReply(event, reviewId) {
    event.preventDefault()
    setReplyError(null)
    setSaving(true)
    try {
      await replyToReview(reviewId, replyText)
      setReplyingId(null)
      setReplyText('')
    } catch (err) {
      setReplyError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section style={{ marginTop: '1.5rem' }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <h3 className="section-title" style={{ margin: 0 }}>
          Customer reviews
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
              'No reviews yet'
            )}
          </p>
        )}
      </div>

      {loading && <Loading label="reviews" />}
      {error && (
        <ErrorMessage
          label="reviews"
          message={error}
          onRetry={() => window.location.reload()}
        />
      )}

      {!loading && !error && reviews.length === 0 && (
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
                      onClick={() => setReplyingId(null)}
                      disabled={saving}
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
                    disabled={saving}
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
