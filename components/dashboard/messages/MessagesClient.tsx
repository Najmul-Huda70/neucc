"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, AlertTriangle, MessageSquare } from "lucide-react";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Input,
  Modal,
  Spinner,
} from "@/components/ui";
import PageHeader from "@/components/dashboard/PageHeader";
import MessageCard from "@/components/ui/card/MessageCard";

interface Message {
  messageId: string;
  role: "CHAIRMAN" | "ADVISOR";
  name: string;
  designation: string;
  photoUrl: string | null;
  displayOrder: number;
  message: string;
  createdAt: string | Date;
}

export default function MessagesClient({ initialMessages }: { initialMessages: Message[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(initialMessages);

  // Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<Message | null>(null);
  const [confirmInputName, setConfirmInputName] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Separate Chairman and Advisors
  const chairmanMessage = messages.find((m) => m.role === "CHAIRMAN");
  const advisorMessages = messages
    .filter((m) => m.role === "ADVISOR")
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const handleEdit = (msg: Message) => {
    router.push(`/dashboard/messages/${msg.messageId}/edit`);
  };

  const handleOpenDelete = (msg: Message) => {
    setMessageToDelete(msg);
    setConfirmInputName("");
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!messageToDelete || confirmInputName !== messageToDelete.name) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/messages?messageId=${messageToDelete.messageId}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to delete message");

      toast.success("Message deleted successfully!");
      setMessages((prev) => prev.filter((m) => m.messageId !== messageToDelete.messageId));
      setDeleteModalOpen(false);
      setMessageToDelete(null);
      router.refresh();
    } catch (error: any) {
      console.error("Delete error:", error);
      toast.error(error.message || "Failed to delete message");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Standard Unified PageHeader */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Messages</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {messages.length}
            </span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Messages" },
        ]}
        action={
          <Button
            asChild
            variant="primary"
            size="sm"
            className="shrink-0 bg-(--btn-primary-bg) hover:bg-(--btn-primary-hover) text-(--btn-primary-text)"
          >
            <Link href="/dashboard/messages/create">
              <Plus size={16} className="mr-1.5" />
              <span>New Message</span>
            </Link>
          </Button>
        }
      />

      {messages.length === 0 ? (
        <Empty className="py-16 border-2 border-dashed border-(--border-color) rounded-2xl bg-(--card-bg)">
          <EmptyMedia variant="icon">
            <MessageSquare className="w-8 h-8 text-(--text-muted)" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No messages found</EmptyTitle>
            <EmptyDescription>
              Start by publishing official messages from the Chairperson or Faculty Advisors.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="mt-2 text-(--text-secondary) border-(--border-color) hover:bg-(--stat-card-bg)"
            >
              <Link href="/dashboard/messages/create">
                <Plus className="w-4 h-4 mr-1.5" />
                Create your first message
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="space-y-12">
          {/* Section 1: Message from Chairperson */}
          {chairmanMessage && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-(--text-primary) tracking-tight">
                  Messages from Our Chairperson
                </h2>
                <p className="text-xs sm:text-sm text-(--text-muted) font-medium">
                  A message from the Chairperson of the Department of CSE
                </p>
              </div>

              <div className="flex justify-center">
                <div className="w-full max-w-2xl">
                  <MessageCard
                    item={chairmanMessage}
                    onEdit={handleEdit}
                    onDelete={handleOpenDelete}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Messages from Our Advisors */}
          {advisorMessages.length > 0 && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-(--text-primary) tracking-tight">
                  Messages from Our Advisors
                </h2>
                <p className="text-xs sm:text-sm text-(--text-muted) font-medium">
                  Guidance and remarks from our esteemed faculty advisors
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-6">
                {advisorMessages.map((item) => (
                  <div
                    key={item.messageId}
                    className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] flex-grow max-w-md"
                  >
                    <MessageCard
                      item={item}
                      onEdit={handleEdit}
                      onDelete={handleOpenDelete}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && messageToDelete && (
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => !deleting && setDeleteModalOpen(false)}
          title="Delete Leadership Message"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-500/10 text-(--text-important) text-xs">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>
                This action is permanent and cannot be undone. The message will be removed from both public and internal views.
              </span>
            </div>

            <p className="text-xs text-(--text-muted)">
              To confirm deletion, please type the full name of the leader:
              <strong className="block text-(--text-primary) font-semibold mt-1">
                {messageToDelete.name}
              </strong>
            </p>

            <Input
              type="text"
              value={confirmInputName}
              onChange={(e) => setConfirmInputName(e.target.value)}
              placeholder="Type leader's full name to confirm"
              className="bg-(--input-bg) border-(--border-color)"
              disabled={deleting}
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteModalOpen(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={confirmInputName !== messageToDelete.name || deleting}
                className="bg-(--text-important) hover:bg-rose-700 text-white"
              >
                {deleting ? (
                  <>
                    <Spinner className="mr-1.5 h-3.5 w-3.5" />
                    Deleting...
                  </>
                ) : (
                  "Delete Permanently"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
