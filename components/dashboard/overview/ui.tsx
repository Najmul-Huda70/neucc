import type { LucideIcon } from "lucide-react";
import Button from "@/components/ui/Button";

type Tone = "default" | "success" | "warning" | "danger";

const toneClasses: Record<Tone, string> = {
  default: "bg-(--active-tab-bg) text-(--active-tab-text)",
  success: "bg-(--success-bg) text-(--success-text)",
  warning: "bg-(--warning-bg) text-(--warning-text)",
  danger: "bg-red-50 text-(--text-important)",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-md border border-(--border-color) bg-(--card-bg) p-5">
      <div className="min-w-0">
        <p className="text-sm text-(--text-muted)">{label}</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-(--text-primary)">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-(--text-muted)">{hint}</p>}
      </div>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${toneClasses[tone]}`}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
    </div>
  );
}

export function SectionCard({
  title,
  href,
  hrefLabel = "View all",
  children,
}: {
  title: string;
  href?: string;
  hrefLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-(--border-color) bg-(--card-bg)">
      <header className="flex items-center justify-between gap-3 border-b border-(--border-color) px-5 py-3.5">
        <h2 className="text-base font-semibold text-(--text-primary)">
          {title}
        </h2>
        {href && (
          <Button href={href} variant="ghost" size="sm">
            {hrefLabel}
          </Button>
        )}
      </header>
      <div className="p-2">{children}</div>
    </section>
  );
}

export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <p className="px-3 py-8 text-center text-sm text-(--text-muted)">
      {message}
    </p>
  );
}

export function formatDate(date: Date | null | undefined) {
  if (!date) return "No date set";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function titleCase(v: string) {
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
}

export function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Staff open the dashboard event page; members open the public page. */
export function eventLink(
  e: { eventId: string; slug: string },
  staff: boolean,
) {
  return staff ? `/dashboard/events/${e.slug}` : `/events/${e.slug}`;
}