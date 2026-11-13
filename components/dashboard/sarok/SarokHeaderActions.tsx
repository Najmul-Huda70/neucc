"use client";
import {
  Button,
  Input,
} from "@/components/ui";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import AddEditSarokModal from "./AddEditSarokModal";

interface SarokHeaderActionsProps {
  totalCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export default function SarokHeaderActions({
  totalCount,
  searchQuery,
  onSearchChange,
}: SarokHeaderActionsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Sarok Categories</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {totalCount}
            </span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Sarok" },
        ]}
        action={
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-60">
              <span className="sr-only">Search category...</span>
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted) z-10"
              />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search category name..."
                className="pl-9 pr-4"
              />
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => setIsModalOpen(true)}
              className="shrink-0"
            >
              <Plus size={16} /> Add New Sarok
            </Button>
          </div>
        }
      />

      {isModalOpen && (
        <AddEditSarokModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
