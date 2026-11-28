"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const MAX_COMMENT = 600;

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
            className="grid h-11 w-11 place-items-center rounded-lg transition-colors hover:bg-surface-muted"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              strokeWidth="1.3"
              className={`h-8 w-8 ${
                filled
                  ? "fill-accent stroke-accent"
                  : "fill-none stroke-muted"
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

type ReviewFormProps = {
  restaurantId: number;
  restaurantName: string;
};

export function ReviewForm({ restaurantId, restaurantName }: ReviewFormProps) {
  const router = useRouter();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = rating > 0 && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        // Show exactly what the backend said. Do not invent a message.
        setSubmitError(body?.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      // Land on the review list so the new review is where the eye goes, and
      // refresh so the cached page does not show yesterday's ratings.
      router.push(`/restaurant/${restaurantId}#reviews`);
      router.refresh();
    } catch {
      setSubmitError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-3xl border border-line bg-surface p-6 shadow-lift sm:p-8"
    >
      <fieldset>
        <legend className="text-h3 font-semibold text-ink">Your rating</legend>
        <p className="mt-1 text-small text-muted">
          {rating === 0
            ? "Pick the number of stars that matches your meal."
            : `${rating} out of 5 — ${
                rating >= 4
                  ? "glad you enjoyed it."
                  : rating === 3
                    ? "fair enough."
                    : "thanks for the honesty."
              }`}
        </p>
        <div className="mt-3">
          <StarPicker value={rating} onChange={setRating} />
        </div>
      </fieldset>

      <div className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="comment" className="text-h3 font-semibold text-ink">
            Your review
          </label>
          <span className="text-small tabular-nums text-muted">
            {comment.length}/{MAX_COMMENT}
          </span>
        </div>
        <p id="comment-hint" className="mt-1 text-small text-muted">
          What should someone know before they order? The dish to get, the wait,
          the seats — the useful bits.
        </p>
        <textarea
          id="comment"
          name="comment"
          rows={5}
          maxLength={MAX_COMMENT}
          required
          aria-describedby="comment-hint"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="mt-3 w-full resize-y rounded-xl border border-line bg-canvas px-4 py-3 text-body leading-relaxed text-ink placeholder:text-muted/70"
        />
      </div>

      {submitError && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-accent/30 bg-accent-soft/60 px-4 py-3 text-small text-accent"
        >
          {submitError}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-7 text-small font-semibold text-accent-foreground shadow-[0_10px_20px_-10px_rgb(203_32_45/0.8)] transition hover:-translate-y-0.5 hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {submitting ? "Saving…" : "Submit review"}
        </button>

        <p aria-live="polite" className="text-small text-muted">
          {submitting
            ? "Saving your review."
            : canSubmit
              ? ""
              : `Add a rating and a few words about ${restaurantName}.`}
        </p>
      </div>
    </form>
  );
}
