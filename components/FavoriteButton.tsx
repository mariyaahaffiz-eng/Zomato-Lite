"use client";

import { HeartIcon } from "@/components/Icons";

type FavoriteButtonProps = {
  restaurantName: string;
  isFavorite: boolean;
  onToggle: () => void;
  className?: string;
};

/**
 * A 44×44 target that sits above the card's stretched link. It owns no state:
 * the list above it decides what "saved" means, so every card stays in sync.
 */
export function FavoriteButton({
  restaurantName,
  isFavorite,
  onToggle,
  className = "",
}: FavoriteButtonProps) {
  const label = isFavorite
    ? `Remove ${restaurantName} from saved places`
    : `Save ${restaurantName} to saved places`;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface/95 shadow-card backdrop-blur transition-colors hover:bg-surface-muted ${
        isFavorite ? "text-accent" : "text-ink"
      } ${className}`}
    >
      <HeartIcon filled={isFavorite} className="h-5 w-5" />
    </button>
  );
}
