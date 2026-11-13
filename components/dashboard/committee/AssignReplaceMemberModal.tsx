"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Input,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
} from "@/components/ui";
import { Check, CheckCircle2, Search, Shield, UserCheck, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Role } from "@/lib/types";

export interface ActiveMemberItem {
  userId: string;
  name: string;
  email: string;
  role: string;
  session?: string | null;
  image?: string | null;
  assignedPostId?: string | null;
  assignedPostTitle?: string | null;
  isAssignedInThisCommittee?: boolean;
}

interface AssignReplaceMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  committeeId: string;
  postId: string;
  postTitle: string;
  currentUser?: {
    userId: string;
    name: string;
    email?: string;
    image?: string | null;
  } | null;
  onSuccess?: () => void;
}

export default function AssignReplaceMemberModal({
  isOpen,
  onClose,
  committeeId,
  postId,
  postTitle,
  currentUser,
  onSuccess,
}: AssignReplaceMemberModalProps) {
  const isReplacing = Boolean(currentUser?.userId);

  const [members, setMembers] = useState<ActiveMemberItem[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>("MODERATOR");
  const [searchTerm, setSearchTerm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch active members on modal open
  useEffect(() => {
    if (!isOpen) {
      setSelectedUserId(null);
      setSelectedRole("MODERATOR");
      setSearchTerm("");
      return;
    }

    async function fetchMembers() {
      try {
        setLoadingMembers(true);
        const res = await fetch(`/api/committees/member?committeeId=${committeeId}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setMembers(json.data);
        } else {
          toast.error(json.error || "Failed to load active members");
        }
      } catch (err) {
        console.error("Error fetching active members:", err);
        toast.error("Failed to load active members");
      } finally {
        setLoadingMembers(false);
      }
    }

    fetchMembers();
  }, [isOpen, committeeId]);

  // Filter members based on search
  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) return members;
    const query = searchTerm.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.userId.toLowerCase().includes(query) ||
        m.email.toLowerCase().includes(query)
    );
  }, [members, searchTerm]);

  // Selected member object
  const selectedMember = useMemo(
    () => members.find((m) => m.userId === selectedUserId) || null,
    [members, selectedUserId]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      toast.error("Please select a member to proceed");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/committees/member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          committeeId,
          postId,
          userId: selectedUserId,
          oldUserId: currentUser?.userId,
          role: selectedRole,
        }),
      });

      const json = await res.json();

      if (json.success) {
        toast.success(
          isReplacing
            ? "Member replaced successfully!"
            : "Member assigned successfully!"
        );
        onClose();
        onSuccess?.();
      } else {
        toast.error(json.error || "Failed to update committee member");
      }
    } catch (err) {
      console.error("Error updating committee member:", err);
      toast.error("An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle = isReplacing ? "Replace Committee Member" : "Assign Member to Post";
  const modalDesc = isReplacing
    ? `Select an active member to replace ${currentUser?.name} in "${postTitle}".`
    : `Select an active member to assign to the vacant post "${postTitle}".`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      description={modalDesc}
      maxWidth="md"
      isLoading={submitting}
      showFooter={false}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Current Member Info if replacing */}
        {isReplacing && currentUser && (
          <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg border border-(--border-color) bg-(--bg-app)">
            <Avatar className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 border border-(--border-color)">
              {currentUser.image && (
                <AvatarImage src={currentUser.image} alt={currentUser.name} />
              )}
              <AvatarFallback className="bg-(--card-bg) text-xs font-bold">
                {currentUser.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-(--text-muted)">
                Current Assignee
              </span>
              <p className="text-xs font-bold text-(--text-primary) truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-(--text-secondary) truncate">
                Position: {postTitle}
              </p>
            </div>
            <Badge variant="outline" className="text-[10px] shrink-0">
              Will be Replaced
            </Badge>
          </div>
        )}

        {/* Member Search Bar */}
        <div>
          <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
            Search Active Members
          </label>
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-(--text-muted)"
            />
            <Input
              type="text"
              placeholder="Search by name, student ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs"
              autoFocus
            />
          </div>
        </div>

        {/* Members List */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-(--text-muted) px-1">
            <span>Available Active Members</span>
            <span>{filteredMembers.length} found</span>
          </div>

          <div className="max-h-40 sm:max-h-48 overflow-y-auto rounded-lg border border-(--border-color) bg-(--bg-app) divide-y divide-(--border-color)/60">
            {loadingMembers ? (
              <div className="flex items-center justify-center p-6 gap-2 text-xs text-(--text-muted)">
                <Spinner size="sm" />
                <span>Loading club members...</span>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="p-6 text-center text-xs text-(--text-muted)">
                No active members match your search.
              </div>
            ) : (
              filteredMembers.map((m) => {
                const isCurrent = m.userId === currentUser?.userId;
                const isSelected = m.userId === selectedUserId;
                const isAlreadyAssigned =
                  m.isAssignedInThisCommittee && !isCurrent;

                const isDisabled = isCurrent || isAlreadyAssigned;

                return (
                  <button
                    key={m.userId}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      setSelectedUserId(m.userId);
                      if (m.role === "ADMIN" || m.role === "MODERATOR") {
                        setSelectedRole(m.role as Role);
                      } else {
                        setSelectedRole("MODERATOR");
                      }
                    }}
                    className={`w-full flex items-center justify-between p-2 sm:p-2.5 text-left text-xs transition cursor-pointer ${
                      isSelected
                        ? "bg-(--btn-primary-bg)/15 text-(--text-primary) font-semibold"
                        : isDisabled
                        ? "opacity-50 bg-(--stat-card-bg)/30 cursor-not-allowed"
                        : "hover:bg-(--card-bg) text-(--text-primary)"
                    }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                      <Avatar className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 border border-(--border-color)">
                        {m.image && (
                          <AvatarImage src={m.image} alt={m.name} />
                        )}
                        <AvatarFallback className="bg-(--card-bg) text-xs font-bold">
                          {m.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold truncate max-w-[120px] sm:max-w-none">
                            {m.name}
                          </span>
                          <span className="text-[10px] text-(--text-muted) font-mono">
                            ({m.userId})
                          </span>
                        </div>
                        <p className="text-[11px] text-(--text-muted) truncate">
                          {m.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2">
                      {isCurrent ? (
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          Current Member
                        </Badge>
                      ) : isAlreadyAssigned ? (
                        <Badge
                          variant="warning"
                          className="text-[10px] max-w-[100px] sm:max-w-[130px] shrink-0"
                          title={`Assigned to ${m.assignedPostTitle}`}
                        >
                          <span className="truncate block max-w-full">
                            {m.assignedPostTitle || "Assigned"}
                          </span>
                        </Badge>
                      ) : isSelected ? (
                        <div className="flex items-center gap-1 text-(--btn-primary-bg) font-bold text-xs shrink-0">
                          <Check size={14} />
                          <span>Selected</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-(--text-muted) shrink-0">
                          {m.role}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Member Preview Card */}
        {selectedMember && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border border-(--btn-primary-bg)/40 bg-(--btn-primary-bg)/5 p-2.5 sm:p-3 gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 border border-(--btn-primary-bg)/40">
                  {selectedMember.image && (
                    <AvatarImage
                      src={selectedMember.image}
                      alt={selectedMember.name}
                    />
                  )}
                  <AvatarFallback className="bg-(--card-bg) text-xs sm:text-sm font-bold text-(--text-primary)">
                    {selectedMember.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="truncate text-xs font-bold text-(--text-primary)">
                      {selectedMember.name}
                    </p>
                    <Badge
                      variant="success"
                      className="gap-1 px-1.5 py-0.5 text-[9px] font-semibold shrink-0"
                    >
                      <CheckCircle2 size={10} />
                      Ready to Assign
                    </Badge>
                  </div>
                  <p className="truncate text-[11px] text-(--text-muted)">
                    {selectedMember.email} ({selectedMember.userId})
                  </p>
                </div>
              </div>
            </div>

            {/* System Role Selection (ADMIN / MODERATOR) */}
            <div className="p-3 rounded-lg border border-(--border-color) bg-(--bg-app) space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-xs font-semibold text-(--text-primary) flex items-center gap-1.5">
                  <Shield size={14} className="text-(--btn-primary-bg) shrink-0" />
                  <span>Assign System Role</span>
                </label>
                <span className="text-[10px] text-(--text-muted)">
                  Current Role:{" "}
                  <strong className="text-(--text-secondary) font-bold">
                    {selectedMember.role}
                  </strong>
                </span>
              </div>
              <p className="text-[11px] text-(--text-muted) leading-relaxed">
                Select the administrative permission level for this member in the club dashboard:
              </p>
              <Select
                value={selectedRole}
                onValueChange={(val) => setSelectedRole(val as Role)}
              >
                <SelectTrigger className="w-full bg-(--card-bg) text-xs">
                  <SelectValue placeholder="Select system role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MODERATOR">
                    MODERATOR — Manage events, notices & content
                  </SelectItem>
                  <SelectItem value="ADMIN">
                    ADMIN — Full administrative control
                  </SelectItem>
                  <SelectItem value="MEMBER">
                    MEMBER — Regular club member
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Modal Action Buttons */}
        <div className="sticky bottom-0 -mx-1 -mb-1 px-1 pt-3 pb-1 bg-(--card-bg) flex items-center justify-end gap-2 border-t border-(--border-color) mt-4 z-10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer whitespace-nowrap"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={submitting}
            disabled={!selectedUserId || submitting}
            className="cursor-pointer whitespace-nowrap"
          >
            {!submitting && <UserCheck size={14} className="mr-1.5" />}
            <span>{isReplacing ? "Confirm Replacement" : "Assign Member"}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
