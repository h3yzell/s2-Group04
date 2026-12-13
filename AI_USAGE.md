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

---

## 2415845

### Week 10 (v1.0 — Base upgrade)
- **Tool:** Claude Code
- **What I asked for:** Compare my individual CampusEats project (Week 8) with the group repo, and bring over what every member's feature needs: Firestore, roles, vendor dashboard, admin, orders and rules.
- **What AI gave:** The ported base code, `firestore.rules` with the `shopOwner()` and `changesOnly()` helpers, and a seed function that skips shops already in Firestore.

### Week 10 (v1.0 — Opening hours and sold out)
- **Tool:** Claude Code
- **What I asked for:** To be taught the feature step by step.
- **What AI gave:** Code and explanations in three lessons: opening hours, sold out, and blocking checkout when a cart item sells out. 
- **What I changed or rejected:**
  - I rejected a separate vendor page (`ManageShopPage.jsx`), because it needed a new route in the shared `App.jsx`. The controls are on the dashboard instead.
- **Problems I ran into and what I learned:**
  - Blank page: I typed `openhours` instead of `openHours`, and one import was missing. JavaScript is case-sensitive.
  - "Insufficient permission" when saving hours: a rule does nothing until it is published.
  - The live site went blank after I saved new hours, because its older code expected text and not `{ open, close }`.
  - While testing, I found that the cart is shared between accounts on the same browser, because it is saved in `localStorage`.
  - **How I verified it:**
  - Saved hours as the vendor and saw them change as a student without refreshing.
  - Marked an item sold out and checked that "Add to cart" was disabled.
  - Checked that checkout is blocked when an item in the cart sells out.
