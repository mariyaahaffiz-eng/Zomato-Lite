import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MapPinIcon, UtensilsIcon } from "@/components/Icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-lg"
        >
          <span
            className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accent-foreground shadow-[0_6px_16px_-6px_rgb(203_32_45/0.7)]"
            aria-hidden="true"
          >
            <UtensilsIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">
            Zomato<span className="text-accent">.</span>Lite
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="flex items-center gap-1 sm:gap-2"
        >
          <Link
            href="/#discover"
            title="Everything on this site is in and around Sector 32, Noida"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-small font-semibold text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft"
          >
            <MapPinIcon className="h-4 w-4 text-accent" />
            <span aria-hidden="true">
              Sector 32<span className="hidden sm:inline">, Noida</span>
            </span>
            <span className="sr-only">Sector 32, Noida — see places nearby</span>
          </Link>
          <Link
            href="/"
            className="hidden min-h-11 items-center rounded-lg px-3 text-small font-medium text-ink transition-colors hover:bg-surface-muted sm:inline-flex"
          >
            Discover
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden min-h-11 items-center rounded-lg px-3 text-small font-medium text-muted transition-colors hover:bg-surface-muted hover:text-ink md:inline-flex"
          >
            How it works
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
