"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { RestaurantCard } from "@/components/RestaurantCard";
import { useFavorites } from "@/components/useFavorites";
import {
  ArrowRightIcon,
  ClockIcon,
  CloseIcon,
  HeartIcon,
  LeafIcon,
  LocateIcon,
  SearchIcon,
  StarIcon,
} from "@/components/Icons";
import {
  PRICE_BUCKETS,
  RATING_OPTIONS,
  SEARCH_SUGGESTIONS,
  SORT_OPTIONS,
  type RestaurantSort,
} from "@/lib/filters";
import { haversineKm, type Coordinates } from "@/lib/geo";
import {
  formatDelivery,
  formatDistance,
  formatRating,
  pluralize,
} from "@/lib/format";
import type { CuisineSummary, RestaurantSummary } from "@/lib/restaurants";

type DiscoverProps = {
  restaurants: RestaurantSummary[];
  cuisines: CuisineSummary[];
};

const primaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover";

function sortRestaurants(
  list: RestaurantSummary[],
  sort: RestaurantSort,
  distances: Map<number, number> | null = null,
) {
  const copy = [...list];
  const byName = (a: RestaurantSummary, b: RestaurantSummary) =>
    a.name.localeCompare(b.name);
  const distanceOf = (restaurant: RestaurantSummary) =>
    distances?.get(restaurant.id) ?? restaurant.distanceKm;

  switch (sort) {
    case "distance":
      return copy.sort(
        (a, b) => distanceOf(a) - distanceOf(b) || byName(a, b),
      );
    case "price":
      return copy.sort((a, b) => a.priceForTwo - b.priceForTwo || byName(a, b));
    case "delivery":
      return copy.sort(
        (a, b) => a.deliveryMinutes - b.deliveryMinutes || byName(a, b),
      );
    default:
      return copy.sort(
        (a, b) =>
          (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
          b.totalReviews - a.totalReviews ||
          byName(a, b),
      );
  }
}

function FilterChip({
  active,
  onClick,
  icon,
  children,
  disabled = false,
  busy = false,
}: {
  active: boolean;
  onClick: () => void;
  icon?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-busy={busy || undefined}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-small font-medium transition-colors ${
        active
          ? "border-accent bg-accent text-accent-foreground shadow-[0_6px_14px_-8px_rgb(203_32_45/0.8)]"
          : "border-line bg-surface text-ink hover:border-accent/40 hover:bg-accent-soft"
      } ${disabled ? "cursor-wait opacity-70" : ""}`}
    >
      {icon}
      {children}
    </button>
  );
}

function SelectControl({
  label,
  ariaLabel,
  value,
  onChange,
  children,
}: {
  label: string;
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-small transition-colors focus-within:border-accent">
      <span className="font-medium text-muted">{label}</span>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-9 cursor-pointer rounded-md bg-transparent py-1 pr-1 font-semibold text-ink"
      >
        {children}
      </select>
    </div>
  );
}

export function Discover({ restaurants, cuisines }: DiscoverProps) {
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [priceKey, setPriceKey] = useState("any");
  const [ratingKey, setRatingKey] = useState("any");
  const [sort, setSort] = useState<RestaurantSort>("recommended");
  const [savedOnly, setSavedOnly] = useState(false);
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [nearMe, setNearMe] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const { ids: favoriteIds, toggle } = useFavorites();

  /**
   * Only computed while "Near me" is on: a straight-line distance from the
   * visitor, not a road route, so the note under the toolbar says so.
   */
  const distances = useMemo(() => {
    if (!nearMe || !position) return null;

    const map = new Map<number, number>();
    for (const restaurant of restaurants) {
      // Full precision for sorting; the card rounds to 100 m for display.
      map.set(restaurant.id, haversineKm(position, restaurant));
    }
    return map;
  }, [nearMe, position, restaurants]);

  const totalReviews = useMemo(
    () => restaurants.reduce((sum, restaurant) => sum + restaurant.totalReviews, 0),
    [restaurants],
  );

  const featured = useMemo(() => {
    return [...restaurants].sort(
      (a, b) =>
        (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
        b.totalReviews - a.totalReviews,
    )[0];
  }, [restaurants]);

  const normalizedQuery = query.trim().toLowerCase();
  const maxPrice =
    PRICE_BUCKETS.find((bucket) => bucket.value === priceKey)?.max ?? null;
  const minRating =
    RATING_OPTIONS.find((option) => option.value === ratingKey)?.min ?? null;

  const results = useMemo(() => {
    const matches = restaurants.filter((restaurant) => {
      if (savedOnly && !favoriteIds.includes(restaurant.id)) return false;
      if (cuisine !== "All" && restaurant.cuisine !== cuisine) return false;
      if (vegOnly && !restaurant.isVeg) return false;

      if (maxPrice !== null && restaurant.priceForTwo > maxPrice) return false;

      if (
        minRating !== null &&
        (restaurant.averageRating ?? 0) < minRating
      ) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = [
          restaurant.name,
          restaurant.cuisine,
          restaurant.area,
          restaurant.description,
          ...restaurant.tags,
          ...restaurant.dishes,
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    });

    return sortRestaurants(matches, nearMe ? "distance" : sort, distances);
  }, [
    restaurants,
    favoriteIds,
    savedOnly,
    cuisine,
    vegOnly,
    maxPrice,
    minRating,
    normalizedQuery,
    sort,
    nearMe,
    distances,
  ]);

  const activeFilterCount = [
    normalizedQuery.length > 0,
    cuisine !== "All",
    vegOnly,
    priceKey !== "any",
    ratingKey !== "any",
    savedOnly,
  ].filter(Boolean).length;

  const resultsLabel =
    activeFilterCount === 0
      ? `${pluralize(restaurants.length, "place")} to try`
      : `${results.length} of ${restaurants.length} match`;

  const savedEmpty = savedOnly && favoriteIds.length === 0;

  function clearAll() {
    setQuery("");
    setCuisine("All");
    setVegOnly(false);
    setPriceKey("any");
    setRatingKey("any");
    setSavedOnly(false);
    setNearMe(false);
  }

  /**
   * The first click is the permission request. A granted position is cached for
   * the session, so toggling on and off afterwards costs nothing.
   */
  function toggleNearMe() {
    if (nearMe) {
      setNearMe(false);
      return;
    }

    if (position) {
      setNearMe(true);
      return;
    }

    if (!("geolocation" in navigator)) {
      setLocationMessage("This browser cannot share your location.");
      return;
    }

    setLocating(true);
    setLocationMessage("");

    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
        });
        setNearMe(true);
        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location is blocked. Allow it in your browser’s site settings, then try again."
            : error.code === error.TIMEOUT
              ? "Finding your location took too long. Try again in a moment."
              : "We couldn’t find your location. Try again.",
        );
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    scrollToResults();
  }

  function scrollToResults() {
    const target = document.getElementById("discover-results");
    if (!target) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <>
      <section className="hero-surface relative overflow-hidden border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <p className="rise glass inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-small font-semibold text-ink shadow-sm">
                <span
                  className="relative flex h-2.5 w-2.5"
                  aria-hidden="true"
                >
                  <span className="ping-soft absolute inline-flex h-full w-full rounded-full bg-accent" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
                Delivering to Sector 32, Noida
              </p>
              <h1
                className="rise mt-5 font-display text-[2.7rem] leading-[1.03] tracking-[-0.03em] text-ink sm:text-[3.4rem] lg:text-[3.9rem]"
                style={{ "--d": "80ms" } as CSSProperties}
              >
                Find a place worth{" "}
                <span className="italic text-accent">going back to.</span>
              </h1>
              <p
                className="rise mt-5 max-w-xl text-body leading-relaxed text-muted"
                style={{ "--d": "160ms" } as CSSProperties}
              >
                {restaurants.length} hand-picked spots in and around Sector 32,
                Noida. Search by the dish you’re craving, compare ratings built
                from real reviews, and check the price, the wait, and the
                address before you head out.
              </p>

              <form
                role="search"
                onSubmit={handleSearchSubmit}
                className="rise relative mt-8 max-w-xl"
                style={{ "--d": "240ms" } as CSSProperties}
              >
                <label htmlFor="restaurant-search" className="sr-only">
                  Search restaurants by name, dish, cuisine, or area
                </label>
                <SearchIcon className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-accent" />
                <input
                  id="restaurant-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try “biryani”, “dosa”, or “Sector 18”"
                  autoComplete="off"
                  className="h-14 w-full rounded-full border border-line bg-surface pl-13 pr-14 text-body text-ink shadow-lift transition-colors placeholder:text-muted/75 focus:border-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <CloseIcon className="h-5 w-5" />
                  </button>
                )}
              </form>

              <div
                className="rise mt-4 flex flex-wrap items-center gap-2"
                style={{ "--d": "300ms" } as CSSProperties}
              >
                <span className="text-small text-muted">Popular right now:</span>
                {SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="min-h-11 rounded-full border border-line bg-surface px-3.5 text-small font-medium text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <p className="mt-3 min-h-6 text-small text-muted">
                {normalizedQuery ? (
                  <>
                    <span className="font-semibold text-ink">
                      {results.length}
                    </span>{" "}
                    {results.length === 1 ? "place matches" : "places match"}{" "}
                    <span className="whitespace-nowrap">
                      “{query.trim()}”.
                    </span>{" "}
                    <button
                      type="button"
                      onClick={scrollToResults}
                      className="font-semibold text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
                    >
                      See results
                    </button>
                  </>
                ) : (
                  "Search covers every dish on every menu."
                )}
              </p>

              <dl
                className="rise mt-7 grid max-w-md grid-cols-3 gap-3"
                style={{ "--d": "360ms" } as CSSProperties}
              >
                {[
                  { label: "Places", value: restaurants.length },
                  { label: "Reviews", value: totalReviews },
                  { label: "Cuisines", value: cuisines.length },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-line bg-surface/80 px-4 py-3 shadow-card backdrop-blur"
                  >
                    <dt className="text-label font-semibold uppercase tracking-[0.14em] text-muted">
                      {item.label}
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {featured && (
              <div
                className="rise relative isolate hidden lg:block"
                style={{ "--d": "200ms" } as CSSProperties}
              >
                <div
                  className="absolute -inset-3 -z-10 rotate-2 rounded-[2rem] bg-accent/10"
                  aria-hidden="true"
                />
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line shadow-lift">
                  <Image
                    src={featured.imageUrl}
                    alt={featured.imageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 440px, 0px"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="glass absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-label font-semibold text-ink">
                    <StarIcon className="h-3.5 w-3.5 text-spice" />
                    Top rated near Sector 32
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-display text-2xl font-semibold text-white">
                      {featured.name}
                    </p>
                    <p className="mt-1 text-small text-white/80">
                      {featured.cuisine} · {featured.area}, Noida
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rating px-3 py-1.5 text-small font-semibold text-rating-foreground">
                        <StarIcon className="h-3.5 w-3.5" />
                        {featured.averageRating !== null
                          ? formatRating(featured.averageRating)
                          : "New"}
                        <span className="sr-only">out of 5</span>
                      </span>
                      <Link
                        href={`/restaurant/${featured.id}`}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-small font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
                      >
                        See the menu
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="glass absolute -left-8 top-1/2 flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lift">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent"
                    aria-hidden="true"
                  >
                    <ClockIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
                      Delivery
                    </p>
                    <p className="text-small font-semibold text-ink">
                      {formatDelivery(featured.deliveryMinutes)} ·{" "}
                      {formatDistance(featured.distanceKm)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        id="discover"
        aria-labelledby="discover-heading"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-14"
      >
        <div className="rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              id="discover-heading"
              className="font-display text-h2 text-ink"
            >
              Places to try
            </h2>
            <p role="status" className="text-small text-muted">
              {resultsLabel}
            </p>
          </div>

          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by cuisine"
          >
            <FilterChip
              active={cuisine === "All"}
              onClick={() => setCuisine("All")}
            >
              All
            </FilterChip>
            {cuisines.map((option) => (
              <FilterChip
                key={option.name}
                active={cuisine === option.name}
                onClick={() => setCuisine(option.name)}
              >
                {option.name}
              </FilterChip>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={vegOnly}
                onClick={() => setVegOnly((value) => !value)}
                icon={<LeafIcon className="h-4 w-4" />}
              >
                Pure veg
              </FilterChip>
              <FilterChip
                active={savedOnly}
                onClick={() => setSavedOnly((value) => !value)}
                icon={<HeartIcon filled={savedOnly} className="h-4 w-4" />}
              >
                Saved
                {favoriteIds.length > 0 ? ` (${favoriteIds.length})` : ""}
              </FilterChip>
              <FilterChip
                active={nearMe}
                onClick={toggleNearMe}
                disabled={locating}
                busy={locating}
                icon={<LocateIcon className="h-4 w-4" />}
              >
                {locating ? "Locating…" : "Near me"}
              </FilterChip>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SelectControl
                label="Sort"
                ariaLabel="Sort restaurants"
                value={nearMe ? "distance" : sort}
                onChange={(value) => {
                  setNearMe(false);
                  setSort(value as RestaurantSort);
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectControl>

              <SelectControl
                label="Price"
                ariaLabel="Maximum price for two"
                value={priceKey}
                onChange={setPriceKey}
              >
                {PRICE_BUCKETS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectControl>

              <SelectControl
                label="Rating"
                ariaLabel="Minimum rating"
                value={ratingKey}
                onChange={setRatingKey}
              >
                {RATING_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </SelectControl>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-small font-semibold text-link underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {locationMessage && (
            <p role="alert" className="mt-3 text-small leading-relaxed text-accent">
              {locationMessage}
            </p>
          )}

          {nearMe && (
            <p className="mt-3 text-small text-muted">
              Nearest first, with straight-line distances from your location —
              not road distance.
            </p>
          )}
        </div>

        <div id="discover-results" className="mt-8 scroll-mt-24">
          {results.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((restaurant, index) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  isFavorite={favoriteIds.includes(restaurant.id)}
                  onToggleFavorite={() => toggle(restaurant.id)}
                  priority={index === 0}
                  nearbyDistanceKm={distances?.get(restaurant.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-16 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                {savedEmpty ? (
                  <HeartIcon className="h-6 w-6" />
                ) : (
                  <SearchIcon className="h-6 w-6" />
                )}
              </span>
              <h3 className="mt-5 font-display text-h2 text-ink">
                {savedEmpty ? "No saved places yet." : "Nothing matches that yet."}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-body leading-relaxed text-muted">
                {savedEmpty
                  ? "Tap the heart on any restaurant and it will wait for you here, on this device."
                  : query.trim()
                    ? `We couldn’t find a place for “${query.trim()}”. Try a shorter word, a different cuisine, or fewer filters.`
                    : "Try a different cuisine, a lower price, or clear the filters to see everything again."}
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className={`${primaryButton} mt-6`}
                >
                  {savedEmpty ? "Show all places" : "Clear all filters"}
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
