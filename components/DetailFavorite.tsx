"use client";

import { HeartIcon } from "@/components/Icons";
import { useFavorites } from "@/components/useFavorites";

/**
 * The detail-page save control. Same localStorage list as the cards, so a place
 * saved here shows up as saved on the home page without a round trip.
 */
export function DetailFavorite({
  id,
  name,
}: {
  id: number;
  name: string;
}) {
  const { ids, toggle } = useFavorites();
  const isFavorite = ids.includes(id);

  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={isFavorite}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-5 text-small font-semibold transition-colors ${
        isFavorite
          ? "border-accent bg-accent-soft text-accent"
          : "border-line bg-surface text-ink hover:bg-surface-muted"
      }`}
    >
      <HeartIcon filled={isFavorite} className="h-4 w-4" />
      {isFavorite ? "Saved" : "Save"}
      <span className="sr-only">
        {isFavorite
          ? `: ${name} is in your saved places. Activate to remove it.`
          : ` ${name} to saved places.`}
      </span>
    </button>
  );
}
