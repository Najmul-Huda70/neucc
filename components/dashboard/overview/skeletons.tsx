const bar = "animate-pulse rounded-md bg-(--bg-subtle)";

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy="true"
      aria-label="Loading stats"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-start justify-between rounded-2xl border border-(--border-color) bg-(--card-bg) p-5"
        >
          <div className="space-y-3">
            <div className={`${bar} h-3.5 w-24`} />
            <div className={`${bar} h-8 w-16`} />
            <div className={`${bar} h-3 w-28`} />
          </div>
          <div className={`${bar} h-10 w-10 rounded-xl`} />
        </div>
      ))}
    </div>
  );
}

export function ListCardSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      className="rounded-2xl border border-(--border-color) bg-(--card-bg)"
      aria-busy="true"
      aria-label="Loading list"
    >
      <div className="flex items-center justify-between border-b border-(--border-color) px-5 py-3.5">
        <div className={`${bar} h-5 w-32`} />
        <div className={`${bar} h-6 w-16`} />
      </div>
      <div className="space-y-1 p-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-3 py-3">
            <div className="flex-1 space-y-2">
              <div className={`${bar} h-4 w-3/4`} />
              <div className={`${bar} h-3 w-1/3`} />
            </div>
            <div className={`${bar} h-5 w-16 rounded-full`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileCardSkeleton() {
  return (
    <div
      className="flex items-center gap-4 rounded-2xl border border-(--border-color) bg-(--card-bg) p-5"
      aria-busy="true"
      aria-label="Loading profile"
    >
      <div className={`${bar} h-16 w-16 shrink-0 rounded-full`} />
      <div className="flex-1 space-y-2.5">
        <div className={`${bar} h-5 w-40`} />
        <div className={`${bar} h-3.5 w-56`} />
        <div className={`${bar} h-3.5 w-32`} />
      </div>
    </div>
  );
}

export function BlockSkeleton({ className = "h-64" }: { className?: string }) {
  return (
    <div
      className={`${bar} ${className} rounded-2xl border border-(--border-color)`}
      aria-busy="true"
    />
  );
}

export function ChipsSkeleton() {
  return (
    <div className="flex gap-2" aria-busy="true">
      <div className={`${bar} h-7 w-48 rounded-full`} />
      <div className={`${bar} h-7 w-36 rounded-full`} />
    </div>
  );
}