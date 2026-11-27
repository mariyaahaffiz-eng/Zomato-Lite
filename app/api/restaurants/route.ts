import { NextResponse } from "next/server";
import { isRestaurantSort } from "@/lib/filters";
import { listRestaurants, type RestaurantFilters } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

function parseNumber(value: string | null, min: number, max: number) {
  if (value === null || value.trim() === "") return null;

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;

  return Math.min(Math.max(parsed, min), max);
}

/**
 * GET /api/restaurants
 *
 * Query parameters, all optional:
 *   q          free text — matches names, cuisines, areas, tags, and menu items
 *   cuisine    exact cuisine, case-insensitive
 *   veg        "1" to show only pure-vegetarian restaurants
 *   maxPrice   price for two, in rupees
 *   minRating  computed average rating, 0–5
 *   sort       recommended | rating | distance | price | delivery
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const sortParam = searchParams.get("sort") ?? "";
  const cuisine = searchParams.get("cuisine")?.trim() || null;
  const vegParam = (searchParams.get("veg") ?? "").toLowerCase();

  const filters: RestaurantFilters = {
    q: searchParams.get("q")?.trim().slice(0, 80) ?? "",
    cuisine: cuisine ? cuisine.slice(0, 40) : null,
    veg: ["1", "true", "yes"].includes(vegParam),
    maxPrice: parseNumber(searchParams.get("maxPrice"), 0, 100_000),
    minRating: parseNumber(searchParams.get("minRating"), 0, 5),
    sort: isRestaurantSort(sortParam) ? sortParam : "recommended",
  };

  try {
    const restaurants = await listRestaurants(filters);

    return NextResponse.json(
      {
        restaurants,
        total: restaurants.length,
        filters,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/restaurants failed:", error);

    return NextResponse.json(
      { error: "Could not load restaurants. Please try again." },
      { status: 500 },
    );
  }
}
