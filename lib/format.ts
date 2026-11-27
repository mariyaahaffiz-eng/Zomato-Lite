/**
 * Small display helpers. Formatting lives here so a price or a distance reads
 * the same on the cards, the detail page, and the API docs.
 */

export function formatPrice(rupees: number) {
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(rupees)}`;
}

export function formatRating(rating: number) {
  return rating.toFixed(1);
}

export function formatDistance(km: number) {
  return Number.isInteger(km) ? `${km} km` : `${km.toFixed(1)} km`;
}

export function formatDelivery(minutes: number) {
  return `${minutes} min`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * Pinned to Asia/Kolkata so the server and the browser always print the same
 * day. Without a time zone, an evening review can read as yesterday on the
 * server and today in the browser, which React reports as a hydration mismatch.
 */
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}
