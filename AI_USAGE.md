# AI Usage Log

Each group member logs their own AI usage entries under their matric number.

---

## 2410063

### Week 10 (v1.0 — Ratings and reviews)
- **Tool:** Antigravity (AI coding assistant)
- **What I used it for:**
  - Checked the group status tracker requirements and confirmed commit message formatting (`2410063`) for Week 2 PRs.
  - Drafted boilerplate and edge-case validation for `src/features/ratings-and-reviews/` (`reviewsService.js`, `StarRating.jsx`, `ShopReviews.jsx`, `VendorReviewsPanel.jsx`, and `OrderReviewLink.jsx` for collected orders).
  - Reviewed `firestore.rules` for the `reviews` collection (`shopOwner(shopId)` for vendor replies, `changesOnly(...)` field guards, and vendor-doc existence checks).
- **How I verified it:**
  - Ran `npm run lint` and `npm run build` with zero warnings or errors.
  - Deployed `firestore.rules` and tested the feature end-to-end in the app as a student (submitting a review on `2410063-bubur-bakar` from both `/vendor/:id` and the **Leave a review** link on a collected order in `/orders`) and checked the saved document in Firestore.
