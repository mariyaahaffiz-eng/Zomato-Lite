# Zomato-Lite

A tiny restaurant review app built to show where logic lives.

- **Frontend:** the dining area. It renders what it is handed and does no maths.
- **Backend:** the kitchen. It validates input and computes the answers.
- **Database:** cold storage. It keeps facts (review rows), never averages.
- **Git:** the dated recipe book for every change.
- **Vercel:** the front door that puts the app on a public URL.

## Stack

Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Neon Postgres through
`@neondatabase/serverless`, raw SQL only.

## Run locally

```bash
npm install
npm run db:setup   # applies db/schema.sql and seeds the restaurant + 3 reviews
npm run dev
```

Open <http://localhost:3000>. The root redirects to `/restaurant/1`.

`DATABASE_URL` must be present in `.env.local`. That file is gitignored.

## The two screens

- `/restaurant/1` — name, big average, latest review, older reviews.
- `/review/1` — star picker, comment box, submit.

## The two APIs

### `POST /api/reviews`

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

Validates rating (integer 1–5), then comment (non-empty after trim), then that
the restaurant exists. Returns `201 { "success": true, "reviewId": 104 }`, or
`400 { "error": "..." }`.

### `GET /api/restaurants/1`

```json
{
  "name": "Ludhiana Burrito",
  "cuisine": "Indian",
  "area": "Sector 32",
  "averageRating": 4.3,
  "totalReviews": 3,
  "latestReview": { "id": 103, "rating": 4, "comment": "...", "createdAt": "..." },
  "reviews": [{ "id": 102, "rating": 4, "comment": "...", "createdAt": "..." }]
}
```

`averageRating` is `AVG(rating)` rounded to one decimal in the backend.
`totalReviews` is `COUNT(*)`. `latestReview` is the newest row. `reviews` is
every other review, newest first. With no reviews: `averageRating: null`,
`totalReviews: 0`, `latestReview: null`, `reviews: []`.

## The rule this app exists to teach

There is no `average_rating` column and no `latest_review` column. They are
answers, not facts. The database stores what happened; the backend computes
what it means every time the page asks.

## Live

<https://zomato-lite-rosy.vercel.app>

## Deploy

The Vercel project is `zomato-lite`. `DATABASE_URL` is set for production,
preview and development, so the build has the connection string at runtime.

This deployment was made with the Vercel CLI from this folder. To make every
GitHub push deploy automatically, connect the repository in the Vercel
dashboard under **Project → Settings → Git**. That step needs a GitHub login
connection on the Vercel account, which cannot be created from a token.

Without `DATABASE_URL`, the build can succeed while every page that needs data
fails at runtime with a 500 and "Could not load this restaurant."
