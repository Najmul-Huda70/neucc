"use client";

import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Checkbox,
} from "@/components/ui";

interface FilterOption {
  label: string;
  value: string;
}

interface ColumnFilterDropdownProps {
  label: string;
  options: FilterOption[];
  selected: string[];
  onChange: (values: string[]) => void;
}

export default function ColumnFilterDropdown({
  label,
  options,
  selected,
  onChange,
}: ColumnFilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const [draftSelected, setDraftSelected] = useState<string[]>(selected);

  // Keep draft state in sync when selected prop updates while closed
  useEffect(() => {
    if (!open) {
      setDraftSelected(selected);
    }
  }, [selected, open]);

  const isActive = selected.length > 0;
  const isDraftActive = draftSelected.length > 0;

  const toggleDraftValue = (value: string) => {
    setDraftSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const selectAllDraft = () => {
    setDraftSelected(options.map((o) => o.value));
  };

  const clearDraft = () => {
    setDraftSelected([]);
  };

  const applyChanges = (nextValues: string[]) => {
    // Only trigger router/URL update if values actually changed
    const isDifferent =
      nextValues.length !== selected.length ||
      nextValues.some((v) => !selected.includes(v));

    if (isDifferent) {
      onChange(nextValues);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // User closed the dropdown by clicking outside or pressing Escape -> apply changes
      applyChanges(draftSelected);
    } else {
      // User opened the dropdown -> initialize draft with current applied selection
      setDraftSelected(selected);
    }
    setOpen(newOpen);
  };

  const handleDoneClick = () => {
    applyChanges(draftSelected);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`flex items-center gap-1.5 font-semibold cursor-pointer select-none transition-colors outline-none ${
            isActive
              ? "text-(--btn-primary-bg)"
              : "text-(--text-secondary) hover:text-(--text-primary)"
          }`}
          title={`Filter by ${label} (${selected.length} active)`}
        >
          <span>{label}</span>
          {isActive ? (
            <span className="flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-(--btn-primary-bg) text-white text-[10px] font-bold shadow-2xs">
              {selected.length}
            </span>
          ) : (
            <span className="text-[10px] opacity-40">▼</span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="center"
        className="w-48 p-2 space-y-1.5 shadow-lg border border-(--border-color)"
      >
        {/* Header with Title and Reset */}
        <div className="flex items-center justify-between pb-1.5 px-1 border-b border-(--border-color)/60">
          <span className="text-[10px] font-bold uppercase tracking-wider text-(--text-muted)">
            Filter {label}
          </span>
          {isDraftActive && (
            <button
              type="button"
              onClick={clearDraft}
              className="text-[10px] font-semibold text-rose-500 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Multi-Select Options with Real Checkbox Component (Draft State) */}
        <div className="space-y-0.5 pt-0.5">
          {options.map((opt) => {
            const isChecked = draftSelected.includes(opt.value);
            return (
              <div
                key={opt.value}
                onClick={(e) => {
                  e.preventDefault();
                  toggleDraftValue(opt.value);
                }}
                className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs cursor-pointer select-none transition-colors ${
                  isChecked
                    ? "bg-(--btn-primary-bg)/10 text-(--text-primary) font-semibold"
                    : "hover:bg-(--stat-card-bg) text-(--text-secondary) hover:text-(--text-primary)"
                }`}
              >
                <div className="pointer-events-none flex items-center justify-center">
                  <Checkbox checked={isChecked} readOnly />
                </div>
                <span className="flex-1 truncate">{opt.label}</span>
              </div>
            );
          })}
        </div>

        {/* Footer Quick Actions */}
        <div className="pt-2 mt-1 border-t border-(--border-color)/60 flex items-center justify-between px-1">
          <button
            type="button"
            onClick={selectAllDraft}
            className="text-[11px] text-(--btn-primary-bg) hover:underline font-medium cursor-pointer"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={handleDoneClick}
            className="text-[11px] font-semibold text-(--text-primary) hover:bg-(--stat-card-bg) px-2.5 py-0.5 rounded border border-(--border-color) cursor-pointer"
          >
            Done
          </button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
