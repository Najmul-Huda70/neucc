"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "@/components/ui/modal/Modal";
import { Role } from "@/lib/types";
import { UserRow } from "./UsersTable";
import { CommitteeOption } from "./CreateUserModal";

interface RoleChangeModalProps {
  isOpen: boolean;
  user: UserRow | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    role: Role;
    committeeId?: string;
    postMode?: "new" | "existing";
    existingPostId?: string;
    newPostTitle?: string;
    confirmRemovePost?: boolean;
  }) => void;
}

const ROLES_REQUIRING_POST: Role[] = ["ADMIN", "MODERATOR"];

export default function RoleChangeModal({
  isOpen,
  user,
  loading,
  onClose,
  onSubmit,
}: RoleChangeModalProps) {
  const [role, setRole] = useState<Role>("MEMBER");
  const [committees, setCommittees] = useState<CommitteeOption[]>([]);
  const [selectedCommitteeKey, setSelectedCommitteeKey] = useState(""); // Composite key: "TYPE|YEAR"
  const [postMode, setPostMode] = useState<"new" | "existing">("new");
  const [existingPostTitle, setExistingPostTitle] = useState("");
  const [newPostTitle, setNewPostTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;

    setRole((user.role as Role) || "MEMBER");
    setSelectedCommitteeKey("");
    setExistingPostTitle("");
    setNewPostTitle("");
    setPostMode("new");
    setError(null);

    fetch("/api/committees")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          const active = json.data.filter(
            (c: CommitteeOption) => c.status === "ACTIVE"
          );
          setCommittees(active);
        }
      })
      .catch(() => {});
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  // Normalizing posts from both `posts` or `user_posts` properties
  const userPosts = user
    ? user.posts && user.posts.length > 0
      ? user.posts.map((p) => ({ postId: p.postId, title: p.postTitle }))
      : user.user_posts && user.user_posts.length > 0
      ? user.user_posts.map((p) => ({
          postId: p.postId,
          title: p.post?.postTitle || "Post",
        }))
      : []
    : [];

  const requiresPost = ROLES_REQUIRING_POST.includes(role);
  const hasExistingPost = userPosts.length > 0;
  const needsNewAssignment = requiresPost && !hasExistingPost;
  const willRemovePost = !requiresPost && hasExistingPost;

  // Selected Committee extraction using type & year
  const [selectedType, selectedYearStr] = selectedCommitteeKey.split("|");
  const selectedYear = selectedYearStr ? parseInt(selectedYearStr, 10) : null;

  const selectedCommittee = committees.find(
    (c) => c.type === selectedType && c.year === selectedYear
  );

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) return;
    setError(null);

    if (role === user.role) {
      return setError("Select a different role to continue.");
    }

    if (needsNewAssignment) {
      if (!selectedCommitteeKey) return setError("Select a committee.");
      if (postMode === "new" && !newPostTitle.trim()) {
        return setError("Enter a post title.");
      }
      if (postMode === "existing" && !existingPostTitle) {
        return setError("Select a post to reassign.");
      }
    }

    let realCommitteeId = "";
    let realExistingPostId = "";

    if (needsNewAssignment && selectedType && selectedYear) {
      try {
        const lookupRes = await fetch(
          `/api/committees/lookup?type=${selectedType}&year=${selectedYear}`
        );
        const lookupData = await lookupRes.json();

        if (!lookupRes.ok || !lookupData.committeeId) {
          return setError("Could not find database ID for selected committee.");
        }
        realCommitteeId = lookupData.committeeId;

        if (postMode === "existing" && existingPostTitle) {
          const matchedPost = lookupData.posts?.find(
            (p: { postId: string; postTitle: string }) =>
              p.postTitle === existingPostTitle
          );
          if (matchedPost) {
            realExistingPostId = matchedPost.postId;
          }
        }
      } catch {
        return setError("Failed to verify committee details.");
      }
    }

    onSubmit({
      role,
      ...(needsNewAssignment && {
        committeeId: realCommitteeId,
        postMode,
        existingPostId: postMode === "existing" ? realExistingPostId : undefined,
        newPostTitle: postMode === "new" ? newPostTitle.trim() : undefined,
      }),
      ...(willRemovePost && { confirmRemovePost: true }),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Role"
      description={`Updating role for ${user.name}`}
      maxWidth="md"
      errorMessage={error}
      isLoading={loading}
      onSubmit={handleSubmit}
      showFooter={true}
      submitText={loading ? "Saving..." : "Save Role"}
      cancelText="Cancel"
      submitVariant="primary"
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        <div>
          <label className="block text-xs font-semibold text-(--text-primary) mb-1.5">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) text-(--text-primary) p-2.5 text-xs font-medium focus:border-(--btn-primary-bg) focus:outline-hidden cursor-pointer"
          >
            <option value="MEMBER">Member</option>
            <option value="MODERATOR">Moderator</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        <AnimatePresence mode="wait">
          {needsNewAssignment && (
            <motion.div
              key="post-assign"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-3 overflow-hidden rounded-xl border border-(--btn-primary-bg)/30 bg-(--badge-bg) p-3.5"
            >
              <p className="text-[11px] font-semibold text-(--btn-primary-bg)">
                Required — {role === "ADMIN" ? "Admin" : "Moderator"} accounts must hold a committee post
              </p>

              <div>
                <label className="block text-xs font-semibold text-(--text-primary) mb-1">
                  Committee
                </label>
                <select
                  value={selectedCommitteeKey}
                  onChange={(e) => {
                    setSelectedCommitteeKey(e.target.value);
                    setExistingPostTitle("");
                  }}
                  className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) text-(--text-primary) p-2.5 text-xs font-medium focus:border-(--btn-primary-bg) focus:outline-hidden cursor-pointer"
                >
                  <option value="">Select a committee</option>
                  {committees.map((c) => {
                    const key = `${c.type}|${c.year}`;
                    return (
                      <option key={key} value={key}>
                        {`The ${c.type} Committee-${c.year}`}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex gap-4 text-xs font-medium text-(--text-primary) pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rolePostMode"
                    checked={postMode === "new"}
                    onChange={() => setPostMode("new")}
                    className="accent-(--btn-primary-bg)"
                  />
                  Create new post
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rolePostMode"
                    checked={postMode === "existing"}
                    onChange={() => setPostMode("existing")}
                    className="accent-(--btn-primary-bg)"
                  />
                  Assign existing post
                </label>
              </div>

              {postMode === "new" ? (
                <input
                  type="text"
                  placeholder="e.g. Vice President"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) text-(--text-primary) p-2.5 text-xs font-medium focus:border-(--btn-primary-bg) focus:outline-hidden"
                />
              ) : (
                <select
                  value={existingPostTitle}
                  onChange={(e) => setExistingPostTitle(e.target.value)}
                  className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) text-(--text-primary) p-2.5 text-xs font-medium focus:border-(--btn-primary-bg) focus:outline-hidden cursor-pointer"
                >
                  <option value="">Select a post to reassign</option>
                  {selectedCommittee?.posts?.map((p, idx) => {
                    const currentUser =
                      p.user_posts?.[0]?.user?.name || "Unassigned";
                    return (
                      <option key={idx} value={p.postTitle}>
                        {p.postTitle} (currently: {currentUser})
                      </option>
                    );
                  })}
                </select>
              )}
            </motion.div>
          )}

          {willRemovePost && (
            <motion.div
              key="post-remove"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden rounded-xl border border-(--text-important)/30 bg-(--text-important)/10 p-3 text-xs font-medium text-(--text-important)"
            >
              Switching to Member will remove {user.name}&apos;s current post
              {userPosts.length > 1 ? "s" : ""}:{" "}
              {userPosts.map((p) => p.title).join(", ")}.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  );
}
