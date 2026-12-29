// Feature: ratings-and-reviews · owner 2410063
// Firestore CRUD and real-time subscription for shop ratings and reviews.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

const REVIEWS_COLLECTION = 'reviews'

export function subscribeToShopReviews(shopId, onData, onError) {
  const reviewsQuery = query(
    collection(db, REVIEWS_COLLECTION),
    where('shopId', '==', shopId),
  )

  return onSnapshot(
    reviewsQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      const reviews = snapshot.docs.map((entry) => ({
        ...entry.data({ serverTimestamps: 'estimate' }),
        id: entry.id,
        hasPendingWrites: entry.metadata.hasPendingWrites,
      }))
      const at = (r) =>
        r.createdAt?.toMillis?.() ?? (r.hasPendingWrites ? Number.MAX_SAFE_INTEGER : 0)
      reviews.sort((a, b) => at(b) - at(a))
      onData({
        reviews,
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      })
    },
    onError,
  )
}

export function validateReviewInput({ rating, comment }) {
  const numericRating = Number(rating)
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return 'Please choose a rating between 1 and 5 stars.'
  }
  const trimmed = (comment ?? '').trim()
  if (!trimmed) {
    return 'Please write a short review comment.'
  }
  if (trimmed.length > 500) {
    return 'Review comment must be 500 characters or fewer.'
  }
  return null
}

export function validateReplyInput(replyText) {
  const trimmed = (replyText ?? '').trim()
  if (trimmed.length > 500) {
    return 'Reply must be 500 characters or fewer.'
  }
  return null
}

export function formatReviewSyncError(action, err) {
  switch (err?.code) {
    case 'permission-denied':
      return `Could not ${action} review: you do not have permission for this action.`
    case 'unauthenticated':
      return `Could not ${action} review: please sign in again and try again.`
    case 'not-found':
      return `Could not ${action} review: this review no longer exists.`
    default:
      return `Could not ${action} review. ${err?.message || 'Please try again when online.'}`
  }
}

// Not async: validation throws synchronously; caller gets the write promise.
export function addReview({ shopId, studentUid, studentName, rating, comment }) {
  const error = validateReviewInput({ rating, comment })
  if (error) throw new Error(error)

  return addDoc(collection(db, REVIEWS_COLLECTION), {
    shopId,
    studentUid,
    studentName: studentName?.trim() || 'Student',
    rating: Number(rating),
    comment: comment.trim(),
    vendorReply: null,
    vendorReplyAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

// Not async: validation throws synchronously; caller gets the write promise.
export function updateReview(reviewId, { rating, comment }) {
  const error = validateReviewInput({ rating, comment })
  if (error) throw new Error(error)

  return updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
    rating: Number(rating),
    comment: comment.trim(),
    updatedAt: serverTimestamp(),
  })
}

export function deleteReview(reviewId) {
  return deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId))
}

// Not async: validation throws synchronously; caller gets the write promise.
export function replyToReview(reviewId, replyText) {
  const error = validateReplyInput(replyText)
  if (error) throw new Error(error)
  const trimmed = (replyText ?? '').trim()

  return updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
    vendorReply: trimmed || null,
    vendorReplyAt: trimmed ? serverTimestamp() : null,
  })
}

export function getReviewSummary(reviews) {
  if (!reviews || reviews.length === 0) {
    return { count: 0, average: 0 }
  }
  const total = reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0)
  return {
    count: reviews.length,
    average: Math.round((total / reviews.length) * 10) / 10,
  }
}
