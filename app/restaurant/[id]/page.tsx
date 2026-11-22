"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Stars } from "@/components/Stars";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type Restaurant = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default function RestaurantPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [data, setData] = useState<Restaurant | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);

      try {
        const response = await fetch(`/api/restaurants/${id}`);
        const body = await response.json().catch(() => null);

        if (cancelled) return;

        if (!response.ok) {
          setError(body?.error ?? "Could not load this restaurant.");
          return;
        }

        setData(body as Restaurant);
      } catch {
        if (!cancelled) {
          setError("Could not load this restaurant. Please try again.");
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
        <p className="font-serif text-2xl">Restaurant not found.</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{error}</p>
        <Link
          href="/restaurant/1"
          className="mt-8 text-sm font-medium text-accent underline decoration-line underline-offset-4"
        >
          Go to Ludhiana Burrito
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16">
        <p className="text-sm text-muted">Loading restaurant…</p>
      </main>
    );
  }

  const reviewCountLabel = data.totalReviews === 1 ? "review" : "reviews";

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 py-12 sm:py-16">
      <header>
        <h1 className="font-serif text-[2.15rem] leading-[1.1] tracking-[-0.02em]">
          {data.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {data.cuisine} · {data.area}
        </p>
      </header>

      <section className="mt-10 flex items-end justify-between border-y border-line py-8">
        <div className="flex items-baseline gap-2">
          <span className="text-[4.75rem] leading-[0.8] font-semibold tracking-[-0.055em]">
            {/* Printed exactly as the API sent it. No calculation here. */}
            {data.averageRating ?? "—"}
          </span>
          <span className="pb-1.5 text-sm text-muted">out of 5</span>
        </div>
        <p className="pb-1.5 text-sm text-muted">
          {data.totalReviews} {reviewCountLabel}
        </p>
      </section>

      {data.latestReview ? (
        <section className="mt-10">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Latest review
          </h2>
          <article className="mt-4 rounded-xl border border-line bg-accent-soft/70 p-5">
            <div className="flex items-center justify-between gap-3">
              <Stars rating={data.latestReview.rating} />
              <span className="text-xs text-muted">
                {formatDate(data.latestReview.createdAt)}
              </span>
            </div>
            <p className="mt-3 text-[1.05rem] leading-relaxed">
              {data.latestReview.comment}
            </p>
          </article>
        </section>
      ) : (
        <section className="mt-10 rounded-xl border border-dashed border-line px-6 py-12 text-center">
          <p className="font-serif text-xl">No reviews yet.</p>
          <p className="mt-2 text-sm text-muted">
            Be the first to say something useful.
          </p>
        </section>
      )}

      {data.reviews.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
            Earlier reviews
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {data.reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex items-center justify-between gap-3">
                  <Stars rating={review.rating} />
                  <span className="text-xs text-muted">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <p className="mt-2.5 leading-relaxed text-ink/90">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link
        href={`/review/${id}`}
        className="mt-10 inline-flex w-full items-center justify-center rounded-lg bg-accent px-5 py-3.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
      >
        Write a review
      </Link>
    </main>
  );
}
