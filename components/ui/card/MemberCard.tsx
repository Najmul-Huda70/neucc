"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Badge,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Separator,
} from "@/components/ui";
import {
  MoreHorizontal,
  Trash2,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  UserX,
} from "lucide-react";
import { Post, Role } from "@/lib/types";

// Dynamic imports to remove heavy admin dialogs from public client bundle
const AssignReplaceMemberModal = dynamic(
  () => import("@/components/dashboard/committee/AssignReplaceMemberModal"),
  { ssr: false }
);

const DeleteConfirmationModal = dynamic(
  () => import("@/components/ui/modal/DeleteConfirmationModal"),
  { ssr: false }
);

export interface MemberCardProps {
  post: Post;
  role?: Role | string;
  committeeId?: string;
  priority?: boolean;
  onSuccess?: () => void;
  onDeleteSuccess?: () => void;
}

export default function MemberCard({
  post,
  role,
  committeeId,
  priority = false,
  onSuccess,
  onDeleteSuccess,
}: MemberCardProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAssignReplaceModalOpen, setIsAssignReplaceModalOpen] = useState(false);

  // Extract assigned user from UserPost relation array
  const assignedUser = post.user_posts?.[0]?.user;
  const isAssigned = Boolean(assignedUser?.userId);

  const name = isAssigned ? assignedUser?.name : "Vacant Position";
  const postTitle = post.postTitle;
  const session = assignedUser?.session;
  const userId = assignedUser?.userId;

  const isAdmin = String(role || "").toUpperCase() === "ADMIN";

  const handleActionSuccess = () => {
    if (onSuccess) {
      onSuccess();
    } else if (onDeleteSuccess) {
      onDeleteSuccess();
    }
  };

  // Delete modal configuration
  const deleteEndpoint = isAssigned
    ? `/api/committees/member?committeeId=${committeeId}&postId=${post.postId}&userId=${userId}`
    : `/api/committees/post?postId=${post.postId}`;

  const deleteTitle = isAssigned ? name || "Member" : postTitle;
  const deleteItemType = isAssigned ? "Committee Member" : "Post";
  const deleteWarning = isAssigned
    ? `This will remove ${name} from the post "${postTitle}". Their system role will automatically revert to "MEMBER" if they hold no other active committee positions. The post itself will remain in this committee.`
    : `This will permanently delete the unassigned post "${postTitle}" from this committee.`;

  return (
    <>
      <div className="group relative flex flex-col w-full max-w-xs h-[360px] mx-auto overflow-hidden rounded-lg border border-(--border-color) bg-(--card-bg) shadow-2xs hover:shadow-md hover:border-(--btn-primary-bg)/40 transition-all duration-200">
        {/* Admin 3-Dot Action Dropdown (Shows on card hover with no bg/border/shadow) */}
        {isAdmin && committeeId && (
          <div className="absolute top-2.5 right-2.5 z-20">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center p-0 bg-transparent hover:bg-transparent border-none shadow-none text-(--text-primary) hover:text-(--btn-primary-bg) opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 transition-all duration-200 cursor-pointer outline-none focus:outline-none"
                  aria-label="Manage Post & Member"
                >
                  <MoreHorizontal size={20} className="transition-transform hover:scale-110" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {isAssigned ? (
                  <>
                    <DropdownMenuItem
                      onClick={() => setIsAssignReplaceModalOpen(true)}
                      className="cursor-pointer hover:bg-(--stat-card-bg) focus:bg-(--stat-card-bg) data-[highlighted]:bg-(--stat-card-bg)"
                    >
                      <UserCheck className="mr-2 h-4 w-4 text-teal-600" />
                      <span>Replace Member</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => setIsDeleteModalOpen(true)}
                      className="text-rose-600 focus:text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 focus:bg-rose-500/10 data-[highlighted]:bg-rose-500/10 data-[highlighted]:text-rose-600 cursor-pointer"
                    >
                      <UserMinus className="mr-2 h-4 w-4" />
                      <span>Remove Member</span>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem
                      onClick={() => setIsAssignReplaceModalOpen(true)}
                      className="cursor-pointer text-emerald-600 focus:text-emerald-600 hover:bg-emerald-500/10 focus:bg-emerald-500/10 data-[highlighted]:bg-emerald-500/10"
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      <span>Assign Member</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => setIsDeleteModalOpen(true)}
                      className="text-rose-600 focus:text-rose-600 hover:text-rose-700 hover:bg-rose-500/10 focus:bg-rose-500/10 data-[highlighted]:bg-rose-500/10 data-[highlighted]:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete Post</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {/* 1. Image Container: Fixed aspect ratio & reserved space to eliminate CLS */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-(--stat-card-bg)">
          {isAssigned ? (
            assignedUser?.image ? (
              <Image
                src={assignedUser.image}
                alt={name || "Committee Member"}
                fill
                priority={priority}
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 280px"
                className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-(--stat-card-bg) select-none">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-(--card-bg) border border-(--border-color) text-(--text-muted) shadow-inner">
                  <User className="h-10 w-10 stroke-[1.75]" />
                </div>
              </div>
            )
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-(--stat-card-bg)/60 select-none p-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-(--card-bg) border border-dashed border-(--border-color) text-(--text-muted) mb-2">
                <UserX size={28} />
              </div>
              <Badge variant="warning" className="text-[10px] font-semibold">
                Vacant Post
              </Badge>
            </div>
          )}
        </div>

        {/* 2. Footer Details: Fixed at bottom */}
        <div className="shrink-0 flex flex-col items-center justify-center p-4 text-center border-t border-(--border-color)/50 bg-(--card-bg)">
          {/* Name */}
          <h3
            className={`line-clamp-1 w-full text-base font-bold sm:text-lg ${
              isAssigned ? "text-(--text-primary)" : "text-(--text-muted) italic"
            }`}
          >
            {name}
          </h3>

          {/* Post Title */}
          <div className="mt-1 flex justify-center w-full px-2">
            <Badge
              variant="outline"
              title={postTitle}
              className="max-w-[240px] text-[11px] sm:text-xs font-medium border-(--border-color) bg-(--bg-app)"
            >
              <span className="truncate block max-w-full">{postTitle}</span>
            </Badge>
          </div>

          {/* Divider Line */}
          <Separator className="my-2.5 w-3/4" />

          {/* Session / Status */}
          <p className="text-xs font-medium text-(--text-muted)">
            {isAssigned
              ? session
                ? `Session: ${session}`
                : "Session: 2022-23"
              : "No member currently assigned"}
          </p>
        </div>
      </div>

      {/* Assign / Replace Member Modal - Loaded strictly on demand for Admins */}
      {isAdmin && committeeId && isAssignReplaceModalOpen && (
        <AssignReplaceMemberModal
          isOpen={isAssignReplaceModalOpen}
          onClose={() => setIsAssignReplaceModalOpen(false)}
          committeeId={committeeId}
          postId={post.postId}
          postTitle={postTitle}
          currentUser={
            isAssigned && assignedUser?.userId
              ? {
                  userId: assignedUser.userId,
                  name: assignedUser.name || "Member",
                  email: assignedUser.email,
                  image: assignedUser.image,
                }
              : null
          }
          onSuccess={handleActionSuccess}
        />
      )}

      {/* Delete / Remove Confirmation Modal - Loaded strictly on demand for Admins */}
      {isAdmin && committeeId && isDeleteModalOpen && (
        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          itemTitle={deleteTitle}
          itemType={deleteItemType}
          apiEndpoint={deleteEndpoint}
          warningMessage={deleteWarning}
          onSuccess={handleActionSuccess}
        />
      )}
    </>
  );
}
