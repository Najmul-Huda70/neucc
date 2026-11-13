"use client";

import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition, useState, useEffect } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";

type SearchInputProps = {
  initialValue: string;
  placeholder?: string;
  paramName?: string;
  className?: string;
};

export default function SearchInput({
  initialValue,
  placeholder = "Search...",
  paramName = "search",
  className = "w-full sm:w-64 lg:w-80",
}: SearchInputProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useState(initialValue);

  // Sync with URL when navigating or resetting
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  function executeSearch(query: string) {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = query.trim();
    if (trimmed) {
      params.set(paramName, trimmed);
    } else {
      params.delete(paramName);
    }
    if (params.has("page")) {
      params.delete("page");
    }

    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    executeSearch(value);
  }

  function handleClear() {
    setValue("");
    executeSearch("");
  }

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="relative flex items-center w-full">
        <Input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="pr-16"
        />

        <div className="absolute right-1.5 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-sm text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer"
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="p-1.5 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--stat-card-bg) disabled:opacity-50 transition-colors cursor-pointer"
            title="Search"
            aria-label="Search"
          >
            {isPending ? (
              <Spinner size="xs" variant="primary" />
            ) : (
              <Search size={14} />
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
