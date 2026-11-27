export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
      <span className="sr-only">Loading restaurant…</span>

      <div className="h-4 w-40 animate-pulse rounded bg-surface-muted" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-surface-muted" />

        <div>
          <div className="h-3 w-48 animate-pulse rounded bg-surface-muted" />
          <div className="mt-4 h-12 w-3/4 animate-pulse rounded-xl bg-surface-muted" />
          <div className="mt-3 h-4 w-40 animate-pulse rounded bg-surface-muted" />
          <div className="mt-6 h-7 w-28 animate-pulse rounded-full bg-surface-muted" />
          <div className="mt-6 h-4 w-full max-w-lg animate-pulse rounded bg-surface-muted" />
          <div className="mt-2 h-4 w-9/12 max-w-md animate-pulse rounded bg-surface-muted" />
          <div className="mt-8 flex gap-3">
            <div className="h-11 w-40 animate-pulse rounded-xl bg-surface-muted" />
            <div className="h-11 w-28 animate-pulse rounded-xl bg-surface-muted" />
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <div className="h-8 w-32 animate-pulse rounded bg-surface-muted" />
          <div className="mt-6 space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl bg-surface-muted"
              />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-56 animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
