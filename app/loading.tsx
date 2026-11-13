import {
  Spinner,
} from "@/components/ui";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full items-center justify-center bg-(--bg-app) px-4 py-12">
      <div className="relative flex flex-col items-center justify-center rounded-2xl border border-(--border-color) bg-(--card-bg) p-8 text-center shadow-md backdrop-blur-md sm:p-10">
        {/* Glow Accent Effect */}
        <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-(--btn-primary-bg)/10 blur-xl" />
        <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-(--btn-primary-bg)/10 blur-xl" />

        {/* Animated Spinner Icon */}
        <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-(--border-color) bg-(--bg-app) shadow-inner">
          <Spinner size="lg" variant="primary" />
        </div>

        {/* Text Details */}
        <h3 className="text-sm font-bold tracking-tight text-(--text-primary)">
          Loading...
        </h3>
        <p className="mt-1 text-xs text-(--text-muted)">
          Please wait while we fetch the contents.
        </p>
      </div>
    </div>
  );
}