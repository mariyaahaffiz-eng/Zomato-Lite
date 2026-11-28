# Zomato-Lite

A small restaurant discovery app for Sector 32, Noida. Search by the dish you want,
compare ratings computed from real review rows, and check the price and the
wait before you leave the house.

- **Frontend:** renders what it is handed. Filtering and sorting happen in the
  browser on the seeded list; nothing is averaged there.
- **Backend:** validates input and computes ratings from review rows.
- **Database:** stores facts — restaurants, menus, reviews — never an average.
- **Vercel:** puts the app on a public URL.

## Stack

Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Neon Postgres through
`@neondatabase/serverless`, raw SQL only. No ORM, no component library.

## Run locally

```bash
npm install
npm run db:setup   # applies db/schema.sql: 8 restaurants, 40 menu items, 23 reviews
npm run dev
```

Open <http://localhost:3000>.

`DATABASE_URL` must be present in `.env.local`. That file is gitignored.
`db:setup` drops and recreates the three tables, so any reviews added by hand
are replaced by the seed data.

### Moving an existing database to Sector 32, Noida

All eight places are located in and around Sector 32, Noida (coordinates and
distances are approximate demo values). If your database was seeded with the
older Ludhiana data, **do not** re-run `db:setup` — it would delete real
reviews. Run this instead:

```bash
npm run db:relocate   # UPDATEs area, address, map link, coordinates, distance only
```

It never touches reviews and is safe to run more than once. It also runs
automatically before `npm run build` (the `prebuild` script), so a Vercel
deploy brings the database in line with the code. If `DATABASE_URL` is missing
or the update fails, the build continues and just logs a message.

## Routes

| Route | What it does |
| --- | --- |
| `/` | Discovery page: hero search, cuisine chips, veg / price / rating / saved filters, near-me distance sorting, cards |
| `/restaurant/[id]` | Full detail: photo, rating breakdown, grouped menu, hours, address and map link, share, sortable reviews, save button |
| `/review/[restaurantId]` | Star picker, comment box, submit |

Favourites are stored in `localStorage` under `zomato-lite:favorites`. There is
no account and no server write.

Helpful votes are stored under `zomato-lite:helpful-votes` so a browser does not
vote on the same review twice. The count itself lives in Postgres and is shared
by everyone; the local list only remembers which buttons this device pressed.

"Near me" asks the browser for a position the first time you press it, then keeps
it in memory for the session — nothing is stored or sent to the server. Distances
are straight-line (`lib/geo.ts`), not road routes, and every card says so when the
mode is on. Denying permission leaves the rest of the page untouched; the error
message appears under the filter bar.

The theme is stored under `zomato-lite:theme`; with no stored value the app
follows `prefers-color-scheme`.

## APIs

### `GET /api/restaurants`

Optional query parameters:

| Parameter | Meaning |
| --- | --- |
| `q` | Free text: name, cuisine, area, description, tags, and menu item names |
| `cuisine` | Exact cuisine, case-insensitive |
| `veg` | `1` for pure-vegetarian restaurants only |
| `maxPrice` | Maximum price for two, in rupees |
| `minRating` | Minimum computed average, `0`–`5` |
| `sort` | `recommended`, `rating`, `distance`, `price`, `delivery` |

```json
{
  "restaurants": [
    {
      "id": 5,
      "name": "Curry & Co.",
      "cuisine": "North Indian",
      "area": "Sector 34",
      "priceForTwo": 600,
      "distanceKm": 1.3,
      "latitude": 28.5588,
      "longitude": 77.3482,
      "isVeg": false,
      "tags": ["Biryani", "Kebabs", "Late night"],
      "dishes": ["Hyderabadi Chicken Biryani", "Veg Dum Biryani", "..."],
      "averageRating": 4,
      "totalReviews": 4
    }
  ],
  "total": 1,
  "filters": { "q": "biryani", "veg": false, "sort": "recommended" }
}
```

`averageRating` is `AVG(rating)` rounded to one decimal in the backend. It is
`null` when a restaurant has no reviews. `total` is the number of rows returned.

### `GET /api/restaurants/[id]`

Returns the original response shape: `name`, `cuisine`, `area`,
`averageRating`, `totalReviews`, `latestReview`, and `reviews` (older reviews,
newest first).

### `POST /api/reviews`

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

Validates rating (integer 1–5), then comment (non-empty after trim), then that
the restaurant exists. Returns `201 { "success": true, "reviewId": 124 }`, or
`400 { "error": "..." }`.

### `POST /api/reviews/[id]/helpful`

Increments one review's `helpful_count` by one and returns the new total:

```json
{ "helpfulCount": 14 }
```

Returns `404 { "error": "Review not found." }` for an unknown id. There are no
accounts, so "one vote per person" is a browser-side courtesy: the page hides the
button after you press it and remembers that in `localStorage`. Clearing site
data allows a second vote, and the counter will honestly record what the server
received.

## The rule this app exists to teach

There is no `average_rating` column and no `latest_review` column. They are
answers, not facts. The database stores what happened; the backend computes
what it means every time a page asks.

## Design system

Tokens live in `app/globals.css` and are exposed to Tailwind through
`@theme inline`:

- warm neutral canvas, deep ink, one crimson accent, a green rating colour
- one type scale (`display`, `h1`, `h2`, `h3`, `body`, `small`, `label`)
- radii from 8px to 24px and two shadow levels
- a manual `.dark` variant, applied before paint by a tiny inline script

Body text is 16px, interactive targets are at least 44px, and the focus ring is
a 2px accent outline with a 3px offset.

## Deploy

The Vercel project is `zomato-lite`. `DATABASE_URL` is set for production,
preview and development.

To make every GitHub push deploy automatically, connect the repository in the
Vercel dashboard under **Project → Settings → Git**. That step needs a GitHub
login connection on the Vercel account, which cannot be created from a token.

## Live

<https://zomato-lite-rosy.vercel.app>
