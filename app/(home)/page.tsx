import type { Metadata } from "next";
import Link from "next/link";
import { Discover } from "@/components/Discover";
import { ArrowRightIcon } from "@/components/Icons";
import { listCuisines, listRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

const OG_IMAGE =
  "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200";

export const metadata: Metadata = {
  title: "Discover restaurants in Ludhiana",
  description:
    "Search hand-picked Ludhiana restaurants by dish, cuisine, or area. Compare real review ratings, prices, delivery times, and opening hours before you go.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    title: "Find a place worth going back to | Zomato Lite",
    description:
      "Eight hand-picked places around Ludhiana. Search by dish, filter by what matters, and read reviews from people who actually ate there.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 800,
        alt: "A spread of Indian curries, tandoori chicken, and fresh naan.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Find a place worth going back to | Zomato Lite",
    description:
      "Eight hand-picked places around Ludhiana. Search by dish, filter by what matters, and read reviews from people who actually ate there.",
    images: [OG_IMAGE],
  },
};

const steps = [
  {
    title: "Search the way you order",
    body: "Type a dish, a cuisine, or a neighbourhood. Search looks inside every menu, so “biryani” finds the biryani — not just the restaurant with it in the name.",
  },
  {
    title: "Ratings without the maths",
    body: "Every score is recalculated from the review table on each request. Nothing is stored, and nothing is rounded up. A 4.2 is a 4.2.",
  },
  {
    title: "Decide before you dial",
    body: "Price for two, delivery estimate, distance, opening hours, and a direct map link sit on the restaurant page. No second tab required.",
  },
];

export default async function HomePage() {
  const [restaurants, cuisines] = await Promise.all([
    listRestaurants(),
    listCuisines(),
  ]);

  return (
    <main>
      <Discover restaurants={restaurants} cuisines={cuisines} />

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-24 border-t border-line bg-surface-muted/40"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-label font-semibold uppercase tracking-[0.18em] text-accent">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-3 max-w-2xl font-display text-h2 text-ink sm:text-h1"
          >
            The useful details, before you commit.
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.title}
                className="rounded-2xl border border-line bg-surface p-6 shadow-card"
              >
                <span
                  className="font-display text-3xl font-semibold text-accent"
                  aria-hidden="true"
                >
                  0{index + 1}
                </span>
                <h3 className="mt-4 text-h3 font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-small leading-relaxed text-muted">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-h2 text-ink">
              Not sure where to start?
            </h2>
            <p className="mt-2 max-w-lg text-small leading-relaxed text-muted">
              Start with the highest-rated place this week, or let the filters
              narrow it down to your budget and your appetite.
            </p>
          </div>
          <Link
            href="#discover"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Browse all places
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
