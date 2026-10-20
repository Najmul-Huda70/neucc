"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { Download, Save, Eye, Edit3, FileText } from "lucide-react";
import Button from "@/components/ui/Button";
import NoticeEditor from "./NoticeEditor";
import NoticePreview from "./NoticePreview";

interface Category {
  id: string;
  name: string;
  shortName: string;
}

interface Member {
  userId: string;
  name: string;
  postTitle: string;
  signature?: string | null;
}

export interface NoticeFormData {
  shortName: string;
  subject: string;
  content: string;
  onulipi: string;
  isApproved: boolean;
  approvalText: string;
  signatoryName: string;
  signatoryRole: string;
  signatorySignature: string | null;
}

interface NoticeFormProps {
  categories: Category[];
  committeeMembers: Member[];
  committeeYear?: number;
}

export default function NoticeForm({ categories, committeeMembers, committeeYear = new Date().getFullYear() }: NoticeFormProps) {
  const router = useRouter();
  const [downloading, setDownloading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const [formData, setFormData] = useState<NoticeFormData>({
    shortName: categories[0]?.shortName || "GA",
    subject: "",
    content: "",
    onulipi: "",
    isApproved: false,
    approvalText: "",
    signatoryName: committeeMembers[0]?.name || "",
    signatoryRole: committeeMembers[0]?.postTitle || "General Secretary",
    signatorySignature: committeeMembers[0]?.signature || null,
  });

  const handleMemberSelect = (selectedEmail: string) => {
    const member = committeeMembers.find((m) => m.userId === selectedEmail);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        signatoryName: member.name,
        signatoryRole: member.postTitle,
        signatorySignature: member.signature || null, 
      }));
    }
  };

  // ১. ড্রাফট PDF ডাউনলোড
  const handleDownloadPdf = async () => {
    if (!formData.subject || !formData.content) {
      toast.error("Please fill in the subject and notice content first.");
      return;
    }

    try {
      setDownloading(true);
      const response = await fetch("/api/notices/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticeNo: `NEU-CSE-CC/${formData.shortName}/${committeeYear}/DRAFT`,
          shortName: formData.shortName,
          committeeYear: committeeYear,
          subject: formData.subject,
          content: formData.content,
          onulipi: formData.onulipi,
          isApproved: formData.isApproved,
          approvalText: formData.approvalText,
          signatoryName: formData.signatoryName,
          signatoryRole: formData.signatoryRole,
          signatorySignature: formData.signatorySignature,
          date: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
          })
        }),
      });

      if (!response.ok) throw new Error("Failed to generate PDF");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Notice_Draft_${formData.shortName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success("Draft PDF downloaded!");
    } catch {
      toast.error("Error generating draft PDF");
    } finally {
      setDownloading(false);
    }
  };

  // ২. সেভ এবং পাবলিশ
  const handleSaveAndPublish = async () => {
    if (!formData.subject || !formData.content) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);
      const pdfRes = await fetch("/api/notices/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticeNo: `NEU-CSE-CC/${formData.shortName}/${committeeYear}/AUTO`,
          shortName: formData.shortName,
          committeeYear: committeeYear,
          subject: formData.subject,
          content: formData.content,
          onulipi: formData.onulipi,
          isApproved: formData.isApproved,
          approvalText: formData.approvalText,
          signatoryName: formData.signatoryName,
          signatoryRole: formData.signatoryRole,
          signatorySignature: formData.signatorySignature,
          date: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
          })
        }),
      });

      if (!pdfRes.ok) throw new Error("PDF Generation failed");
      const pdfBlob = await pdfRes.blob();

      const bodyData = new FormData();
      bodyData.append("file", pdfBlob, `Notice_${formData.shortName}.pdf`);
      bodyData.append("subject", formData.subject);
      bodyData.append("content", formData.content);
      bodyData.append("shortName", formData.shortName);

      const saveRes = await fetch("/api/notices", {
        method: "POST",
        body: bodyData,
      });

      const json = await saveRes.json();

      if (saveRes.ok && json.success) {
        toast.success("Notice Published and saved successfully!");
        router.push("/dashboard/notice");
      } else {
        toast.error(json.error || "Failed to publish notice.");
      }
    } catch {
      toast.error("An error occurred during publishing.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" />

      {/* Header Title + Action Buttons */}
      <div className="flex flex-row items-center justify-between gap-4 pb-4 whitespace-nowrap overflow-x-auto">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-(--text-primary) flex items-center gap-2">
            <FileText className="text-(--btn-primary-bg)" size={24} />
            {isPreviewMode ? "Official Notice Preview" : "Create Notice"}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isPreviewMode ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPreviewMode(false)}
            >
              <Edit3 size={15} /> Edit
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setIsPreviewMode(true)}
            >
              <Eye size={15} /> Preview
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            isLoading={downloading}
          >
            <Download size={15} /> Draft Download
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleSaveAndPublish}
            isLoading={saving}
          >
            <Save size={15} /> Save & Publish
          </Button>
        </div>
      </div>

      {/* CONDITIONAL VIEW SWITCHING */}
      {!isPreviewMode ? (
        <NoticeEditor
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          committeeMembers={committeeMembers}
          onMemberSelect={handleMemberSelect}
        />
      ) : (
        <NoticePreview
          formData={formData}
          committeeYear={committeeYear}
        />
      )}
    </div>
  );
}