type EventSkeletonProps = {
  count?: number;
  isDashboard?: boolean; 
};

export default function EventSkeleton({ count = 6, isDashboard = false }: EventSkeletonProps) {
  return (
    <div className="space-y-12 animate-pulse">
      <section className="space-y-4">
        {/* Category Header Skeleton */}
        <div className="h-4 w-32 rounded-md bg-(--border-color)/40" />

        {/* Cards Grid Skeleton */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col justify-between overflow-hidden rounded-sm border border-(--border-color) bg-(--card-bg) shadow-2xs"
            >
              <div>
                {/* Banner Placeholder (2:1 Ratio matching real banners) */}
                <div className="relative aspect-[2/1] w-full bg-(--bg-subtle) rounded-t-sm">
                  {/* Status Badge (PUBLISHED / DRAFT) Skeleton - শুধু ড্যাশবোর্ডে রেন্ডার হবে */}
                  {isDashboard && (
                    <div className="absolute top-3 right-3 h-5 w-18 rounded-full bg-(--border-color)/50" />
                  )}
                </div>

                {/* Content Body Placeholder */}
                <div className="p-5">
                  {/* Category Type & Upcoming/Past Badge Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="h-3 w-16 rounded bg-(--border-color)/40" />
                    <div className="h-4 w-12 rounded-full bg-(--border-color)/40" />
                  </div>

                  {/* Title & Short Description Placeholder */}
                  <div className="mt-2 space-y-2">
                    <div className="h-5 w-3/4 rounded-md bg-(--border-color)/50" />
                    <div className="space-y-1.5 pt-1">
                      <div className="h-3.5 w-full rounded bg-(--border-color)/30" />
                      <div className="h-3.5 w-11/12 rounded bg-(--border-color)/30" />
                    </div>
                  </div>

                  {/* Date & Venue Section Placeholder */}
                  <div className="mt-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-(--border-color)/40 shrink-0" />
                      <div className="h-3 w-28 rounded bg-(--border-color)/30" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-(--border-color)/40 shrink-0" />
                      <div className="h-3 w-48 rounded bg-(--border-color)/30" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Metadata & Share Button Divider Footer */}
              <div className="mx-5 mb-5 flex items-center justify-between border-t border-(--border-color) pt-4">
                {/* Committee Info Placeholder */}
                <div className="h-3.5 w-36 rounded bg-(--border-color)/40" />

                {/* Share Icon Button Placeholder */}
                <div className="h-3.5 w-12 rounded bg-(--border-color)/40" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}