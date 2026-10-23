"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import SearchInput from "@/components/ui/SearchInput";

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
};

export default function DashboardEventFilterBar({
  initialSearch,
  initialType,
  initialStatus,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [modalOpen, setModalOpen] = useState(false);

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
    <div className="space-y-5">
      {/* Header with Search and New Event Button */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl flex items-center gap-2">
          Events{" "}
          {isPending && (
            <span className="text-xs font-normal text-(--text-muted) animate-pulse">
              Updating...
            </span>
          )}
        </h1>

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
      </div>

      {/* Type & Status Filter Buttons */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left Side: Type Filters */}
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
              className={`capitalize ${initialType === group.value
                  ? "bg-(--btn-primary-bg) text-(--btn-primary-text)"
                  : "bg-(--card-bg) text-(--text-primary) border border-(--border-color) hover:bg-(--card-hover) hover:border-(--btn-primary-bg)"
                }`}
            >
              {group.label}
            </Button>
          ))}
        </div>

        {/* Right Side: Status Filters */}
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
    </div>
  );
}