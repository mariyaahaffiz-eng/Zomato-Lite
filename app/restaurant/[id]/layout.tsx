import { notFound } from "next/navigation";
import { getRestaurantDetail } from "@/lib/restaurants";

/**
 * Existence check that runs above this segment's Suspense boundary.
 *
 * Without it, `notFound()` fires inside the page — after `loading.tsx` has
 * already streamed the shell — so the browser gets the 404 page with a 200
 * status. Doing the check here lets Next answer with a real 404 while keeping
 * the skeleton for slow database responses. `getRestaurantDetail` is wrapped in
 * React's `cache`, so the page reuses this result instead of querying twice.
 */
export default async function RestaurantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) notFound();

  const restaurant = await getRestaurantDetail(restaurantId);
  if (!restaurant) notFound();

  return children;
}
