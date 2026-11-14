"use client";
import {
  Button,
  SearchInput,
} from "@/components/ui";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Plus } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";

const eventGroups = [
  { value: "WORKSHOP", label: "Workshop" },
  { value: "SEMINAR", label: "Seminar" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "CONTEST", label: "Contest" },
  { value: "OTHER", label: "Others" },
];

const statusOptions = [
  { value: "ALL", label: "All Status" },
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
];

type Props = {
  initialSearch: string;
  initialType: string;
  initialStatus: string;
  totalCount?: number;
};

export default function DashboardEventFilterBar({
  initialSearch,
  initialType,
  initialStatus,
  totalCount,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function updateQuery(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "ALL") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  }

  return (
    <PageHeader
      title={
        <span className="inline-flex items-center gap-2.5">
          <span>Events</span>
          {typeof totalCount === "number" && (
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {totalCount}
            </span>
          )}
        </span>
      }
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Events" },
      ]}
      action={
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <SearchInput
            initialValue={initialSearch}
            placeholder="Search events..."
            paramName="search"
          />

          <Button
            variant="primary"
            size="md"
            href="/dashboard/events/create"
            className="shrink-0"
          >
            <Plus size={16} /> New Event
          </Button>
        </div>
      }
    >
      {/* Filters & Status */}
      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => updateQuery("type", "ALL")}
            className={
              initialType === "ALL"
                ? "bg-(--btn-primary-bg) text-(--btn-primary-text)"
                : "bg-(--card-bg) text-(--text-primary) border border-(--border-color) hover:bg-(--card-hover) hover:border-(--btn-primary-bg)"
            }
          >
            All Types
          </Button>

          {eventGroups.map((group) => (
            <Button
              key={group.value}
              type="button"
              size="sm"
              onClick={() => updateQuery("type", group.value)}
              className={`capitalize ${
                initialType === group.value
                  ? "bg-(--btn-primary-bg) text-(--btn-primary-text)"
                  : "bg-(--card-bg) text-(--text-primary) border border-(--border-color) hover:bg-(--card-hover) hover:border-(--btn-primary-bg)"
              }`}
            >
              {group.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          {statusOptions.map((status) => (
            <Button
              key={status.value}
              type="button"
              size="sm"
              onClick={() => updateQuery("status", status.value)}
              className={
                initialStatus === status.value
                  ? "bg-(--btn-primary-bg) text-(--btn-primary-text)"
                  : "bg-(--card-bg) text-(--text-primary) border border-(--border-color) hover:bg-(--card-hover) hover:border-(--btn-primary-bg)"
              }
            >
              {status.label}
            </Button>
          ))}
        </div>
      </div>
    </PageHeader>
  );
}