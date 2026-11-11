"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import DeleteConfirmationModal from "@/components/ui/modal/DeleteConfirmationModal";
import { Post, Role } from "@/lib/types";

interface MemberCardProps {
  post: Post;
  role?: Role | string;
  committeeId?: string;
  onDeleteSuccess?: () => void;
}

export default function MemberCard({
  post,
  role,
  committeeId,
  onDeleteSuccess,
}: MemberCardProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Extract assigned user from UserPost relation array
  const assignedUser = post.user_posts?.[0]?.user;
  const name = assignedUser?.name || "Unassigned";
  const postTitle = post.postTitle;
  const session = assignedUser?.session;
  const userId = assignedUser?.userId;

  const isAdmin = String(role || "").toUpperCase() === "ADMIN";

  // Check if a member is currently assigned to this post
  const isAssigned = Boolean(userId);

  // If member is assigned: remove member from post (post remains)
  // If post is unassigned: permanently delete the post itself!
  const deleteEndpoint = isAssigned
    ? `/api/committees/member?committeeId=${committeeId}&postId=${post.postId}&userId=${userId}`
    : `/api/committees/post?postId=${post.postId}`;

  const deleteTitle = isAssigned ? name : postTitle;
  const deleteItemType = isAssigned ? "Committee Member" : "Post";
  const deleteWarning = isAssigned
    ? `This will remove ${name} from the post "${postTitle}". The post itself will remain in this committee.`
    : `This will permanently delete the unassigned post "${postTitle}" from this committee.`;

  return (
    <>
      <div className="group relative flex flex-col w-full max-w-xs h-90 mx-auto overflow-hidden rounded-lg border border-(--border-color) bg-(--card-bg) shadow-2xs hover:shadow-md hover:border-(--btn-primary-bg)/40 transition-all duration-200">
        {/* Admin Delete Action Button (Visible when role === "ADMIN") */}
        {isAdmin && committeeId && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsDeleteModalOpen(true);
            }}
            aria-label={`Delete ${deleteTitle}`}
            title={`Delete ${deleteTitle}`}
            className="absolute top-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white shadow-md hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        )}

        {/* 1. Image Container: Takes all remaining space */}
        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-(--stat-card-bg)">
          {assignedUser?.image ? (
            <img
              src={assignedUser.image}
              alt={name}
              className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full select-none items-center justify-center bg-(--stat-card-bg) text-(--text-muted)">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-(--card-bg) border border-(--border-color) text-3xl sm:text-4xl font-extrabold text-(--text-secondary) shadow-inner">
                {name ? name.charAt(0).toUpperCase() : "U"}
              </div>
            </div>
          )}
        </div>

        {/* 2. Footer Details: Fixed at bottom */}
        <div className="shrink-0 flex flex-col items-center justify-center p-4 text-center border-t border-(--border-color)/50 bg-(--card-bg)">
          {/* Name */}
          <h3 className="line-clamp-1 w-full text-base font-bold text-(--text-primary) sm:text-lg">
            {name}
          </h3>

          {/* Post Title */}
          <p className="line-clamp-1 mt-1 w-full text-xs font-medium text-(--text-secondary) sm:text-sm">
            {postTitle}
          </p>

          {/* Divider Line */}
          <div className="my-2.5 w-3/4 border-t border-(--border-color)" />

          {/* Session */}
          <p className="text-xs font-medium text-(--text-muted)">
            {session ? `Session: ${session}` : "Session: 2022-23"}
          </p>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isAdmin && committeeId && (
        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          itemTitle={deleteTitle}
          itemType={deleteItemType}
          apiEndpoint={deleteEndpoint}
          warningMessage={deleteWarning}
          onSuccess={onDeleteSuccess}
        />
      )}
    </>
  );
}
