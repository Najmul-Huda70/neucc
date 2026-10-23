type EventSkeletonProps = {
  count?: number;
};

export default function EventSkeleton({ count = 3 }: EventSkeletonProps) {
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        {/* Category Header Skeleton */}
        <div className="h-4 w-28 rounded bg-(--border-color)/40 animate-pulse" />

        {/* Cards Grid Skeleton */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-(--border-color) bg-(--card-bg) shadow-xs animate-pulse"
            >
              {/* Banner Placeholder */}
              <div className="h-48 w-full bg-(--border-color)/30" />

              {/* Body Content Placeholder */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="h-3 w-16 rounded bg-(--border-color)/40" />
                  <div className="h-5 w-3/4 rounded bg-(--border-color)/50" />
                  <div className="space-y-1.5 pt-1">
                    <div className="h-3.5 w-full rounded bg-(--border-color)/30" />
                    <div className="h-3.5 w-4/5 rounded bg-(--border-color)/30" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}