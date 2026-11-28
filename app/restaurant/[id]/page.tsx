import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailFavorite } from "@/components/DetailFavorite";
import { MenuSection } from "@/components/MenuSection";
import { RatingSummary } from "@/components/RatingSummary";
import { ReviewList } from "@/components/ReviewList";
import { ShareButton } from "@/components/ShareButton";
import {
  ArrowRightIcon,
  ClockIcon,
  LeafIcon,
  MapPinIcon,
  StarIcon,
} from "@/components/Icons";
import {
  formatDelivery,
  formatDistance,
  formatPrice,
  formatRating,
  pluralize,
} from "@/lib/format";
import { getRestaurantDetail } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

type RestaurantPageProps = {
  params: Promise<{ id: string }>;
};

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: RestaurantPageProps): Promise<Metadata> {
  const { id } = await params;
  const restaurantId = parseId(id);

  if (restaurantId === null) return { title: "Restaurant not found" };

  const restaurant = await getRestaurantDetail(restaurantId);
  if (!restaurant) return { title: "Restaurant not found" };

  const description = `${restaurant.cuisine} in ${restaurant.area}, Noida. ${restaurant.description}`;
  const path = `/restaurant/${restaurant.id}`;
  const socialTitle = `${restaurant.name} — ${restaurant.cuisine} in ${restaurant.area}`;

  return {
    title: restaurant.name,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      url: path,
      title: socialTitle,
      description,
      images: [
        {
          url: restaurant.imageUrl,
          width: 1200,
          height: 800,
          alt: restaurant.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [restaurant.imageUrl],
    },
  };
}

export default async function RestaurantPage({ params }: RestaurantPageProps) {
  const { id } = await params;
  const restaurantId = parseId(id);

  if (restaurantId === null) notFound();

  const restaurant = await getRestaurantDetail(restaurantId);
  if (!restaurant) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-small text-muted">
          <li>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-md transition-colors hover:text-link"
            >
              All restaurants
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {restaurant.name}
          </li>
        </ol>
      </nav>

      <div className="mt-2 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="rise relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-surface-muted shadow-lift">
          <Image
            src={restaurant.imageUrl}
            alt={restaurant.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
          {restaurant.isVeg && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-3 py-1.5 text-label font-semibold text-rating-text shadow-sm backdrop-blur">
              <LeafIcon className="h-3.5 w-3.5" />
              Pure veg
            </span>
          )}
        </div>

        <div className="rise" style={{ "--d": "120ms" } as CSSProperties}>
          {restaurant.tags.length > 0 && (
            <p className="text-label font-semibold uppercase tracking-[0.16em] text-accent">
              {restaurant.tags.slice(0, 3).join(" · ")}
            </p>
          )}

          <h1 className="mt-3 font-display text-h1 text-ink">
            {restaurant.name}
          </h1>
          <p className="mt-2 text-body text-muted">
            {restaurant.cuisine} · {restaurant.area}, Noida
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            {restaurant.averageRating === null ? (
              <span className="inline-flex items-center rounded-full bg-surface-muted px-3 py-1.5 text-small font-semibold text-ink">
                New
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rating px-3 py-1.5 text-small font-semibold text-rating-foreground">
                <StarIcon className="h-4 w-4" />
                {formatRating(restaurant.averageRating)}
                <span className="sr-only">out of 5</span>
              </span>
            )}

            <a
              href="#reviews"
              className="inline-flex min-h-11 items-center text-small font-medium text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
            >
              {pluralize(restaurant.totalReviews, "review")}
            </a>
          </div>

          <p className="mt-5 max-w-xl text-body leading-relaxed text-muted">
            {restaurant.description}
          </p>

          <dl className="mt-6 grid max-w-lg grid-cols-3 gap-3">
            <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-card">
              <dt className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
                Price for two
              </dt>
              <dd className="mt-1 text-h3 font-semibold text-ink">
                {formatPrice(restaurant.priceForTwo)}
              </dd>
            </div>
            <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-card">
              <dt className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
                Delivery
              </dt>
              <dd className="mt-1 text-h3 font-semibold text-ink">
                {formatDelivery(restaurant.deliveryMinutes)}
              </dd>
            </div>
            <div className="rounded-2xl border border-line bg-surface px-4 py-3 shadow-card">
              <dt className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
                Distance
              </dt>
              <dd className="mt-1 text-h3 font-semibold text-ink">
                {formatDistance(restaurant.distanceKm)}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/review/${restaurant.id}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Write a review
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <DetailFavorite id={restaurant.id} name={restaurant.name} />
            <ShareButton
              title={`${restaurant.name} — ${restaurant.cuisine} in ${restaurant.area}`}
              text={`${restaurant.cuisine} in ${restaurant.area}, Noida. ${restaurant.description}`}
            />
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
        <MenuSection menu={restaurant.menu} />

        <aside className="space-y-6 lg:sticky lg:top-24">
          <RatingSummary
            averageRating={restaurant.averageRating}
            totalReviews={restaurant.totalReviews}
            breakdown={restaurant.ratingBreakdown}
          />

          <section
            aria-labelledby="details-heading"
            className="rounded-3xl border border-line bg-surface p-6 shadow-card"
          >
            <h2
              id="details-heading"
              className="text-label font-semibold uppercase tracking-[0.12em] text-muted"
            >
              The details
            </h2>

            <dl className="mt-4 space-y-5 text-small">
              <div>
                <dt className="flex items-center gap-2 font-semibold text-ink">
                  <ClockIcon className="h-4 w-4 text-muted" />
                  Hours
                </dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  {restaurant.openingHours}
                </dd>
              </div>

              <div>
                <dt className="flex items-center gap-2 font-semibold text-ink">
                  <MapPinIcon className="h-4 w-4 text-muted" />
                  Address
                </dt>
                <dd className="mt-1 leading-relaxed text-muted">
                  {restaurant.address}
                </dd>
                <dd className="mt-1">
                  <a
                    href={restaurant.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
                  >
                    Open in Maps
                    <ArrowRightIcon className="h-4 w-4" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>

      <div className="mt-12">
        <ReviewList
          restaurantId={restaurant.id}
          restaurantName={restaurant.name}
          reviews={restaurant.reviews}
        />
      </div>
    </main>
  );
}
