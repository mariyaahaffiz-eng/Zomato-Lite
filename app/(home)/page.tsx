import type { Metadata } from "next";
import Link from "next/link";
import { Discover } from "@/components/Discover";
import { ArrowRightIcon, MapPinIcon } from "@/components/Icons";
import { listCuisines, listRestaurants } from "@/lib/restaurants";

export const dynamic = "force-dynamic";

const OG_IMAGE =
  "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200";

export const metadata: Metadata = {
  title: "Discover restaurants in Sector 32, Noida",
  description:
    "Search hand-picked restaurants around Sector 32, Noida by dish, cuisine, or area. Compare real review ratings, prices, delivery times, and opening hours before you go.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    title: "Find a place worth going back to | Zomato Lite",
    description:
      "Eight hand-picked places in and around Sector 32, Noida. Search by dish, filter by what matters, and read reviews from people who actually ate there.",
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
      "Eight hand-picked places in and around Sector 32, Noida. Search by dish, filter by what matters, and read reviews from people who actually ate there.",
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

  // The sectors we actually have restaurants in, read from the data so this
  // line can never drift out of date. Sorted by sector number, not alphabetically.
  const sectors = Array.from(new Set(restaurants.map((r) => r.area))).sort(
    (a, b) => a.localeCompare(b, "en", { numeric: true }),
  );

  return (
    <main>
      <Discover restaurants={restaurants} cuisines={cuisines} />

      {sectors.length > 0 && (
        <section
          aria-labelledby="coverage-heading"
          className="border-t border-line bg-surface"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center">
            <h2
              id="coverage-heading"
              className="flex shrink-0 items-center gap-2 text-small font-semibold text-ink"
            >
              <span
                className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent"
                aria-hidden="true"
              >
                <MapPinIcon className="h-5 w-5" />
              </span>
              Serving Sector 32, Noida and nearby
            </h2>
            <ul className="flex flex-wrap gap-2">
              {sectors.map((sector) => (
                <li
                  key={sector}
                  className="rounded-full border border-line bg-canvas px-3.5 py-1.5 text-small font-medium text-muted"
                >
                  {sector}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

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
                className="group rounded-3xl border border-line bg-surface p-7 shadow-card transition duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-lift"
              >
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft font-display text-xl font-semibold text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground"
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

      <section className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-3xl bg-accent px-6 py-12 text-accent-foreground shadow-lift sm:px-12">
          <div
            className="absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full bg-white/10"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 right-1/3 -z-10 h-56 w-56 rounded-full bg-spice/25"
            aria-hidden="true"
          />
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-h1 text-white">
                Not sure where to start?
              </h2>
              <p className="mt-3 max-w-lg text-body leading-relaxed text-white/85">
                Start with the highest-rated place near Sector 32, or let the
                filters narrow it down to your budget and your appetite.
              </p>
            </div>
            <Link
              href="#discover"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 text-small font-semibold text-[#a8192a] transition hover:-translate-y-0.5 hover:bg-white/90"
            >
              Browse all places
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
