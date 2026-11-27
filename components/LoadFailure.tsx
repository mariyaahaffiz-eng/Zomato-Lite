import Link from "next/link";
import { AlertIcon } from "@/components/Icons";

/**
 * Shared shell for the route-level error boundaries. Each route supplies its
 * own sentence about what failed, so a database hiccup on a detail page does
 * not tell the visitor their restaurant list is broken.
 */
export function LoadFailure({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col justify-center px-4 py-20 sm:px-6">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent">
        <AlertIcon className="h-6 w-6" />
      </span>
      <h1 className="mt-6 font-display text-h1 text-ink">{title}</h1>
      <p className="mt-3 text-body leading-relaxed text-muted">{message}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 text-small font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-small font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          All restaurants
        </Link>
      </div>
    </main>
  );
}
