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
    (snapshot) => {
      const reviews = snapshot.docs.map((entry) => ({
        ...entry.data({ serverTimestamps: 'estimate' }),
        id: entry.id,
      }))
      reviews.sort(
        (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0),
      )
      onData(reviews)
    },
    onError,
  )
}

export function validateReviewInput({ rating, comment }) {
  const numericRating = Number(rating)
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return 'Please choose a rating between 1 and 5 stars.'
  }
  const trimmed = comment.trim()
  if (!trimmed) {
    return 'Please write a short review comment.'
  }
  if (trimmed.length > 500) {
    return 'Review comment must be 500 characters or fewer.'
  }
  return null
}

export async function addReview({ shopId, studentUid, studentName, rating, comment }) {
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

export async function updateReview(reviewId, { rating, comment }) {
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

export async function replyToReview(reviewId, replyText) {
  const trimmed = replyText.trim()
  if (trimmed.length > 500) {
    throw new Error('Reply must be 500 characters or fewer.')
  }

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
