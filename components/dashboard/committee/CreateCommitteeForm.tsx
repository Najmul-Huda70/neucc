"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Save,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";
import { Role } from "@/lib/types";

export interface ActiveMemberOption {
  userId: string;
  name: string;
  email: string;
  role: Role | string;
  session?: string | null;
  image?: string | null;
}

interface CreateCommitteeFormProps {
  activeMembers: ActiveMemberOption[];
}

export default function CreateCommitteeForm({
  activeMembers,
}: CreateCommitteeFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    type: "EXECUTIVE",
    year: new Date().getFullYear(),
    postTitle: "President",
    adminUserId: "",
  });

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filter members based on search query in the unified combobox
  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) return activeMembers;
    const q = searchTerm.toLowerCase();
    return activeMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.userId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [activeMembers, searchTerm]);

  // Selected member details
  const selectedMember = useMemo(
    () => activeMembers.find((m) => m.userId === formData.adminUserId),
    [activeMembers, formData.adminUserId]
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: type === "number" ? (value === "" ? "" : Number(value)) : value,
      };

      // Auto update default primary postTitle based on committee type
      if (name === "type") {
        if (value === "ELECTION" && prev.postTitle === "President") {
          next.postTitle = "Chief Election Commissioner";
        } else if (value === "EXECUTIVE" && prev.postTitle === "Chief Election Commissioner") {
          next.postTitle = "President";
        }
      }

      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.adminUserId) {
      setError("Please select an active member to assign as the committee admin.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/committees/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: formData.type,
          year: Number(formData.year),
          postTitle: formData.postTitle.trim(),
          adminUserId: formData.adminUserId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to create committee");
      }

      toast.success(`${formData.type} Committee for year ${formData.year} created!`);
      const redirectType = formData.type.toLowerCase();
      router.push(`/dashboard/committees/${redirectType}?year=${formData.year}`);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const breadcrumbs = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Committees", href: "/dashboard/committees" },
    { label: "Create Committee" },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* 1. Page Header */}
      <PageHeader
        title="Create New Committee"
        breadcrumbs={breadcrumbs}
      />

      {/* 2. Main Form Card */}
      <div className="rounded-md border border-(--border-color) bg-(--card-bg) p-6 sm:p-8 shadow-xs">
        <div className="mb-6 pb-4 border-b border-(--border-color)">
          <h2 className="text-base font-bold text-(--text-primary) flex items-center gap-2">
            <span>Committee Setup & Admin Assignment</span>
          </h2>
          <p className="text-xs text-(--text-muted) mt-1">
            Committees are formed by selecting an active club member to serve as the primary leader.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-md border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-500 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section: Committee Type & Year */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-(--text-secondary) mb-1.5">
                Committee Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full rounded-md border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-2 focus:ring-(--btn-primary-bg) transition"
              >
                <option value="EXECUTIVE">Executive Committee</option>
                <option value="ELECTION">Election Committee</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-(--text-secondary) mb-1.5">
                Committee Year
              </label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
                min={2000}
                max={2100}
                className="w-full rounded-md border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-2 focus:ring-(--btn-primary-bg) transition"
              />
            </div>
          </div>

          {/* Section: Leader Post Title */}
          <div>
            <label className="block text-xs font-semibold text-(--text-secondary) mb-1.5">
              Primary Leader Post Title
            </label>
            <input
              type="text"
              name="postTitle"
              value={formData.postTitle}
              onChange={handleChange}
              required
              placeholder="e.g. President or Chief Election Commissioner"
              className="w-full rounded-md border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) outline-none focus:ring-2 focus:ring-(--btn-primary-bg) transition"
            />
          </div>

          {/* Section: Unified Searchable Member Selection */}
          <div className="space-y-2 pt-2 border-t border-(--border-color)">
            <label className="block text-xs font-semibold text-(--text-secondary) flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <UserCheck size={15} className="text-(--btn-primary-bg)" />
                Select Leader from Active Members
              </span>
              <span className="text-[11px] text-(--text-muted) font-normal">
                {activeMembers.length} active members available
              </span>
            </label>
            <p className="text-xs text-(--text-muted) mb-2">
              Search and choose an existing active member to promote to Admin and assign to this committee.
            </p>

            {/* Unified Combobox */}
            <div ref={dropdownRef} className="relative">
              {/* Trigger / Search Input */}
              <div
                className={`flex items-center gap-2 w-full rounded-md border bg-(--bg-app) px-3.5 py-2.5 text-sm transition focus-within:ring-2 focus-within:ring-(--btn-primary-bg) ${
                  isDropdownOpen
                    ? "border-(--btn-primary-bg) ring-2 ring-(--btn-primary-bg)/20"
                    : "border-(--border-color)"
                }`}
              >
                <Search size={16} className="text-(--text-muted) shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (!isDropdownOpen) setIsDropdownOpen(true);
                  }}
                  placeholder={
                    selectedMember
                      ? `Selected: ${selectedMember.name} (${selectedMember.userId}) — type to search other...`
                      : "Search by member name, ID, or email..."
                  }
                  className="w-full bg-transparent text-sm text-(--text-primary) placeholder:text-(--text-muted) outline-none"
                />

                {/* Clear or Dropdown Toggle Chevron */}
                {formData.adminUserId ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData((prev) => ({ ...prev, adminUserId: "" }));
                      setSearchTerm("");
                    }}
                    title="Clear selection"
                    className="p-1 text-(--text-muted) hover:text-rose-500 rounded transition cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="p-1 text-(--text-muted) hover:text-(--text-primary) rounded transition cursor-pointer"
                  >
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-200 ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                )}
              </div>

              {/* Floating Dropdown List */}
              {isDropdownOpen && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-y-auto rounded-md border border-(--border-color) bg-(--card-bg) p-1.5 shadow-xl [scrollbar-color:var(--border-color)_transparent] [scrollbar-width:thin]">
                  {filteredMembers.length === 0 ? (
                    <div className="p-4 text-center text-xs text-(--text-muted)">
                      No active members found matching "{searchTerm}".
                    </div>
                  ) : (
                    <ul className="space-y-0.5">
                      {filteredMembers.map((member) => {
                        const isSelected = member.userId === formData.adminUserId;
                        return (
                          <li key={member.userId}>
                            <button
                              type="button"
                              onClick={() => {
                                setFormData((prev) => ({ ...prev, adminUserId: member.userId }));
                                setIsDropdownOpen(false);
                                setSearchTerm("");
                                if (error) setError(null);
                              }}
                              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition cursor-pointer ${
                                isSelected
                                  ? "bg-(--btn-primary-bg)/15 text-(--text-primary) font-semibold"
                                  : "hover:bg-(--stat-card-bg) text-(--text-primary)"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {/* Initial / Avatar */}
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--stat-card-bg) border border-(--border-color) text-xs font-bold text-(--text-secondary) overflow-hidden">
                                  {member.image ? (
                                    <img
                                      src={member.image}
                                      alt={member.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    member.name.charAt(0).toUpperCase()
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate font-semibold text-(--text-primary)">
                                      {member.name}
                                    </span>
                                    <span className="text-[10px] text-(--text-muted)">
                                      ({member.userId})
                                    </span>
                                  </div>
                                  <p className="truncate text-[11px] text-(--text-muted)">
                                    {member.email}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 ml-2">
                                <span className="rounded-md bg-(--border-color)/40 px-1.5 py-0.5 text-[10px] font-medium text-(--text-secondary)">
                                  {member.role}
                                </span>
                                {isSelected && (
                                  <Check size={14} className="text-(--btn-primary-bg)" />
                                )}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Selected Member Preview Card (When member is chosen) */}
            {selectedMember && (
              <div className="mt-3 flex items-center justify-between rounded-md border border-(--btn-primary-bg)/40 bg-(--btn-primary-bg)/5 p-3 sm:p-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--card-bg) border border-(--border-color) text-base font-bold text-(--text-primary) overflow-hidden shadow-2xs">
                    {selectedMember.image ? (
                      <img
                        src={selectedMember.image}
                        alt={selectedMember.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      selectedMember.name.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-(--text-primary)">
                        {selectedMember.name}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-md bg-(--btn-primary-bg)/15 px-2 py-0.5 text-[10px] font-semibold text-(--btn-primary-bg)">
                        <CheckCircle2 size={11} />
                        Assigned Leader
                      </span>
                    </div>

                    <p className="truncate text-xs text-(--text-muted)">
                      ID: <span className="font-medium text-(--text-secondary)">{selectedMember.userId}</span> • Email: <span className="font-medium text-(--text-secondary)">{selectedMember.email}</span>
                    </p>

                    <p className="text-[11px] text-(--text-muted)">
                      Current Role: <span className="font-semibold text-(--text-primary)">{selectedMember.role}</span>
                      {selectedMember.session && ` • Session: ${selectedMember.session}`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, adminUserId: "" }));
                    setSearchTerm("");
                    setIsDropdownOpen(true);
                  }}
                  className="ml-3 shrink-0 text-xs font-semibold text-(--btn-primary-bg) hover:underline cursor-pointer"
                >
                  Change
                </button>
              </div>
            )}
          </div>

          {/* Submit Action */}
          <div className="flex justify-end pt-6 border-t border-(--border-color)">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!formData.adminUserId || loading}
              isLoading={loading}
              className="rounded-md"
            >
              <Save size={15} />
              <span>Create Committee</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
