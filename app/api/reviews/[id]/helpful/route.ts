import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * POST /api/reviews/[id]/helpful
 *
 * Increments one review's helpful count and returns the new total. There is no
 * account system, so "one vote per person" is enforced by the browser
 * (localStorage) rather than here. The counter itself is honest: it counts the
 * votes the server actually received.
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const reviewId = Number(id);

  if (!Number.isInteger(reviewId) || reviewId < 1) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  try {
    const sql = getSql();

    const rows = (await sql`
      UPDATE reviews
      SET helpful_count = helpful_count + 1
      WHERE id = ${reviewId}
      RETURNING helpful_count
    `) as Array<{ helpful_count: number | string }>;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({
      helpfulCount: Number(rows[0].helpful_count),
    });
  } catch (error) {
    console.error("POST /api/reviews/[id]/helpful failed:", error);

    return NextResponse.json(
      { error: "Could not save your vote. Please try again." },
      { status: 500 },
    );
  }
}
