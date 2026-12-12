# AI Usage Log

Each group member logs their own AI usage entries under their matric number.

---

## 2410063

### Week 10 (v1.0 — Ratings and reviews)
- **Tool:** Antigravity (AI coding assistant)
- **What I used it for:**
  - Diagnosed why Week 1 commits/PRs were not counted on the group status page (missing matric number `2410063` in commit messages).
  - Designed and implemented the Ratings and Reviews feature in `src/features/ratings-and-reviews/` (`reviewsService.js`, `StarRating.jsx`, `ShopReviews.jsx`, `VendorReviewsPanel.jsx`) using `shopId` so it works across all shops.
  - Drafted the `reviews` collection security rules in `firestore.rules` using the `shopOwner(shopId)` helper for vendor replies and student-owned review edits/deletes.
- **How I verified it:**
  - Ran `npm run lint` and `npm run build` locally to confirm zero lint or build errors.
  - Reviewed the Firestore rule logic and diff before opening the pull request.
