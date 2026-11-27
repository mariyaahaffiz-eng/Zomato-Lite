export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="pb-16">
      <span className="sr-only">Loading restaurants…</span>

      <div className="border-b border-line bg-surface-muted/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <div className="h-3 w-48 animate-pulse rounded bg-surface-muted" />
            <div className="mt-6 h-12 w-full max-w-md animate-pulse rounded-xl bg-surface-muted" />
            <div className="mt-3 h-12 w-10/12 max-w-sm animate-pulse rounded-xl bg-surface-muted" />
            <div className="mt-6 h-4 w-full max-w-lg animate-pulse rounded bg-surface-muted" />
            <div className="mt-2 h-4 w-9/12 max-w-md animate-pulse rounded bg-surface-muted" />
            <div className="mt-8 h-14 w-full max-w-xl animate-pulse rounded-2xl bg-surface-muted" />
          </div>
          <div className="hidden aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted lg:block" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="h-40 animate-pulse rounded-2xl bg-surface-muted" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <div className="aspect-[4/3] animate-pulse bg-surface-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
                <div className="h-6 w-2/3 animate-pulse rounded bg-surface-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-surface-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
