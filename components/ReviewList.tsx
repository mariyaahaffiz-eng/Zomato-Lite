"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CheckIcon, ThumbUpIcon } from "@/components/Icons";
import { Stars } from "@/components/Stars";
import { pluralize } from "@/lib/format";
import type { RestaurantReview } from "@/lib/restaurants";

const VOTES_KEY = "zomato-lite:helpful-votes";

const SORT_OPTIONS = [
  { value: "recent", label: "Newest first" },
  { value: "helpful", label: "Most helpful" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
] as const;

type ReviewSort = (typeof SORT_OPTIONS)[number]["value"];

/**
 * Which reviews this browser has already voted on. The counts themselves are
 * global (they live in Postgres); this list only stops the same person from
 * clicking the same button twice on this device.
 */
function readVotes(): number[] {
  try {
    const raw = window.localStorage.getItem(VOTES_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (value): value is number =>
        typeof value === "number" && Number.isInteger(value) && value > 0,
    );
  } catch {
    return [];
  }
}

type ReviewListProps = {
  restaurantId: number;
  restaurantName: string;
  reviews: RestaurantReview[];
};

export function ReviewList({
  restaurantId,
  restaurantName,
  reviews,
}: ReviewListProps) {
  const [sort, setSort] = useState<ReviewSort>("recent");
  const [votes, setVotes] = useState<number[]>([]);
  const [counts, setCounts] = useState<Record<number, number>>(() =>
    Object.fromEntries(reviews.map((review) => [review.id, review.helpfulCount])),
  );
  const [pending, setPending] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setVotes(readVotes());
  }, []);

  const sorted = useMemo(() => {
    const byNewest = (a: RestaurantReview, b: RestaurantReview) =>
      b.createdAt.localeCompare(a.createdAt) || b.id - a.id;

    const copy = [...reviews];

    switch (sort) {
      case "helpful":
        return copy.sort(
          (a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0) || byNewest(a, b),
        );
      case "highest":
        return copy.sort((a, b) => b.rating - a.rating || byNewest(a, b));
      case "lowest":
        return copy.sort((a, b) => a.rating - b.rating || byNewest(a, b));
      default:
        return copy.sort(byNewest);
    }
  }, [reviews, sort, counts]);

  async function markHelpful(review: RestaurantReview) {
    if (votes.includes(review.id) || pending !== null) return;

    setPending(review.id);
    setError(null);

    // Show the vote immediately, then let the server's number win.
    setCounts((current) => ({
      ...current,
      [review.id]: (current[review.id] ?? review.helpfulCount) + 1,
    }));

    try {
      const response = await fetch(`/api/reviews/${review.id}/helpful`, {
        method: "POST",
      });
      const body = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(body?.error ?? "Could not save your vote.");
      }

      setCounts((current) => ({
        ...current,
        [review.id]: body.helpfulCount,
      }));

      const next = [...votes, review.id];
      setVotes(next);

      try {
        window.localStorage.setItem(VOTES_KEY, JSON.stringify(next));
      } catch {
        // Storage can be off; the vote still counted on the server.
      }
    } catch (caught) {
      // Put the original number back rather than leave a vote that never saved.
      setCounts((current) => ({
        ...current,
        [review.id]: review.helpfulCount,
      }));
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not save your vote. Please try again.",
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 id="reviews-heading" className="font-display text-h2 text-ink">
            Reviews
          </h2>
          <p className="mt-1 text-small text-muted">
            {reviews.length === 0
              ? `Nothing written about ${restaurantName} yet.`
              : `${pluralize(reviews.length, "review")} from people who ate here.`}
          </p>
        </div>

        {reviews.length > 1 && (
          <div className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-small">
            <label htmlFor="review-sort" className="font-medium text-muted">
              Sort
            </label>
            <select
              id="review-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as ReviewSort)}
              className="min-h-9 cursor-pointer rounded-md bg-transparent py-1 pr-1 font-semibold text-ink"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-3 text-small text-accent"
        >
          {error}
        </p>
      )}

      {reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <p className="font-display text-h2 text-ink">No reviews yet.</p>
          <p className="mx-auto mt-2 max-w-md text-body leading-relaxed text-muted">
            Be the first to say something useful — the next person deciding
            where to eat will thank you.
          </p>
          <Link
            href={`/review/${restaurantId}`}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Write the first review
          </Link>
        </div>
      ) : (
        <ul className="mt-2">
          {sorted.map((review) => {
            const hasVoted = votes.includes(review.id);
            const count = counts[review.id] ?? review.helpfulCount;

            return (
              <li
                key={review.id}
                className="border-b border-line py-6 last:border-b-0"
              >
                <article>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Stars rating={review.rating} />
                      <span className="text-small font-medium text-ink">
                        {review.rating}.0
                        <span className="sr-only"> out of 5</span>
                      </span>
                    </div>
                    <time
                      dateTime={review.createdAt}
                      className="text-small text-muted"
                    >
                      {review.createdAtLabel}
                    </time>
                  </div>

                  <p className="mt-3 text-body leading-relaxed text-ink/90">
                    {review.comment}
                  </p>

                  <div className="mt-4">
                    {hasVoted ? (
                      <p className="inline-flex items-center gap-1.5 text-small font-medium text-rating-text">
                        <CheckIcon className="h-4 w-4" />
                        Helpful ({count})
                        <span className="sr-only">
                          {" "}people found this helpful. You marked it helpful.
                        </span>
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markHelpful(review)}
                        disabled={pending === review.id}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-small font-medium text-muted transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-wait disabled:opacity-60"
                      >
                        <ThumbUpIcon className="h-4 w-4" />
                        Helpful ({count})
                        <span className="sr-only">
                          {" "}people found this helpful.
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
