import PageHeader from "@/components/dashboard/PageHeader";

export default function GallerySkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Page Header Skeleton */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Gallery</span>
            <span className="h-5 w-8 rounded-full bg-(--stat-card-bg) border border-(--border-color) animate-pulse" />
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Gallery" },
        ]}
        action={
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="h-9 w-64 lg:w-72 rounded-md bg-(--stat-card-bg) border border-(--border-color)" />
            <div className="h-9 w-28 rounded-md bg-(--stat-card-bg)" />
          </div>
        }
      >
        {/* Category Tabs Skeleton */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 w-16 rounded-md bg-(--stat-card-bg)" />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 w-14 rounded-md bg-(--stat-card-bg)" />
            ))}
          </div>
        </div>
      </PageHeader>

      {/* Grid Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="flex flex-col rounded-2xl border border-(--border-color) bg-(--card-bg) overflow-hidden shadow-xs"
          >
            <div className="aspect-[4/3] w-full bg-(--stat-card-bg)/60" />
            <div className="p-4 space-y-2">
              <div className="h-4 w-3/4 rounded-md bg-(--stat-card-bg)" />
              <div className="h-3 w-1/2 rounded-md bg-(--stat-card-bg)/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
