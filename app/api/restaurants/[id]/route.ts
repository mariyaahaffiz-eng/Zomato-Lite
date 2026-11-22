import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function toReview(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/**
 * GET /api/restaurants/[id]
 *
 * Returns the restaurant, its computed rating summary, and its reviews.
 * The response is shaped like the screen: name, big rating, latest review,
 * then the older reviews. The frontend has no maths left to do.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  try {
    const sql = getSql();

    const restaurants = await sql`
      SELECT id, name, cuisine, area
      FROM restaurants
      WHERE id = ${restaurantId}
    `;

    if (restaurants.length === 0) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 404 },
      );
    }

    const restaurant = restaurants[0];

    // The two computed answers. There is no stored average anywhere.
    const [stats] = await sql`
      SELECT
        AVG(rating)::float AS average_rating,
        COUNT(*)::int      AS total_reviews
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
    `;

    const rows = (await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
      ORDER BY created_at DESC, id DESC
    `) as ReviewRow[];

    // Newest first, so the first row is the latest review and the rest are older.
    const [latest, ...older] = rows;

    const averageRating =
      stats.average_rating === null
        ? null
        : Math.round(stats.average_rating * 10) / 10;

    return NextResponse.json({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      area: restaurant.area,
      averageRating,
      totalReviews: stats.total_reviews,
      latestReview: latest ? toReview(latest) : null,
      reviews: older.map(toReview),
    });
  } catch (error) {
    console.error("GET /api/restaurants/[id] failed:", error);
    return NextResponse.json(
      { error: "Could not load this restaurant. Please try again." },
      { status: 500 },
    );
  }
}
