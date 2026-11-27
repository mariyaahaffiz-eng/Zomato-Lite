/**
 * Filter vocabularies shared by the server (API) and the client (toolbar).
 *
 * Kept separate from lib/restaurants.ts on purpose: that module talks to the
 * database, and the toolbar must never pull a database driver into the
 * browser bundle.
 */

export const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "rating", label: "Top rated" },
  { value: "distance", label: "Nearest first" },
  { value: "price", label: "Price: low to high" },
  { value: "delivery", label: "Fastest delivery" },
] as const;

export type RestaurantSort = (typeof SORT_OPTIONS)[number]["value"];

export function isRestaurantSort(value: string): value is RestaurantSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

export const PRICE_BUCKETS = [
  { value: "any", label: "Any price", max: null },
  { value: "300", label: "Up to ₹300 for two", max: 300 },
  { value: "600", label: "Up to ₹600 for two", max: 600 },
  { value: "900", label: "Up to ₹900 for two", max: 900 },
] as const;

export type PriceBucket = (typeof PRICE_BUCKETS)[number]["value"];

export const RATING_OPTIONS = [
  { value: "any", label: "Any rating", min: null },
  { value: "4", label: "4.0 and up", min: 4 },
  { value: "4.5", label: "4.5 and up", min: 4.5 },
] as const;

export type RatingOption = (typeof RATING_OPTIONS)[number]["value"];

export const SEARCH_SUGGESTIONS = ["Biryani", "Dosa", "Thali"] as const;
