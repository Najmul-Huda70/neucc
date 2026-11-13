"use client";
import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Modal,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui";

import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Trash2,
  AlertTriangle,
  MoreHorizontal,
} from "lucide-react";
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
    code?: string;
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

  // Modal state for delete confirmation
  const [selectedNoticeForDelete, setSelectedNoticeForDelete] =
    useState<NoticeItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Dynamic category options from available notices
  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    initialNotices.forEach((n) => {
      if (n.sarok?.code || n.sarok?.shortName) {
        const val = n.sarok.shortName || n.sarok.code || "";
        const label = `${n.sarok.name || val} (${val})`;
        if (val) map.set(val, label);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [initialNotices]);

  // Filter notices based on category
  const filteredNotices = useMemo(() => {
    if (categoryFilter.length === 0) return notices;
    return notices.filter((n) => {
      const val = n.sarok?.shortName || n.sarok?.code;
      return val ? categoryFilter.includes(val) : false;
    });
  }, [notices, categoryFilter]);

  // Signatory toggle handler
  const handleApproveSignatory = async (noticeId: string) => {
    setLoadingId(noticeId);
    try {
      const res = await fetch(`/api/notices/${noticeId}/signatory`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSignatoryApproved: true }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Notice signed & approved successfully!");
        setNotices((prev) =>
          prev.map((n) =>
            n.noticeId === noticeId
              ? { ...n, isSignatoryApproved: true }
              : n
          )
        );
      } else {
        toast.error(data.error || "Failed to approve signatory.");
      }
    } catch {
      toast.error("Error approving signatory.");
    } finally {
      setLoadingId(null);
    }
  };

  // Visibility toggle handler
  const handleTogglePublic = async (noticeId: string, currentPublic: boolean) => {
    setLoadingId(noticeId);
    try {
      const res = await fetch(`/api/notices/${noticeId}/visibility`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !currentPublic }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(
          !currentPublic ? "Notice published publicly!" : "Notice made private."
        );
        setNotices((prev) =>
          prev.map((n) =>
            n.noticeId === noticeId ? { ...n, isPublic: !currentPublic } : n
          )
        );
      } else {
        toast.error(data.error || "Failed to update visibility.");
      }
    } catch {
      toast.error("Error updating visibility.");
    } finally {
      setLoadingId(null);
    }
  };

  // Delete notice handler
  const handleDeleteNotice = async () => {
    if (!selectedNoticeForDelete) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/notices/${selectedNoticeForDelete.noticeId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success("Notice deleted successfully!");
        setNotices((prev) =>
          prev.filter((n) => n.noticeId !== selectedNoticeForDelete.noticeId)
        );
        setSelectedNoticeForDelete(null);
      } else {
        toast.error(data.error || "Failed to delete notice.");
      }
    } catch {
      toast.error("Error deleting notice.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (!initialNotices || initialNotices.length === 0) {
    return (
      <Empty className="my-6">
        <EmptyMedia>
          <FileText className="h-6 w-6" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No Notices Found</EmptyTitle>
          <EmptyDescription>
            There are currently no notices available in this section.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <TooltipProvider>
      <div className="border border-(--border-color) rounded-md bg-(--card-bg) shadow-xs overflow-hidden">
        <Table className="min-w-[750px]">
          <TableHeader className="bg-(--bg-app) border-b border-(--border-color)">
            <TableRow className="hover:bg-transparent">
              <TableHead className="p-3.5 w-36">
                <ColumnFilterDropdown
                  label="Category"
                  options={categoryOptions}
                  selected={categoryFilter}
                  onChange={setCategoryFilter}
                />
              </TableHead>

              <TableHead className="p-3.5">Subject</TableHead>
              <TableHead className="p-3.5 w-36 text-center">Status</TableHead>
              <TableHead className="p-3.5 w-16 text-center">PDF</TableHead>
              <TableHead className="p-3.5 w-16 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredNotices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="p-8 text-center">
                  <Empty className="min-h-[160px] border-0 bg-transparent p-4">
                    <EmptyHeader>
                      <EmptyTitle className="text-sm">No Matching Notices</EmptyTitle>
                      <EmptyDescription>
                        No notices match the selected category filter.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              filteredNotices.map((notice) => {
                const isLoading = loadingId === notice.noticeId;

                return (
                  <TableRow
                    key={notice.noticeId}
                    className="hover:bg-(--bg-app)/50 transition-colors"
                  >
                    <TableCell className="p-3.5">
                      <Badge variant="outline" className="font-mono font-bold text-emerald-600 bg-emerald-500/10 border-emerald-500/20">
                        {notice.shortName}
                      </Badge>
                    </TableCell>

                    <TableCell className="p-3.5 font-medium max-w-[250px] sm:max-w-sm md:max-w-md lg:max-w-xl truncate">
                      {notice.subject}
                    </TableCell>

                    {/* Status Badges */}
                    <TableCell className="p-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        <Badge
                          variant={notice.isSignatoryApproved ? "success" : "warning"}
                          className="text-[10px] px-1.5 py-0.5"
                        >
                          {notice.isSignatoryApproved ? "Approved" : "Pending Sign"}
                        </Badge>
                        {notice.isSignatoryApproved && (
                          <Badge
                            variant={notice.isPublic ? "default" : "outline"}
                            className="text-[10px] px-1.5 py-0.5"
                          >
                            {notice.isPublic ? "Public" : "Private"}
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* PDF Icon Link */}
                    <TableCell className="p-3.5 text-center">
                      {notice.noticeUrl ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              href={`/dashboard/notice/${notice.noticeId}/view`}
                              className="inline-flex items-center justify-center p-1.5 rounded-md border border-(--border-color) text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                            >
                              <FileText size={15} />
                              <span className="sr-only">View Notice PDF</span>
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>View Notice PDF</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-(--text-muted) text-[10px]">-</span>
                      )}
                    </TableCell>

                    {/* 3-Dot Actions Dropdown */}
                    <TableCell className="p-3.5 text-right whitespace-nowrap">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 cursor-pointer"
                            disabled={isLoading}
                          >
                            {isLoading ? (
                              <Spinner size="sm" />
                            ) : (
                              <MoreHorizontal className="h-4 w-4" />
                            )}
                            <span className="sr-only">Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          {!notice.isSignatoryApproved ? (
                            <DropdownMenuItem
                              onClick={() => handleApproveSignatory(notice.noticeId)}
                              className="cursor-pointer text-emerald-600 focus:text-emerald-600"
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Approve Signature
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              onClick={() =>
                                handleTogglePublic(notice.noticeId, notice.isPublic)
                              }
                              className="cursor-pointer"
                            >
                              {notice.isPublic ? (
                                <>
                                  <EyeOff className="mr-2 h-4 w-4 text-amber-600" />
                                  Make Private
                                </>
                              ) : (
                                <>
                                  <Eye className="mr-2 h-4 w-4 text-blue-600" />
                                  Make Public
                                </>
                              )}
                            </DropdownMenuItem>
                          )}

                          {notice.noticeUrl && (
                            <DropdownMenuItem asChild className="cursor-pointer">
                              <Link
                                href={`/dashboard/notice/${notice.noticeId}/view`}
                              >
                                <FileText className="mr-2 h-4 w-4 text-red-500" />
                                View Notice PDF
                              </Link>
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            onClick={() => setSelectedNoticeForDelete(notice)}
                            className="text-rose-600 focus:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Notice
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!selectedNoticeForDelete}
        onClose={() => setSelectedNoticeForDelete(null)}
        title="Delete Notice"
        maxWidth="sm"
        isLoading={isDeleting}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-red-600">
            <div className="p-2.5 rounded-full bg-red-100 dark:bg-red-950/50">
              <AlertTriangle size={20} />
            </div>
            <p className="text-xs text-(--text-muted) leading-relaxed">
              Are you sure you want to delete the notice{" "}
              <strong className="text-(--text-primary)">
                &quot;{selectedNoticeForDelete?.subject}&quot;
              </strong>
              ? This action cannot be undone.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-(--border-color)">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isDeleting}
              onClick={() => setSelectedNoticeForDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isDeleting}
              isLoading={isDeleting}
              onClick={handleDeleteNotice}
            >
              Delete Notice
            </Button>
          </div>
        </div>
      </Modal>
    </TooltipProvider>
  );
}
