"use client";

import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, FileText, Loader2 } from "lucide-react";
import ColumnFilterDropdown from "../users/ColumnFilterDropdown";

export interface NoticeItem {
  noticeId: string;
  subject: string;
  shortName: string;
  noticeUrl?: string | null;
  isSignatoryApproved: boolean;
  isPublic: boolean;
  committee?: {
    committeeId: string;
    year: number | string;
    title?: string;
  } | null;
  sarok?: {
    shortName: string;
    name: string;
  } | null;
}

interface NoticeTableListProps {
  notices: NoticeItem[];
  isSignatoryView: boolean;
}

export default function NoticeTableList({
  notices: initialNotices,
}: NoticeTableListProps) {
  const [notices, setNotices] = useState<NoticeItem[]>(initialNotices);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);

  useEffect(() => {
    setNotices(initialNotices);
  }, [initialNotices]);

  const categoryOptions = useMemo(() => {
    const list = Array.from(
      new Set(initialNotices.map((n) => n.shortName).filter(Boolean))
    );
    return list.map((cat) => ({
      label: cat,
      value: cat,
    }));
  }, [initialNotices]);

  const filteredNotices = useMemo(() => {
    if (categoryFilter.length === 0) return notices;
    return notices.filter((n) => categoryFilter.includes(n.shortName));
  }, [notices, categoryFilter]);

  const handleApproveSignatory = async (noticeId: string) => {
    try {
      setLoadingId(noticeId);
      const res = await fetch(`/api/notices/${noticeId}/approve`, {
        method: "PATCH",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Notice signature approved successfully!");
        setNotices((prev) =>
          prev.map((n) =>
            n.noticeId === noticeId ? { ...n, isSignatoryApproved: true } : n
          )
        );
      } else {
        toast.error(data.error || "Failed to approve notice.");
      }
    } catch {
      toast.error("Error approving notice signature.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleTogglePublic = async (
    noticeId: string,
    currentPublicState: boolean
  ) => {
    try {
      setLoadingId(noticeId);
      const res = await fetch(`/api/notices/${noticeId}/toggle-public`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !currentPublicState }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(
          `Notice is now ${!currentPublicState ? "Public" : "Private"}`
        );
        setNotices((prev) =>
          prev.map((n) =>
            n.noticeId === noticeId
              ? { ...n, isPublic: !currentPublicState }
              : n
          )
        );
      } else {
        toast.error(data.error || "Failed to update notice status.");
      }
    } catch {
      toast.error("Error updating public status.");
    } finally {
      setLoadingId(null);
    }
  };

  if (!initialNotices || initialNotices.length === 0) {
    return (
      <div className="border border-dashed border-(--border-color) rounded-2xl p-8 text-center text-xs text-(--text-secondary)">
        No notices found in this section.
      </div>
    );
  }

  return (
    <div className="border border-(--border-color) rounded-2xl bg-(--card-bg) shadow-xs overflow-visible">
      <div className="overflow-x-auto w-full rounded-2xl overflow-y-visible">
        <table className="w-full min-w-[750px] text-left text-xs text-(--text-primary)">
          <thead className="bg-(--bg-app) border-b border-(--border-color) text-(--text-secondary) font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-3.5 w-36">
                <ColumnFilterDropdown
                  label="Category"
                  options={categoryOptions}
                  selected={categoryFilter}
                  onChange={setCategoryFilter}
                />
              </th>

              <th className="p-3.5 w-[55%]">Subject</th>
              <th className="p-3.5 w-16 text-center">PDF</th>
              <th className="p-3.5 w-24 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-(--border-color)">
            {filteredNotices.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-gray-400 text-xs">
                  No notices match the selected category filter.
                </td>
              </tr>
            ) : (
              filteredNotices.map((notice) => {
                const isLoading = loadingId === notice.noticeId;

                return (
                  <tr
                    key={notice.noticeId}
                    className="hover:bg-(--bg-app)/50 transition-colors"
                  >
                    <td className="p-3.5 font-mono font-bold text-emerald-600">
                      {notice.shortName}
                    </td>

                    <td className="p-3.5 font-medium max-w-[250px] sm:max-w-sm md:max-w-md lg:max-w-xl truncate">
                      {notice.subject}
                    </td>

                    <td className="p-3.5 text-center">
                      {notice.noticeUrl ? (
                        <Link
                          href={`/dashboard/notice/${notice.noticeId}/view`}
                          title="View Notice PDF"
                          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-(--border-color) text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        >
                          <FileText size={15} />
                        </Link>
                      ) : (
                        <span className="text-gray-400 text-[10px]">-</span>
                      )}
                    </td>

                    <td className="p-3.5 text-right whitespace-nowrap">
                      {!notice.isSignatoryApproved ? (
                        <div className="relative group inline-block">
                          <button
                            disabled={isLoading}
                            onClick={() => handleApproveSignatory(notice.noticeId)}
                            className="inline-flex items-center justify-center p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
                          >
                            {isLoading ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={15} />
                            )}
                          </button>
                          {/* Tooltip */}
                          <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:flex items-center justify-center px-2 py-1 bg-gray-900 text-white text-[10px] rounded-md shadow-md whitespace-nowrap z-50 pointer-events-none">
                            Approve Signature
                          </div>
                        </div>
                      ) : (
                        <div className="relative group inline-block">
                          <button
                            disabled={isLoading}
                            onClick={() =>
                              handleTogglePublic(
                                notice.noticeId,
                                notice.isPublic
                              )
                            }
                            className={`inline-flex items-center justify-center p-2 rounded-lg border transition-colors ${
                              notice.isPublic
                                ? "bg-blue-500/10 text-blue-600 border-blue-500/20 hover:bg-blue-500/20"
                                : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-transparent hover:bg-gray-300"
                            }`}
                          >
                            {isLoading ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : notice.isPublic ? (
                              <Eye size={15} />
                            ) : (
                              <EyeOff size={15} />
                            )}
                          </button>
                          {/* Tooltip */}
                          <div className="absolute right-0 bottom-full mb-1.5 hidden group-hover:flex items-center justify-center px-2 py-1 bg-gray-900 text-white text-[10px] rounded-md shadow-md whitespace-nowrap z-50 pointer-events-none">
                            {notice.isPublic ? "Make Private" : "Make Public"}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}