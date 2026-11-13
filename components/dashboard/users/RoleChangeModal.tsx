"use client";
import {
  Input,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from "@/components/ui";

import { useEffect, useState } from "react";
import { Role } from "@/lib/types";
import { UserRow } from "./table/UsersTable";

export interface CommitteePost {
  postId?: string;
  postTitle: string;
  user_posts?: {
    user?: {
      name?: string;
    };
  }[];
}

export interface CommitteeOption {
  committeeId?: string;
  type: string;
  year: number;
  status: string;
  posts: CommitteePost[];
}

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
  const currentRole = (user?.role as Role) || "MEMBER";
  const [role, setRole] = useState<Role>(currentRole);
  const [committees, setCommittees] = useState<CommitteeOption[]>([]);
  const [selectedCommitteeKey, setSelectedCommitteeKey] = useState(""); // Composite key: "TYPE|YEAR"
  const [postMode, setPostMode] = useState<"new" | "existing">("new");
  const [existingPostTitle, setExistingPostTitle] = useState("");
  const [newPostTitle, setNewPostTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !user) return;

    const initialRole = (user.role as Role) || "MEMBER";
    setRole(initialRole);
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

  const isCurrentRole = role === currentRole;
  const isCommitteeIncomplete =
    needsNewAssignment &&
    (!selectedCommitteeKey ||
      (postMode === "new" ? !newPostTitle.trim() : !existingPostTitle));

  const isSubmitDisabled = isCurrentRole || isCommitteeIncomplete || !!loading;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) return;
    setError(null);

    if (role === currentRole) {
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
      cancelText="Cancel"
      submitText={loading ? "Saving..." : "Change Role"}
      submitVariant="primary"
      isSubmitDisabled={isSubmitDisabled}
    >
      <div className="space-y-3">
        {/* Role Select */}
        <div>
          <label className="block text-xs font-semibold text-(--text-primary) mb-1.5">
            Select Role
          </label>
          <Select
            value={role}
            onValueChange={(val) => {
              setRole(val as Role);
              setError(null);
            }}
          >
            <SelectTrigger className="w-full bg-(--bg-app)">
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MEMBER" disabled={currentRole === "MEMBER"}>
                Member {currentRole === "MEMBER" ? "(Current Role)" : ""}
              </SelectItem>
              <SelectItem value="MODERATOR" disabled={currentRole === "MODERATOR"}>
                Moderator {currentRole === "MODERATOR" ? "(Current Role)" : ""}
              </SelectItem>
              <SelectItem value="ADMIN" disabled={currentRole === "ADMIN"}>
                Admin {currentRole === "ADMIN" ? "(Current Role)" : ""}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Single Border Info & Assignment Box (No Double Border) */}
        <div className="rounded-md border border-(--border-color) bg-(--bg-app) p-3 space-y-2.5">
          {isCurrentRole ? (
            <div className="text-xs text-(--text-muted) leading-relaxed">
              Currently assigned as{" "}
              <strong className="text-(--text-primary)">{currentRole}</strong>.
              Select a different role from the dropdown above to update access
              permissions.
            </div>
          ) : role === "ADMIN" ? (
            <div className="space-y-2">
              <div className="text-xs leading-relaxed text-(--text-primary)">
                <strong className="text-(--btn-primary-bg)">Admin Role:</strong>{" "}
                Grants full administrative access to manage users, committees,
                events, announcements, and system settings.
              </div>
              {hasExistingPost ? (
                <div className="text-[11px] leading-relaxed text-emerald-800 font-medium">
                  ✓ User already holds{" "}
                  <strong>{userPosts.map((p) => p.title).join(", ")}</strong>,
                  which satisfies the committee post requirement.
                </div>
              ) : (
                <div className="text-[11px] leading-relaxed text-(--text-muted)">
                  Admin accounts must hold a committee post. Please assign a
                  committee and post below:
                </div>
              )}
            </div>
          ) : role === "MODERATOR" ? (
            <div className="space-y-2">
              <div className="text-xs leading-relaxed text-(--text-primary)">
                <strong className="text-amber-800">
                  Moderator Role:
                </strong>{" "}
                Grants moderation privileges to manage club events, verify
                member activities, and publish posts.
              </div>
              {hasExistingPost ? (
                <div className="text-[11px] leading-relaxed text-emerald-800 font-medium">
                  ✓ User already holds{" "}
                  <strong>{userPosts.map((p) => p.title).join(", ")}</strong>,
                  which satisfies the committee post requirement.
                </div>
              ) : (
                <div className="text-[11px] leading-relaxed text-(--text-muted)">
                  Moderator accounts must hold a committee post. Please assign a
                  committee and post below:
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs leading-relaxed text-(--text-primary)">
                <strong className="text-(--text-primary)">Member Role:</strong>{" "}
                Standard membership privileges for club members.
              </div>
              {willRemovePost ? (
                <div className="text-[11px] leading-relaxed text-(--text-important) font-medium">
                  Switching to Member will remove {user.name}&apos;s current post
                  {userPosts.length > 1 ? "s" : ""}:{" "}
                  <strong>{userPosts.map((p) => p.title).join(", ")}</strong>.
                </div>
              ) : (
                <div className="text-[11px] leading-relaxed text-(--text-muted)">
                  Account will operate with regular club member permissions.
                </div>
              )}
            </div>
          )}

          {/* Committee Post Linking */}
          {needsNewAssignment && (
            <div className="space-y-3 pt-1">
              <Separator className="my-2.5" />
              <div>
                <label className="block text-xs font-semibold text-(--text-primary) mb-1">
                  Committee
                </label>
                <Select
                  value={selectedCommitteeKey}
                  onValueChange={(val) => {
                    setSelectedCommitteeKey(val);
                    setExistingPostTitle("");
                  }}
                >
                  <SelectTrigger className="w-full bg-(--card-bg)">
                    <SelectValue placeholder="Select a committee" />
                  </SelectTrigger>
                  <SelectContent>
                    {committees.map((c) => {
                      const key = `${c.type}|${c.year}`;
                      return (
                        <SelectItem key={key} value={key}>
                          {`The ${c.type} Committee-${c.year}`}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-4 text-xs font-medium text-(--text-primary) pt-0.5">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rolePostMode"
                    checked={postMode === "new"}
                    onChange={() => setPostMode("new")}
                    className="accent-(--btn-primary-bg) cursor-pointer"
                  />
                  Create new post
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rolePostMode"
                    checked={postMode === "existing"}
                    onChange={() => setPostMode("existing")}
                    className="accent-(--btn-primary-bg) cursor-pointer"
                  />
                  Assign existing post
                </label>
              </div>

              {postMode === "new" ? (
                <div>
                  <Input
                    type="text"
                    placeholder="e.g. Vice President"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                  />
                </div>
              ) : (
                <div>
                  <Select
                    value={existingPostTitle}
                    onValueChange={(val) => setExistingPostTitle(val)}
                  >
                    <SelectTrigger className="w-full bg-(--card-bg)">
                      <SelectValue placeholder="Select a post to reassign" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedCommittee?.posts?.map((p, idx) => {
                        const currentUser =
                          p.user_posts?.[0]?.user?.name || "Unassigned";
                        return (
                          <SelectItem key={idx} value={p.postTitle}>
                            {p.postTitle} (currently: {currentUser})
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
