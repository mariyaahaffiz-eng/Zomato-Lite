"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            aria-pressed={star === value}
            className="rounded-md p-1 transition-transform hover:scale-105"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              strokeWidth="1.3"
              className={`h-9 w-9 ${
                filled
                  ? "fill-accent stroke-accent"
                  : "fill-none stroke-line hover:stroke-muted"
              }`}
            >
              <path d="M12 2.6l2.9 5.9 6.5 1-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.5l6.5-1L12 2.6z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}

export default function ReviewPage() {
  const params = useParams<{ restaurantId: string }>();
  const router = useRouter();
  const restaurantId = params.restaurantId;

  const [restaurantName, setRestaurantName] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadRestaurant() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`);
        const body = await response.json().catch(() => null);

        if (cancelled) return;

        if (!response.ok) {
          setLoadError(body?.error ?? "Could not load this restaurant.");
          return;
        }

        setRestaurantName(body.name);
      } catch {
        if (!cancelled) {
          setLoadError("Could not load this restaurant. Please try again.");
        }
      }
    }

    loadRestaurant();

    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        // Show exactly what the backend said. Do not invent a message.
        setSubmitError(body?.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setSubmitError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
        <p className="font-serif text-2xl">Restaurant not found.</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{loadError}</p>
        <Link
          href="/restaurant/1"
          className="mt-8 text-sm font-medium text-accent underline decoration-line underline-offset-4"
        >
          Go to Ludhiana Burrito
        </Link>
      </main>
    );
  }

  const canSubmit = rating > 0 && comment.trim().length > 0 && !submitting;

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <Link
        href={`/restaurant/${restaurantId}`}
        className="text-sm text-muted transition-colors hover:text-ink"
      >
        ← Back to restaurant
      </Link>

      <header className="mt-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
          Write a review
        </p>
        <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] tracking-[-0.02em]">
          {restaurantName ?? "Loading…"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-10">
        <fieldset>
          <legend className="text-sm font-medium">Your rating</legend>
          <div className="mt-3">
            <StarPicker value={rating} onChange={setRating} />
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor="comment" className="text-sm font-medium">
            Your review
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={4}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What should someone else know before they order?"
            className="mt-3 w-full resize-none rounded-lg border border-line bg-white/60 px-4 py-3 text-[0.95rem] leading-relaxed text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
          />
        </div>

        {submitError && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-accent/30 bg-accent-soft/60 px-4 py-3 text-sm text-accent"
          >
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-accent px-5 py-3.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
        >
          {submitting ? "Saving…" : "Submit review"}
        </button>
      </form>
    </main>
  );
}
