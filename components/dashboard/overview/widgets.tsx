import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  FileText,
  CalendarIcon,
} from "lucide-react";
import {
  getAccountInfo,
  getAdminChecks,
  getCalendarData,
  getMessagesChecklist,
  getRecentGallery,
  getSponsorSnapshot,
} from "@/lib/services/overview";
import Button from "@/components/ui/Button";
import {
  Badge,
  EmptyState,
  SectionCard,
  formatDate,
  plural,
  titleCase,
} from "./ui";
import CalendarDayCell from "./CalendarDayCell";

const pad = (n: number) => String(n).padStart(2, "0");

function dhakaParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const parts = formatter.formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === "year")?.value),
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}
/* ───────────── Sponsor snapshot ───────────── */
export async function SponsorSnapshot() {
  const { tiers, confirmed, pending } = await getSponsorSnapshot();
  const max = Math.max(...tiers.map((t) => t.count), 1);
  const total = confirmed + pending;

  return (
    <SectionCard title="Sponsor snapshot" href="/dashboard/sponsors">
      {total === 0 ? (
        <EmptyState message="No sponsors added to events yet." />
      ) : (
        <div className="space-y-5 p-3">
          <ul className="space-y-2.5">
            {tiers.map((t) => (
              <li key={t.tier} className="flex items-center gap-3 text-sm">
                <span className="w-20 shrink-0 text-(--text-muted)">
                  {t.tier === "NO_TIER" ? "No tier" : titleCase(t.tier)}
                </span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-(--bg-subtle)">
                  <span
                    className="block h-full rounded-full bg-(--btn-primary-bg)"
                    style={{ width: `${(t.count / max) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-right font-semibold tabular-nums text-(--text-primary)">
                  {t.count}
                </span>
              </li>
            ))}
          </ul>

          <div>
            <div
              className="flex h-2.5 overflow-hidden rounded-full bg-(--bg-subtle)"
              role="img"
              aria-label={`${confirmed} confirmed, ${pending} pending`}
            >
              <span
                className="bg-(--success)"
                style={{ width: `${(confirmed / total) * 100}%` }}
              />
              <span
                className="bg-(--warning)"
                style={{ width: `${(pending / total) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-(--text-muted)">
              {confirmed} confirmed, {pending} pending
            </p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

/* ───────────── Mini calendar ───────────── */
export async function MiniCalendar({
  staff,
  ym,
}: {
  staff: boolean;
  ym?: string;
}) {
  const { year, month, events, notices, isCurrent } = await getCalendarData(staff, ym);

  const monthLink = (delta: number) => {
    const d = new Date(Date.UTC(year, month - 1 + delta, 1));
    return `/dashboard?month=${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
  };

  const byDay = new Map<
    number,
    { events: typeof events; notices: typeof notices }
  >();

  for (const e of events) {
    const day = dhakaParts(e.startDate!).day;
    const current = byDay.get(day) || { events: [], notices: [] };
    byDay.set(day, { ...current, events: [...current.events, e] });
  }

  for (const n of notices) {
    const day = dhakaParts(n.createdAt).day;
    const current = byDay.get(day) || { events: [], notices: [] };
    byDay.set(day, { ...current, notices: [...current.notices, n] });
  }

  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = first.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const today = dhakaParts(new Date());

  const monthName = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    timeZone: "UTC",
  }).format(first);

  const title = `${monthName} ${year}`;

  const navBtn =
    "flex h-8 w-8 items-center justify-center rounded-xl border border-(--border-color) text-(--text-primary) transition-colors hover:bg-(--card-hover) outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)";

  return (
    <section className="flex h-full flex-col rounded-2xl border border-(--border-color) bg-(--card-bg) shadow-xs overflow-visible">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-(--border-color) px-5 py-3.5">
        <div>
          <h2 className="text-base font-bold text-(--text-primary) tracking-tight">
            {title}
          </h2>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] font-medium">
            <span className="text-(--text-secondary) font-semibold">
              {events.length} Event{events.length !== 1 && "s"}
            </span>
            <span className="text-(--text-muted)">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {notices.length} Notice{notices.length !== 1 && "s"}
            </span>
          </div>
        </div>

        <nav aria-label="Change month" className="flex items-center gap-1.5">
          {!isCurrent && (
            <Link
              href="/dashboard"
              scroll={false}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-(--text-secondary) bg-(--active-tab-bg) hover:bg-(--active-tab-bg)/80 transition-colors"
            >
              Today
            </Link>
          )}
          <Link
            href={monthLink(-1)}
            scroll={false}
            aria-label="Previous month"
            className={navBtn}
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <Link
            href={monthLink(1)}
            scroll={false}
            aria-label="Next month"
            className={navBtn}
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      {/* Grid */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-(--text-muted) uppercase tracking-wider mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: offset }).map((_, i) => (
              <span key={`b${i}`} aria-hidden />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day, idx) => {
              const dayData = byDay.get(day);
              const isToday = isCurrent && today.day === day;
              // ⭐️ idx যোগ করার মাধ্যমে colIndex সঠিকভাবে হিসাব হবে
              const colIndex = (offset + idx) % 7;

              return (
                <CalendarDayCell
                  key={day}
                  day={day}
                  colIndex={colIndex}
                  monthName={monthName}
                  year={year}
                  isToday={isToday}
                  staff={staff}
                  events={dayData?.events}
                  notices={dayData?.notices}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Legend */}
      <footer className="mt-auto flex items-center justify-between border-t border-(--border-color) px-5 py-2.5 text-[11px] text-(--text-muted) bg-(--bg-app)/50 rounded-b-2xl">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-(--text-secondary)" />
          Events ({events.length})
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Notices ({notices.length})
        </span>
      </footer>
    </section>
  );
}

/* ───────────── Recent gallery ───────────── */

export async function RecentGallery() {
  const photos = await getRecentGallery();
  return (
    <SectionCard
      title="Recent gallery"
      href="/dashboard/gallery"
      hrefLabel="Manage gallery"
    >
      {photos.length === 0 ? (
        <EmptyState message="No photos uploaded yet." />
      ) : (
        // 3 per row on mobile, a single 6-thumbnail strip from sm up
        <ul className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-6">
          {photos.map((p) => (
            <li
              key={p.galleryId}
              className="aspect-square overflow-hidden rounded-xl bg-(--bg-subtle)"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.imageUrl}
                alt={p.caption ?? "Gallery photo"}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}


/* ───────────── Admin: checks, messages ───────────── */

function CheckRow({
  ok,
  children,
  href,
}: {
  ok: boolean;
  children: React.ReactNode;
  href: string;
}) {
  const Icon = ok ? CheckCircle2 : Circle;
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-(--text-primary) hover:bg-(--card-hover)"
      >
        <Icon
          className={`h-4 w-4 shrink-0 ${ok ? "text-(--success)" : "text-(--warning)"}`}
          aria-hidden
        />
        {children}
      </Link>
    </li>
  );
}

export async function AdminChecks() {
  const c = await getAdminChecks();
  return (
    <SectionCard title="Needs cleanup">
      <ul>
        <CheckRow ok={c.deactivatedUsers === 0} href="/dashboard/users">
          {c.deactivatedUsers === 0
            ? "No deactivated users"
            : plural(c.deactivatedUsers, "deactivated user")}
        </CheckRow>
        <CheckRow ok={c.expiredCommittees === 0} href="/dashboard/committees">
          {c.expiredCommittees === 0
            ? "No outdated active committees"
            : `${plural(c.expiredCommittees, "committee")} still active after its year ended`}
        </CheckRow>
        <CheckRow ok={c.unassignedPosts === 0} href="/dashboard/committees">
          {c.unassignedPosts === 0
            ? "Every active post has someone"
            : `${plural(c.unassignedPosts, "post")} with nobody assigned`}
        </CheckRow>
      </ul>
    </SectionCard>
  );
}

export async function MessagesChecklist() {
  const m = await getMessagesChecklist();
  return (
    <SectionCard
      title="Homepage messages"
      href="/dashboard/messages"
      hrefLabel="Edit"
    >
      <ul>
        <CheckRow ok={m.chairman} href="/dashboard/messages">
          {m.chairman
            ? "Chairman message published"
            : "Chairman message missing"}
        </CheckRow>
        <CheckRow ok={m.advisor} href="/dashboard/messages">
          {m.advisor ? "Advisor message published" : "Advisor message missing"}
        </CheckRow>
      </ul>
    </SectionCard>
  );
}

/* ───────────── Account ───────────── */

export async function AccountCard({ userId }: { userId: string }) {
  const a = await getAccountInfo(userId);
  if (!a) return null;
  return (
    <SectionCard
      title="Your account"
      href="/dashboard/profile"
      hrefLabel="Profile"
    >
      <dl className="space-y-3 p-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-(--text-muted)">Role</dt>
          <dd>
            <Badge>{titleCase(a.role)}</Badge>
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-(--text-muted)">Status</dt>
          <dd>
            <Badge tone={a.status === "ACTIVE" ? "success" : "warning"}>
              {titleCase(a.status)}
            </Badge>
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-(--text-muted)">Member since</dt>
          <dd className="font-medium text-(--text-primary)">
            {formatDate(a.createdAt)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-(--text-muted)">Session</dt>
          <dd className="font-medium text-(--text-primary)">
            {a.hasSession ? "Logged in on this device" : "No active session"}
          </dd>
        </div>
      </dl>
    </SectionCard>
  );
}