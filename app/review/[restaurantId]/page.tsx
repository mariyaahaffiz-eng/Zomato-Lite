import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/ReviewForm";
import { getRestaurantDetail } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

type ReviewPageProps = {
  params: Promise<{ restaurantId: string }>;
};

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: ReviewPageProps): Promise<Metadata> {
  const { restaurantId } = await params;
  const id = parseId(restaurantId);

  if (id === null) return { title: "Restaurant not found" };

  const restaurant = await getRestaurantDetail(id);
  if (!restaurant) return { title: "Restaurant not found" };

  return {
    title: `Write a review — ${restaurant.name}`,
    description: `Share what you ordered and how it went at ${restaurant.name} in ${restaurant.area}, Noida.`,
    // A blank form is not a search result worth indexing, but the restaurant
    // page it belongs to still is.
    robots: { index: false, follow: true },
  };
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { restaurantId } = await params;
  const id = parseId(restaurantId);

  if (id === null) notFound();

  const restaurant = await getRestaurantDetail(id);
  if (!restaurant) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
      <Link
        href={`/restaurant/${restaurant.id}`}
        className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-muted transition-colors hover:text-ink"
      >
        <span aria-hidden="true">←</span>
        Back to {restaurant.name}
      </Link>

      <header className="mt-4">
        <p className="text-label font-semibold uppercase tracking-[0.16em] text-accent">
          Write a review
        </p>
        <h1 className="mt-2 font-display text-h1 text-ink">
          How was {restaurant.name}?
        </h1>
        <p className="mt-2 text-body text-muted">
          {restaurant.cuisine} · {restaurant.area}, Noida
        </p>
      </header>

      <ReviewForm
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
      />

      <p className="mt-6 text-small leading-relaxed text-muted">
        Reviews appear on the restaurant page right away and count towards its
        average. One honest review beats five enthusiastic ones.
      </p>
    </main>
  );
}
