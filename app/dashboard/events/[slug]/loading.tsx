import PageHeader from "@/components/dashboard/PageHeader";

export default function EventDetailsLoading() {
  return (
    <div className="space-y-6 pb-16 animate-pulse">
      {/* Page Header Skeleton */}
      <PageHeader
        title="Event Details"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Events", href: "/dashboard/events" },
          { label: "Loading..." },
        ]}
        action={
          <div className="flex items-center gap-2">
            <div className="h-8 w-28 rounded-xl bg-(--border-color)/40" />
            <div className="h-8 w-24 rounded-xl bg-(--border-color)/40" />
          </div>
        }
      />

      {/* Main Article Details Skeleton Card */}
      <div className="overflow-hidden rounded-2xl border border-(--border-color) bg-(--card-bg) shadow-xs">
        {/* Banner Skeleton (Matching EventHeader aspect ratio) */}
        <div className="relative aspect-[2.2/1] w-full bg-(--bg-subtle)">
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute bottom-6 left-6 space-y-3">
            <div className="h-5 w-24 rounded-full bg-(--border-color)/50" />
            <div className="h-8 w-72 rounded-lg bg-(--border-color)/60" />
          </div>
        </div>

        {/* Content Body Skeleton */}
        <div className="p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-16">
            {/* At a glance sidebar skeleton */}
            <div className="order-1 lg:order-2 space-y-4 rounded-2xl border border-(--border-color) p-6">
              <div className="h-5 w-32 rounded bg-(--border-color)/40" />
              <div className="space-y-3 pt-2">
                <div className="h-4 w-full rounded bg-(--border-color)/30" />
                <div className="h-4 w-4/5 rounded bg-(--border-color)/30" />
                <div className="h-4 w-3/4 rounded bg-(--border-color)/30" />
              </div>
            </div>

            {/* Description lines skeleton */}
            <div className="order-2 min-w-0 lg:order-1 space-y-4">
              <div className="h-6 w-48 rounded bg-(--border-color)/40" />
              <div className="space-y-2 pt-2">
                <div className="h-4 w-full rounded bg-(--border-color)/30" />
                <div className="h-4 w-full rounded bg-(--border-color)/30" />
                <div className="h-4 w-11/12 rounded bg-(--border-color)/30" />
                <div className="h-4 w-4/5 rounded bg-(--border-color)/30" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}