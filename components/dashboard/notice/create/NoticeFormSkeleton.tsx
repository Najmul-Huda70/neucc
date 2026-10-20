export default function NoticeFormSkeleton() {
  return (
    <div className="max-w-4xl mx-auto bg-(--card-bg) border border-(--border-color) rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm animate-pulse">
      {/* Title Skeleton */}
      <div className="h-4 w-40 bg-(--border-color) rounded-md"></div>

      {/* Inputs Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="h-3 w-24 bg-(--border-color) rounded-md"></div>
          <div className="h-10 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
        </div>
        <div className="space-y-2">
          <div className="h-3 w-24 bg-(--border-color) rounded-md"></div>
          <div className="h-10 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
        </div>
      </div>

      {/* Textarea Skeleton */}
      <div className="space-y-2">
        <div className="h-3 w-32 bg-(--border-color) rounded-md"></div>
        <div className="h-52 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
      </div>

      {/* Signatory Section Skeleton */}
      <div className="border-t border-(--border-color) pt-4 space-y-4">
        <div className="space-y-2">
          <div className="h-3 w-48 bg-(--border-color) rounded-md"></div>
          <div className="h-10 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="h-3 w-20 bg-(--border-color) rounded-md"></div>
            <div className="h-10 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-28 bg-(--border-color) rounded-md"></div>
            <div className="h-10 w-full bg-(--border-color) opacity-50 rounded-xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
}