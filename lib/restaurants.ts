import { cache } from "react";
import { getSql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import type { RestaurantSort } from "@/lib/filters";

/**
 * Data access for restaurant discovery.
 *
 * Two rules carry over from the original app:
 *   1. Only facts are stored. Ratings are recomputed from review rows.
 *   2. The screen never does maths it could be handed. Rounding happens here,
 *      once, so cards and the API cannot disagree.
 */

export type RestaurantSummary = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  priceForTwo: number;
  deliveryMinutes: number;
  distanceKm: number;
  /** Demo-accurate coordinates, used by "Near me" on the client. */
  latitude: number;
  longitude: number;
  isVeg: boolean;
  tags: string[];
  /** Menu item names, used for dish search and the detail page. */
  dishes: string[];
  averageRating: number | null;
  totalReviews: number;
};

export type RestaurantFilters = {
  q?: string;
  cuisine?: string | null;
  veg?: boolean;
  maxPrice?: number | null;
  minRating?: number | null;
  sort?: RestaurantSort;
  limit?: number;
};

type RestaurantRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string;
  image_url: string;
  image_alt: string;
  price_for_two: number;
  delivery_minutes: number;
  distance_km: number | string;
  latitude: number | string;
  longitude: number | string;
  is_veg: boolean;
  tags: string[] | null;
  dishes: string[] | null;
  average_rating: number | string | null;
  total_reviews: number | string;
};

const ORDER_BY: Record<RestaurantSort, string> = {
  recommended:
    "average_rating DESC NULLS LAST, total_reviews DESC, r.name ASC",
  rating: "average_rating DESC NULLS LAST, total_reviews DESC, r.name ASC",
  distance: "r.distance_km ASC, r.name ASC",
  price: "r.price_for_two ASC, r.name ASC",
  delivery: "r.delivery_minutes ASC, r.name ASC",
};

/** Escapes LIKE wildcards so a search for "100%" stays a literal search. */
function toLikePattern(input: string) {
  return `%${input.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
}

function toNumber(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

function toSummary(row: RestaurantRow): RestaurantSummary {
  const average =
    row.average_rating === null ? null : toNumber(row.average_rating);

  return {
    id: row.id,
    name: row.name,
    cuisine: row.cuisine,
    area: row.area,
    description: row.description,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    priceForTwo: row.price_for_two,
    deliveryMinutes: row.delivery_minutes,
    distanceKm: toNumber(row.distance_km),
    latitude: toNumber(row.latitude),
    longitude: toNumber(row.longitude),
    isVeg: row.is_veg,
    tags: row.tags ?? [],
    dishes: row.dishes ?? [],
    averageRating: average === null ? null : Math.round(average * 10) / 10,
    totalReviews: toNumber(row.total_reviews),
  };
}

export async function listRestaurants(
  filters: RestaurantFilters = {},
): Promise<RestaurantSummary[]> {
  const sql = getSql();
  const values: unknown[] = [];
  const where: string[] = [];
  const having: string[] = [];

  const search = filters.q?.trim();

  if (search) {
    values.push(toLikePattern(search));
    const pattern = `$${values.length}`;

    where.push(`(
      r.name ILIKE ${pattern}
      OR r.cuisine ILIKE ${pattern}
      OR r.area ILIKE ${pattern}
      OR r.description ILIKE ${pattern}
      OR array_to_string(r.tags, ' ') ILIKE ${pattern}
      OR EXISTS (
        SELECT 1
        FROM menu_items menu
        WHERE menu.restaurant_id = r.id
          AND (
            menu.name ILIKE ${pattern}
            OR menu.category ILIKE ${pattern}
            OR menu.description ILIKE ${pattern}
          )
      )
    )`);
  }

  if (filters.cuisine) {
    values.push(filters.cuisine);
    where.push(`LOWER(r.cuisine) = LOWER($${values.length})`);
  }

  if (filters.veg) {
    where.push("r.is_veg = TRUE");
  }

  if (typeof filters.maxPrice === "number") {
    values.push(filters.maxPrice);
    where.push(`r.price_for_two <= $${values.length}`);
  }

  if (typeof filters.minRating === "number") {
    values.push(filters.minRating);
    having.push(`AVG(review.rating) >= $${values.length}`);
  }

  const limit = Math.min(Math.max(Math.trunc(filters.limit ?? 60), 1), 100);
  values.push(limit);

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const havingSql = having.length > 0 ? `HAVING ${having.join(" AND ")}` : "";
  const orderBy = ORDER_BY[filters.sort ?? "recommended"];

  const rows = (await sql.query(
    `
      SELECT
        r.id,
        r.name,
        r.cuisine,
        r.area,
        r.description,
        r.image_url,
        r.image_alt,
        r.price_for_two,
        r.delivery_minutes,
        r.distance_km::float AS distance_km,
        r.latitude::float AS latitude,
        r.longitude::float AS longitude,
        r.is_veg,
        r.tags,
        ARRAY(
          SELECT menu.name
          FROM menu_items menu
          WHERE menu.restaurant_id = r.id
          ORDER BY menu.id
        ) AS dishes,
        AVG(review.rating)::float AS average_rating,
        COUNT(review.id)::int AS total_reviews
      FROM restaurants r
      LEFT JOIN reviews review ON review.restaurant_id = r.id
      ${whereSql}
      GROUP BY r.id
      ${havingSql}
      ORDER BY ${orderBy}
      LIMIT $${values.length}
    `,
    values,
  )) as RestaurantRow[];

  return rows.map(toSummary);
}

export type CuisineSummary = {
  name: string;
  count: number;
};

/** Drives the cuisine chips, so the list can never drift from the data. */
export async function listCuisines(): Promise<CuisineSummary[]> {
  const sql = getSql();

  const rows = (await sql`
    SELECT cuisine AS name, COUNT(*)::int AS count
    FROM restaurants
    GROUP BY cuisine
    ORDER BY count DESC, cuisine ASC
  `) as Array<{ name: string; count: number | string }>;

  return rows.map((row) => ({ name: row.name, count: toNumber(row.count) }));
}

/* ------------------------------------------------------------------------- */
/* Detail page                                                                */
/* ------------------------------------------------------------------------- */

export type MenuItem = {
  id: number;
  category: string;
  name: string;
  description: string;
  price: number;
  isVeg: boolean;
};

export type RestaurantReview = {
  id: number;
  rating: number;
  comment: string;
  helpfulCount: number;
  createdAt: string;
  /**
   * Pre-formatted on the server. Formatting in the client would make the
   * server HTML and the hydrated HTML depend on two different ICU versions,
   * which React reports as a mismatch.
   */
  createdAtLabel: string;
};

export type RatingBucket = {
  stars: number;
  count: number;
};

export type RestaurantDetail = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  priceForTwo: number;
  deliveryMinutes: number;
  distanceKm: number;
  isVeg: boolean;
  tags: string[];
  address: string;
  mapUrl: string;
  openingHours: string;
  averageRating: number | null;
  totalReviews: number;
  /** Five rows, 5 stars down to 1, so the page can draw the bars as handed. */
  ratingBreakdown: RatingBucket[];
  menu: MenuItem[];
  /** Newest first. Sorting on the page is presentation only. */
  reviews: RestaurantReview[];
};

type DetailRow = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  description: string;
  image_url: string;
  image_alt: string;
  price_for_two: number;
  delivery_minutes: number;
  distance_km: number | string;
  is_veg: boolean;
  tags: string[] | null;
  address: string;
  map_url: string;
  opening_hours: string;
  average_rating: number | string | null;
  total_reviews: number | string;
};

type MenuItemRow = {
  id: number;
  category: string;
  name: string;
  description: string;
  price: number;
  is_veg: boolean;
};

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  helpful_count: number | string;
  created_at: string | Date;
};

/**
 * Everything the detail page needs, in three queries.
 *
 * Wrapped in React's `cache` so `generateMetadata` and the page component share
 * one result instead of asking Neon for the same rows twice per request.
 */
export const getRestaurantDetail = cache(async function getRestaurantDetail(
  id: number,
): Promise<RestaurantDetail | null> {
  const sql = getSql();

  const [detailRows, menuRows, reviewRows] = (await Promise.all([
    sql.query(
      `
        SELECT
          r.id,
          r.name,
          r.cuisine,
          r.area,
          r.description,
          r.image_url,
          r.image_alt,
          r.price_for_two,
          r.delivery_minutes,
          r.distance_km::float AS distance_km,
          r.is_veg,
          r.tags,
          r.address,
          r.map_url,
          r.opening_hours,
          AVG(review.rating)::float AS average_rating,
          COUNT(review.id)::int AS total_reviews
        FROM restaurants r
        LEFT JOIN reviews review ON review.restaurant_id = r.id
        WHERE r.id = $1
        GROUP BY r.id
      `,
      [id],
    ),
    sql.query(
      `
        SELECT id, category, name, description, price, is_veg
        FROM menu_items
        WHERE restaurant_id = $1
        ORDER BY id
      `,
      [id],
    ),
    sql.query(
      `
        SELECT id, rating, comment, helpful_count, created_at
        FROM reviews
        WHERE restaurant_id = $1
        ORDER BY created_at DESC, id DESC
      `,
      [id],
    ),
  ])) as unknown as [DetailRow[], MenuItemRow[], ReviewRow[]];

  const row = detailRows[0];
  if (!row) return null;

  const average =
    row.average_rating === null ? null : toNumber(row.average_rating);

  const counts = new Map<number, number>();
  for (const review of reviewRows) {
    counts.set(review.rating, (counts.get(review.rating) ?? 0) + 1);
  }

  return {
    id: row.id,
    name: row.name,
    cuisine: row.cuisine,
    area: row.area,
    description: row.description,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    priceForTwo: row.price_for_two,
    deliveryMinutes: row.delivery_minutes,
    distanceKm: toNumber(row.distance_km),
    isVeg: row.is_veg,
    tags: row.tags ?? [],
    address: row.address,
    mapUrl: row.map_url,
    openingHours: row.opening_hours,
    averageRating: average === null ? null : Math.round(average * 10) / 10,
    totalReviews: toNumber(row.total_reviews),
    ratingBreakdown: [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts.get(stars) ?? 0,
    })),
    menu: menuRows.map((item) => ({
      id: item.id,
      category: item.category,
      name: item.name,
      description: item.description,
      price: item.price,
      isVeg: item.is_veg,
    })),
    reviews: reviewRows.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      helpfulCount: toNumber(review.helpful_count),
      createdAt: new Date(review.created_at).toISOString(),
      createdAtLabel: formatDate(new Date(review.created_at).toISOString()),
    })),
  };
});
