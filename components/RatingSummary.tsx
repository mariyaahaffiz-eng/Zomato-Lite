import { Stars } from "@/components/Stars";
import { formatRating, pluralize } from "@/lib/format";
import type { RatingBucket } from "@/lib/restaurants";

type RatingSummaryProps = {
  averageRating: number | null;
  totalReviews: number;
  breakdown: RatingBucket[];
};

/**
 * The average arrives already rounded from the backend. This component only
 * draws it, plus the five-bar distribution it was handed.
 */
export function RatingSummary({
  averageRating,
  totalReviews,
  breakdown,
}: RatingSummaryProps) {
  return (
    <section
      aria-labelledby="ratings-heading"
      className="rounded-2xl border border-line bg-surface p-6 shadow-card"
    >
      <h2
        id="ratings-heading"
        className="text-label font-semibold uppercase tracking-[0.12em] text-muted"
      >
        Ratings
      </h2>

      {averageRating === null || totalReviews === 0 ? (
        <p className="mt-3 text-small leading-relaxed text-muted">
          No ratings yet. Be the first to say how it went.
        </p>
      ) : (
        <>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-display text-5xl font-semibold leading-none text-ink">
              {formatRating(averageRating)}
            </span>
            <div className="pb-1">
              <Stars rating={Math.round(averageRating)} />
              <p className="mt-1 text-small text-muted">
                {pluralize(totalReviews, "review")}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-2.5">
            {breakdown.map((bucket) => {
              const percent =
                totalReviews === 0
                  ? 0
                  : Math.round((bucket.count / totalReviews) * 100);

              return (
                <li key={bucket.stars}>
                  <div className="flex items-baseline justify-between text-small">
                    <span className="text-muted">
                      {bucket.stars} {bucket.stars === 1 ? "star" : "stars"}
                    </span>
                    <span className="tabular-nums text-muted">
                      {bucket.count} · {percent}%
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-rating"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
