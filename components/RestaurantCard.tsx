import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/components/FavoriteButton";
import {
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
} from "@/lib/format";
import type { RestaurantSummary } from "@/lib/restaurants";

type RestaurantCardProps = {
  restaurant: RestaurantSummary;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  priority?: boolean;
  /** True distance from the visitor, when they have shared their location. */
  nearbyDistanceKm?: number;
};

export function RestaurantCard({
  restaurant,
  isFavorite,
  onToggleFavorite,
  priority = false,
  nearbyDistanceKm,
}: RestaurantCardProps) {
  const {
    id,
    name,
    cuisine,
    area,
    description,
    imageUrl,
    imageAlt,
    priceForTwo,
    deliveryMinutes,
    distanceKm,
    isVeg,
    tags,
    averageRating,
    totalReviews,
  } = restaurant;

  const distanceLabel =
    nearbyDistanceKm !== undefined && nearbyDistanceKm < 0.1
      ? "< 0.1 km"
      : formatDistance(nearbyDistanceKm ?? distanceKm);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-accent/30 hover:shadow-lift focus-within:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 368px, (min-width: 640px) 45vw, 100vw"
          priority={priority}
          className="object-cover transition duration-700 group-hover:scale-[1.06]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/45 to-transparent"
          aria-hidden="true"
        />

        <div className="absolute left-3 top-3">
          {averageRating === null ? (
            <span className="inline-flex items-center rounded-full bg-surface/95 px-3 py-1.5 text-label font-semibold text-ink shadow-sm backdrop-blur">
              New
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-rating px-2.5 py-1.5 text-small font-semibold text-rating-foreground shadow-sm">
              <StarIcon className="h-3.5 w-3.5" />
              {formatRating(averageRating)}
              <span className="sr-only">
                out of 5, from {totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"}
              </span>
            </span>
          )}
        </div>

        {isVeg && (
          <span className="glass absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label font-semibold text-rating-text shadow-sm">
            <LeafIcon className="h-3.5 w-3.5" />
            Veg
          </span>
        )}
      </div>

      <FavoriteButton
        restaurantName={name}
        isFavorite={isFavorite}
        onToggle={onToggleFavorite}
        className="absolute right-3 top-3 z-20"
      />

      <div className="flex flex-1 flex-col gap-2.5 p-5">
        {tags.length > 0 && (
          <p className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
            {tags.slice(0, 2).join(" · ")}
          </p>
        )}

        <h3 className="font-display text-xl font-semibold leading-snug text-ink">
          {/* The empty pseudo-element stretches this link over the whole card. */}
          <Link
            href={`/restaurant/${id}`}
            className="rounded after:absolute after:inset-0 after:z-10 after:rounded-3xl after:content-['']"
          >
            {name}
          </Link>
        </h3>

        <p className="flex items-center gap-1.5 text-small text-muted">
          <MapPinIcon className="h-4 w-4 shrink-0" />
          <span>
            {cuisine} · {area}, Noida
          </span>
        </p>

        <p className="line-clamp-2 text-small leading-relaxed text-muted">
          {description}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-3">
          <p className="text-small">
            <span className="font-display text-lg font-semibold text-ink">
              {formatPrice(priceForTwo)}
            </span>{" "}
            <span className="text-muted">for two</span>
          </p>
          <p className="flex items-center gap-x-3 text-small text-muted">
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-4 w-4" />
              {formatDelivery(deliveryMinutes)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPinIcon className="h-4 w-4" />
              {distanceLabel}
              {nearbyDistanceKm !== undefined && (
                <span className="sr-only"> from your location</span>
              )}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
}
