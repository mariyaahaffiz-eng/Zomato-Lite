import Link from "next/link";
import { UtensilsIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col justify-center px-4 py-20 sm:px-6">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
        <UtensilsIcon className="h-6 w-6" />
      </span>
      <p className="mt-6 text-label font-semibold uppercase tracking-[0.18em] text-accent">
        404
      </p>
      <h1 className="mt-2 font-display text-h1 text-ink">
        This table isn’t set.
      </h1>
      <p className="mt-3 text-body leading-relaxed text-muted">
        The page you were looking for has moved, closed, or never existed. The
        restaurants are still right where you left them.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 w-fit items-center justify-center rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
      >
        Back to discovery
      </Link>
    </main>
  );
}
