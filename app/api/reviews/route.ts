import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

type ReviewBody = {
  restaurantId?: unknown;
  rating?: unknown;
  comment?: unknown;
};

/**
 * POST /api/reviews
 *
 * Saves exactly one review. The backend is the security boundary: the star
 * picker in the UI is a kindness, not a guarantee.
 */
export async function POST(request: Request) {
  let body: ReviewBody;

  try {
    body = (await request.json()) as ReviewBody;
  } catch {
    return NextResponse.json(
      { error: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const { restaurantId, rating, comment } = body ?? {};

  // 1. Rating must be a whole number from 1 to 5.
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 },
    );
  }

  // 2. Comment must contain something other than whitespace.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "Comment cannot be empty." },
      { status: 400 },
    );
  }

  // 3. The restaurant must actually exist. This is a database lookup.
  if (
    typeof restaurantId !== "number" ||
    !Number.isInteger(restaurantId) ||
    restaurantId < 1
  ) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 400 },
    );
  }

  try {
    const sql = getSql();

    const restaurant = await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId}
    `;

    if (restaurant.length === 0) {
      return NextResponse.json(
        { error: "Restaurant not found." },
        { status: 400 },
      );
    }

    const [saved] = await sql`
      INSERT INTO reviews (restaurant_id, rating, comment)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()})
      RETURNING id
    `;

    return NextResponse.json(
      { success: true, reviewId: saved.id },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/reviews failed:", error);
    return NextResponse.json(
      { error: "Could not save this review. Please try again." },
      { status: 500 },
    );
  }
}
