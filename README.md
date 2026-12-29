# s2-Group04 · Section 2 · Group 04
CampusEats for IIUM: one app, every member's shop.
Live: https://s2-xored.web.app

## Members
| Matric  | Role       | Shop        | Feature | Branch          | Folder               |
|---------|------------|-------------|---------|-----------------|----------------------|
| 2415845 | Setup lead | Amiette     | Opening hours and sold out | feature-opening-hours | src/features/opening-hours |
| 2410063 | Member     | Bubur Bakar | Ratings and reviews | feature-ratings-and-reviews | src/features/ratings-and-reviews |
| 2417035 | Member     | Softie Cookies | Favourites | feature-favourites | src/features/favourites |
| 2410997 | Member     | Aro Cafe    | Promotions | feature-promotions | src/features/promotions |
| 2410233 | Member     | La Primera  | Allergen and halal info | feature-allergens | src/features/allergens |



## Features
| Feature | Problem it solves (who it helps) | Screen / route | Firestore data | Offline strategy |
|---------|----------------------------------|----------------|----------------|------------------|
| Opening hours and sold out | Vendors set their hours and mark items sold out. Students see both live, so they don't order from the wrong menu | / & /vendor/:id (students), /dashboard (vendors), /cart (checkout check) | vendors (`openHours`: `{ open, close }`), vendors/{shopId}/menu (`soldOut`) | Stale-While-Revalidate (hours note); Firestore cache (hours, sold out) |
| Ratings and reviews | Students rate and review shops; vendors reply to feedback | /vendor/:id & /dashboard | reviews (`shopId`, `studentUid`, `rating`, `comment`, `vendorReply`) | Stale-While-Revalidate (review guidelines & offline note); Firestore cache + optimistic offline queue |
| Promotions | Vendors creates promo codes to offer students with cheaper meals while creates oppurtunity for vendors in sales marketing | /dashboard , /cart | vendors/{shopId}/promos , vendors/{shopId}/promos/{code}/redemptions (`uid`, `redeemedAt`), orders (`promoCode`, `discount`, `subtotal`) | Network First (planned for v1.1) |
| Favourites | Students save their favourite vendors and menu items for quick access across devices | /, /vendor/:id, /favourites | users/{uid}/favourites/list (`items`) | Stale-While-Revalidate (planned for v1.1) |
| Allergen and halal info | Students filter out allergens or filter by halal status; vendors set item dietary info | /vendor/:id & vendor menu manager | vendors/{shopId}/menu (`allergens`, `halalStatus`) | — |

## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
|---|---|---|---|
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead |
| Page URLs (/vendor/:id, /orders) | navigateFallback | index.html | Setup lead |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead |
| Menu photos | menu-images | CacheFirst | Setup lead |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead |
| Opening hours note (/data/opening-hours.json) | opening-hours-data | StaleWhileRevalidate | 2415845 |
| Opening hours and sold out screens (/vendor/:id, /dashboard) | Firestore cache | Saved copy with a note; changes queued, shown as "Waiting to send" | 2415845 |
| Reviews data (/data/reviews.json) | reviews-data | StaleWhileRevalidate | 2410063 |
| Ratings and reviews (/vendor/:id, /dashboard) | Firestore cache | Saved reviews with sync status; create/edit/delete/reply queued with "Pending sync" and rollback error alert | 2410063 |
| Favourites data | favourites-data | StaleWhileRevalidate | 2417035 |
| Favourites screen | Firestore cache | Saved copy, toggles queued | 2417035 |
| Promotions data | promotions-data | StaleWhileRevalidate | 2410997 |
| Promotions screen | Firestore cache | Saved codes; applying a code needs a connection | 2410997 |
<!-- Each member adds 2 rows: their route, and their screen. -->

## Run it
1. git clone https://github.com/h3yzell/s2-Group04.git && cd s2-Group04
2. npm install
3. Create .env.local with the VITE_FIREBASE_* keys (from the group chat, never on GitHub)
4. npm run dev

## Test accounts (for the demo; passwords shared privately)
| Role    | Email                   |
|---------|-------------------------|
| Admin   | admin@test.com          |
| Vendor  | vendor-MATRICNO@test.com (one per member) |
| Student | student@test.com        |

## Tech
React 19 + Vite · React Router · Context API · Firebase Auth, Firestore, Hosting · vite-plugin-pwa (Workbox)

## Releases
- v1.0 (13 Dec): every shop + every feature (screen, data, rule)
- v1.1 (27 Dec): installable, every feature works offline

## AI use
See AI_USAGE.md (each member logs their own entries under their matric).

<!-- Rules: every member's matric must be in the Members table (the status check reads it).
     Matric numbers and test emails only: no names, phone numbers, real emails or passwords. -->