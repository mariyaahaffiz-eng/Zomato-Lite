import Link from "next/link";
import { MapPinIcon } from "@/components/Icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface-muted/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-ink">
            Zomato<span className="text-accent">.</span>Lite
          </p>
          <p className="mt-3 max-w-sm text-small leading-relaxed text-muted">
            A small restaurant discovery project for Sector 32, Noida. Search by
            dish, compare real ratings, and leave the next person a useful
            review.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-small font-semibold text-ink">
            <MapPinIcon className="h-4 w-4 text-accent" />
            Sector 32, Noida, Uttar Pradesh
          </p>
        </div>

        <div>
          <h2 className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
            Explore
          </h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center text-small text-ink transition-colors hover:text-link"
              >
                Discover restaurants
              </Link>
            </li>
            <li>
              <Link
                href="/#how-it-works"
                className="inline-flex min-h-11 items-center text-small text-ink transition-colors hover:text-link"
              >
                How it works
              </Link>
            </li>
            <li>
              <a
                href="https://github.com/mariyaahaffiz-eng/Zomato-Lite"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-small text-ink transition-colors hover:text-link"
              >
                Source on GitHub
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-label font-semibold uppercase tracking-[0.12em] text-muted">
            The small print
          </h2>
          <p className="mt-3 text-small leading-relaxed text-muted">
            Ratings are calculated from reviews every time the page loads. We
            never store an average.
          </p>
          <p className="mt-3 text-small leading-relaxed text-muted">
            A learning project, not affiliated with Zomato.
          </p>
          <p className="mt-3 text-small leading-relaxed text-muted">
            Photography from Pexels.
          </p>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-label text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Zomato Lite. Made for hungry people.</p>
          <p>Next.js · Neon Postgres · Vercel</p>
        </div>
      </div>
    </footer>
  );
}
