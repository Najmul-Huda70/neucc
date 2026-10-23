import PageHeader from "@/components/dashboard/PageHeader";

export default function EditEventLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Page Header Skeleton */}
      <PageHeader
        title="Edit Event"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Events", href: "/dashboard/events" },
          { label: "...", href: "#" },
          { label: "Edit" },
        ]}
      />

      {/* Form Container Skeleton */}
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Section 1: Basic Details Card Skeleton */}
        <div className="rounded-2xl border border-(--border-color) bg-(--card-bg) p-6 sm:p-8 space-y-6">
          <div className="h-5 w-36 rounded-md bg-(--border-color)/40" />

          {/* Form Fields Placeholders */}
          <div className="space-y-4">
            {/* Title */}
            <div className="space-y-2">
              <div className="h-3.5 w-24 rounded bg-(--border-color)/40" />
              <div className="h-11 w-full rounded-sm bg-(--border-color)/30" />
            </div>

            {/* Short Description */}
            <div className="space-y-2">
              <div className="h-3.5 w-36 rounded bg-(--border-color)/40" />
              <div className="h-20 w-full rounded-xl bg-(--border-color)/30" />
            </div>

            {/* Event Type & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-3.5 w-24 rounded bg-(--border-color)/40" />
                <div className="h-11 w-full rounded-xl bg-(--border-color)/30" />
              </div>
              <div className="space-y-2">
                <div className="h-3.5 w-24 rounded bg-(--border-color)/40" />
                <div className="h-11 w-full rounded-xl bg-(--border-color)/30" />
              </div>
            </div>

            {/* Start Date & End Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="h-3.5 w-32 rounded bg-(--border-color)/40" />
                <div className="h-11 w-full rounded-xl bg-(--border-color)/30" />
              </div>
              <div className="space-y-2">
                <div className="h-3.5 w-32 rounded bg-(--border-color)/40" />
                <div className="h-11 w-full rounded-xl bg-(--border-color)/30" />
              </div>
            </div>

            {/* Committee */}
            <div className="space-y-2">
              <div className="h-3.5 w-36 rounded bg-(--border-color)/40" />
              <div className="h-11 w-full rounded-xl bg-(--border-color)/30" />
            </div>
          </div>
        </div>

        {/* Section 2: Event Banners Card Skeleton */}
        <div className="rounded-2xl border border-(--border-color) bg-(--card-bg) p-6 sm:p-8 space-y-4">
          <div className="h-5 w-32 rounded-md bg-(--border-color)/40" />
          <div className="h-3.5 w-64 rounded bg-(--border-color)/30" />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="h-36 w-full rounded-xl bg-(--border-color)/30" />
            <div className="h-36 w-full rounded-xl bg-(--border-color)/30" />
          </div>
        </div>

        {/* Action Buttons Footer Skeleton */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <div className="h-10 w-20 rounded-xl bg-(--border-color)/30" />
          <div className="h-10 w-32 rounded-xl bg-(--border-color)/40" />
        </div>
      </div>
    </div>
  );
}