// components/notice/NoticeSkeleton.tsx
export default function NoticeSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 w-48 bg-(--border-color) rounded-md"></div>
      <div className="border border-(--border-color) rounded-2xl overflow-hidden bg-(--card-bg) p-4 space-y-3">
        <div className="h-8 bg-(--bg-app) rounded-lg w-full"></div>
        <div className="h-12 bg-(--bg-app) rounded-lg w-full"></div>
        <div className="h-12 bg-(--bg-app) rounded-lg w-full"></div>
      </div>
    </div>
  );
}