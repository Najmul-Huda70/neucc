"use client";

import { useEffect, useRef } from "react";
import { UserCheck } from "lucide-react";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from "@/components/ui";

interface Category {
  id: string;
  name: string;
  shortName: string;
}

interface Member {
  userId: string;
  name: string;
  postTitle: string;
}

export interface NoticeFormData {
  noticeNo: string;
  shortName: string;
  subject: string;
  content: string;
  onulipi: string;
  isApproved: boolean;
  approvalText: string;
  signatoryId: string; 
  signatoryName: string;
  signatoryRole: string;
  signatorySignature: string | null;
}

interface NoticeEditorProps {
  formData: NoticeFormData;
  setFormData: React.Dispatch<React.SetStateAction<NoticeFormData>>;
  categories: Category[];
  committeeMembers: Member[];
  committeeYear: number | string;
  onMemberSelect: (selectedUserId: string) => void;
}

export default function NoticeEditor({
  formData,
  setFormData,
  categories,
  committeeMembers,
  committeeYear,
  onMemberSelect,
}: NoticeEditorProps) {
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const onulipiRef = useRef<HTMLTextAreaElement>(null);
  const adjustHeight = (element: HTMLTextAreaElement | null) => {
    if (element) {
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }
  };
  useEffect(() => {
    adjustHeight(contentRef.current);
  }, [formData.content]);

  useEffect(() => {
    adjustHeight(onulipiRef.current);
  }, [formData.onulipi]);

  return (
    <div className="max-w-4xl mx-auto bg-(--card-bg) border border-(--border-color) rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-(--text-primary)">
          Notice Details Configuration
        </h3>
        <Separator />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Sarok Category Select */}
        <div>
          <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
            Sarok Category
          </label>
          <Select
            value={formData.shortName}
            onValueChange={(val) =>
              setFormData((prev) => ({ ...prev, shortName: val }))
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id || cat.shortName} value={cat.shortName}>
                  {cat.name} ({cat.shortName})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Notice Sequence Number Field */}
        <div>
          <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
            Notice No
          </label>
          <div className="flex items-center rounded-xl border border-(--border-color) bg-(--bg-app) overflow-hidden focus-within:ring-2 focus-within:ring-(--focus-ring)">
            <span className="px-3 py-2.5 text-xs font-mono text-(--text-secondary) bg-(--card-bg) border-r border-(--border-color) whitespace-nowrap select-none">
              NEU-CSE-CC/{formData.shortName}/{committeeYear}/
            </span>
            <input
              type="text"
              placeholder="01"
              value={formData.noticeNo}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, noticeNo: e.target.value }))
              }
              className="w-full bg-transparent px-3 py-2.5 text-xs font-mono font-bold text-(--text-primary) outline-none"
            />
          </div>
        </div>
      </div>

      {/* Subject Title */}
      <div>
        <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
          Subject Title
        </label>
        <Input
          type="text"
          placeholder="e.g. Executive Committee Meeting Notice"
          value={formData.subject}
          onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
        />
      </div>

      {/* Notice Body */}
      <div>
        <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
          Notice Body (Supports Markdown)
        </label>
        <textarea
          ref={contentRef}
          rows={6}
          placeholder="Write notice body content using Markdown or normal text..."
          value={formData.content}
          onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
          className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) p-4 text-xs font-mono text-(--text-primary) outline-none focus:ring-2 focus:ring-(--focus-ring) resize-none overflow-hidden min-h-[160px]"
        />
      </div>

      {/* Onulipi / Copy Section */}
      <div>
        <label className="block text-xs font-semibold mb-1 text-(--text-secondary) flex items-center gap-1.5">
          Copy for Kind Information and Necessary Action
        </label>
        <textarea
          ref={onulipiRef}
          rows={3}
          placeholder={`1. Advisor, NEU Computer Club\n2. Department Head, CSE Department`}
          value={formData.onulipi}
          onChange={(e) => setFormData((prev) => ({ ...prev, onulipi: e.target.value }))}
          className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) p-3 text-xs font-mono text-(--text-primary) outline-none focus:ring-2 focus:ring-(--focus-ring) resize-none overflow-hidden min-h-[80px]"
        />
      </div>

      {/* Approval Toggle */}
      <div className="p-4 rounded-xl border border-(--border-color) bg-(--bg-app) space-y-3">
        <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-(--text-primary)">
          <input
            type="checkbox"
            checked={formData.isApproved}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                isApproved: e.target.checked,
                approvalText: e.target.checked ? prev.approvalText || "With the approval of the President" : "",
              }))
            }
            className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
          />
          Is this notice approved by any authority?
        </label>

        {formData.isApproved && (
          <div className="pt-1">
            <label className="block text-[11px] font-semibold mb-1 text-(--text-secondary)">
              Approval Authority Statement
            </label>
            <Input
              type="text"
              placeholder="e.g. With the approval of the President"
              value={formData.approvalText}
              onChange={(e) => setFormData((prev) => ({ ...prev, approvalText: e.target.value }))}
            />
          </div>
        )}
      </div>

      {/* Dynamic Signatory Section */}
      <Separator />
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1 text-(--text-secondary) flex items-center gap-1.5">
            <UserCheck size={14} className="text-emerald-600" /> Select Signatory Member (Active Committee)
          </label>
          <Select
            value={formData.signatoryId}
            onValueChange={(val) => onMemberSelect(val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Member" />
            </SelectTrigger>
            <SelectContent>
              {committeeMembers.map((member) => (
                <SelectItem key={member.userId} value={member.userId}>
                  {member.name} — {member.postTitle}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}