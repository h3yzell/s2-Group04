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

### Week 11 (v1.1 — Ratings and reviews offline support)
- **Tool:** Antigravity (AI coding assistant)
- **What I used it for:**
  - Added static review metadata in `public/data/reviews.json` and the `reviews-data` Workbox `StaleWhileRevalidate` route in `vite.config.js` under the `2410063` slot.
  - Updated `src/features/ratings-and-reviews/` for offline-first behavior:
    - `reviewsService.js`: enabled `{ includeMetadataChanges: true }` on `onSnapshot`, surfaced per-review `hasPendingWrites`, stabilized missing-timestamp sorting with `Number.MAX_SAFE_INTEGER`, added `validateReplyInput` and `formatReviewSyncError`, and removed `async` from `addReview`, `updateReview`, and `replyToReview` so validation throws synchronously while callers handle the write promise.
    - `useShopReviews.js`: feature-local hook reusing the shared `src/hooks/useOnlineStatus.js` to track offline/reconnecting cache status, fetch `/data/reviews.json`, and provide an in-app `retry()` handler.
    - `OfflineStatus.jsx`: added `ReviewsOfflineBanner` (using `.cache-note` to complement the global `OfflineBanner`), `PendingSyncBadge` (`.pending-badge`), and dismissible `SyncErrorAlert` (`.card.error`).
    - `ShopReviews.jsx`, `VendorReviewsPanel.jsx`, and `OrderReviewLink.jsx`: switched to non-blocking optimistic mutations (no hung `"Saving..."` buttons), immediate offline-unavailable messaging instead of spinners or false empty states, deferred rejection alerts with rollback, offline-safe retry, and defensive guard in `OrderReviewLink`.
  - Updated `README.md` (`Features` row and two `Offline behaviour (v1.1)` rows for `2410063`).
  - Note: `src/firebase.js` persistent local cache (`persistentLocalCache` + `persistentMultipleTabManager`) and the global `OfflineBanner` were already merged on `main` (PR #21), so `src/firebase.js` did not need to be modified.
- **How I verified it:**
  - Ran `npm run lint` (0 warnings, 0 errors across 78 files) and `npm run build` (built app and generated `dist/sw.js` cleanly with PWA v2.0.0).
  - Ran an independent code review over the branch diff to verify edge cases, repository hygiene, and AC-1 through AC-9 coverage.
  - Verified AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, and AC-8 live against `npm run preview` (`http://localhost:4173/`) in Chrome with DevTools network offline/online emulation, which caught and resolved a 0-review offline cache edge case (`hasSyncedShop` tracking in `useShopReviews.js`). AC-7 (vendor reply offline) and AC-9 (cross-profile admin delete rollback) remain for group testing with vendor/admin sessions.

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

### v1.1 — PWA: caching route and offline behaviour
- **Tool:** Claude Code
- **What I asked for:** To be guided step by step: the idea, how the app worked offline, then each change.
- **What AI gave:** Explanations and code in four lessons: the caching route, the "Saved copy" note, and "Waiting to send". 
- **What I learned:**
  - Firestore data does not go through the service worker. It has its own offline cache, so my route caches `/data/opening-hours.json` instead.
  - Offline, `await` on a Firestore write waits until the phone reconnects, which left the button stuck on "Saving…".
- **How I verified it:**
  - `npm run lint` and `npm run build` pass.
  - Using DevTools 

## 2410997

### Week 10 (v1.0 — Promotions)
- **Tool:** Claude Code
- **What I asked for:** For a guideline how to build the feature 
- **What AI gave:** Code with explanations starting from the vendor page to create and switch off codes, a promo input at checkout, an "already redeemed" popup,  the Firestore service and discount calculation.
- **Problems I ran into and what I learned:**
  - Promo code could not be created: The form showed "Could not create the code. Try again." and I first thought it was a bug in my code. The real cause was that the Promotions block in `firestore.rules` was not published in the Firebase console, so Firestore rejected the write with a permission error. Editing `firestore.rules` in the project only changes a local copy. The rules must be pasted into Firebase Console rules and published. I learned to check the browser console for the real error code, because my generic error message hid it
  - **How I verified it:**
  - use my vendor account to "Aro Cafe" creating a new promocode 
  - Student able to use the promo code on item from my vendor successfully
  - student unable to redeem the promo code twice or use it on another vendor

### Week 11 (v1.1 — Promotions offline behaviour)
- **Tool:** Claude (claude.ai chat)
- **What I asked for:** To understand the Week 9–11 offline steps and how to apply them to my Promotions feature: which caching route to add and what a user can still do when offline.
- **What AI gave:** A clear path to set up the PWA part of my feature: a caching route for `/data/promos.json` (Stale-While-Revalidate), an offline message in the promo box, and an explanation of why applying a code needs a connection.
- **One thing the AI got wrong:** It first suggested a route for the `/cart` page, which never ran because `navigateFallback` already serves page URLs. Its example also fetched `/promos/terms.json` while the route watched `/data/promos.json`, so nothing was cached until I made the two paths match.
- **What I learned:**
  - Precache covers my built files (the app shell). Runtime caching covers requests made after the page loads, such as a JSON file.
  - A Workbox route can only cache something that has a URL. Promo codes come through Firestore, so their offline copy comes from Firestore's own cache.
  - Applying a code should need a connection, because an old saved copy could show a used or expired code as valid.
  - The URL in the route and the URL in the fetch must match exactly.
- **How I verified it:**
  - `npm run build` and `npm run preview`.
  - Went to `/cart`, the page where the user applies the code.
  - Checked DevTools → Application → Cache Storage: `promotions-data` contains `/data/promos.json` (the promo note).
  - With Network set to Offline, the page still opens, the note shows, and the Apply button is disabled with an offline message. The code can only be applied when there is a network connection.

## 2417035

### Week 10 (v1.0 — Favourites)
- **Tool:** Claude Code
- **What I used it for:**
  - Built the Favourites feature (`FavouritesProvider.jsx`, `Favourites.jsx`, `FavouritesContext.js`, `useFavourites.js`) so students can save and search favourite vendors and menu items in Firestore (`users/{uid}/favourites/list`).
- **Problems I ran into and what I learned:**
  - Had to strip `undefined` fields before saving to Firestore, otherwise `setDoc` throws an error.
- **How I verified it:**
  - Tested adding and removing favourite vendors and menu items while signed in, and checked that they stayed saved after refreshing.

### Week 11 (v1.1 — Favourites offline support)
- **Tool:** Antigravity
- **What I used it for:**
  - Added `public/data/favourites.json` and the `StaleWhileRevalidate` caching route (`favourites-data`) in `vite.config.js` under `2417035`.
  - Updated `FavouritesProvider.jsx` to use `includeMetadataChanges: true` for `fromCache` and `pending` states, and removed `await` on `setDoc` so offline toggles queue immediately.
  - Updated `Favourites.jsx` to show the cached-copy and waiting-to-send notes, and added my rows to `README.md`.
- **Problems I ran into and what I learned:**
  - Learned that Firestore data uses its own local cache rather than the service worker, and `StaleWhileRevalidate` is for static HTTP files like `favourites.json`.
- **How I verified it:**
  - Ran `npm run build` to confirm `dist/sw.js` generated cleanly with no errors.

## 2410233

### Week 10 (v1.0 — Allergen and halal info)
- **Tool:** Gemini
- **What I asked for:** Guidance on finding and wiring up the allergen and halal filtering/editing feature (`src/features/allergens/`), handling missing dietary fields on existing menu items.
- **What AI gave:** Explanations of how `allergenData.js` (`COMMON_ALLERGENS`, `HALAL_STATUSES`, and `updateItemDietaryInfo`), `VendorAllergenEditor.jsx`, and `MenuList.jsx` work together.
- **Problems I ran into and what I learned:**
  - Clicking the filter pills on the menu page at first looked like nothing reacted because preexisting items didn't have `allergens` or `halalStatus` values set yet, and `VendorAllergenEditor` is used in vendor management rather than directly on customer menu cards.
- **How I verified it:**
  - Verified the filter bar and menu cards render on `/vendor/2410233-la-primera`.

### v1.1 — Offline PWA (Allergen and halal info)
- **Tool:** Gemini
- **What I asked for:** Help adding the `runtimeCaching` route in `vite.config.js` and testing offline mode.
- **What AI gave:** Verified the `allergens` caching route under owner `2410233` and guided the offline test.
- **Problems & learning:** Found the DevTools **Application** tab behind `>>`.
- **How I verified it:** Built and previewed the app, went **Offline** in DevTools, reloaded `/vendor/2410233-la-primera`, and confirmed the offline banner and Dietary & Allergen Filter still work.

 

