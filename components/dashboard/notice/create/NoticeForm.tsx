"use client";
import {
  Button,
} from "@/components/ui";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { Download, Save, Eye, Edit3, FileText } from "lucide-react";
import NoticeEditor from "./NoticeEditor";
import NoticePreview from "./NoticePreview";
import PageHeader from "@/components/dashboard/PageHeader";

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
    noticeNo: "01",
    shortName: categories[0]?.shortName || "GA",
    subject: "",
    content: "",
    onulipi: "",
    isApproved: false,
    approvalText: "",
    signatoryId: committeeMembers[0]?.userId || "", // ⭐️ ডিফল্ট Signatory ID
    signatoryName: committeeMembers[0]?.name || "",
    signatoryRole: committeeMembers[0]?.postTitle || "General Secretary",
    signatorySignature: committeeMembers[0]?.signature || null,
  });

  const handleMemberSelect = (selectedUserId: string) => {
    const member = committeeMembers.find((m) => m.userId === selectedUserId);
    if (member) {
      setFormData((prev) => ({
        ...prev,
        signatoryId: member.userId,
        signatoryName: member.name,
        signatoryRole: member.postTitle,
        signatorySignature: member.signature || null, 
      }));
    }
  };

  // Draft PDF Download Handler
  const handleDownloadPdf = async () => {
    if (!formData.subject || !formData.content) {
      toast.error("Please fill in the subject and notice content first.");
      return;
    }

    try {
      setDownloading(true);
      const fullSarokNo = `NEU-CSE-CC/${formData.shortName}/${committeeYear}/${formData.noticeNo || "01"}`;

      const response = await fetch("/api/notices/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticeNo: fullSarokNo,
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
            year: "numeric",
          }),
        }),
      });

      if (!response.ok) throw new Error("Failed to generate PDF");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Notice_Draft_${formData.shortName}_${formData.noticeNo}.pdf`;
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

  // Save Notice Handler
  const handleSave = async () => {
    if (!formData.subject || !formData.content || !formData.signatoryId) {
      toast.error("Please complete all required fields including Signatory.");
      return;
    }

    try {
      setSaving(true);
      const fullSarokNo = `NEU-CSE-CC/${formData.shortName}/${committeeYear}/${formData.noticeNo || "01"}`;

      // 1. Generate PDF
      const pdfRes = await fetch("/api/notices/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noticeNo: fullSarokNo,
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
            year: "numeric",
          }),
        }),
      });

      if (!pdfRes.ok) throw new Error("PDF Generation failed");
      const pdfBlob = await pdfRes.blob();

      // 2. Prepare FormData payload for API
      const bodyData = new FormData();
      bodyData.append("file", pdfBlob, `Notice_${formData.shortName}_${formData.noticeNo}.pdf`);
      bodyData.append("subject", formData.subject);
      bodyData.append("shortName", formData.shortName);
      bodyData.append("signatoryId", formData.signatoryId);
      console.log(bodyData);
      // 3. Post to Notice API
      const saveRes = await fetch("/api/notices", {
        method: "POST",
        body: bodyData,
      });

      const json = await saveRes.json();

      if (saveRes.ok && json.success) {
        toast.success("Notice saved successfully as draft!");
        router.push("/dashboard/notice");
      } else {
        toast.error(json.error || "Failed to save notice.");
      }
    } catch (error) {
      toast.error("An error occurred during saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="bottom-right" />

      {/* Header Title + Action Buttons */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FileText className="text-(--btn-primary-bg)" size={24} />
            <span>{isPreviewMode ? "Official Notice Preview" : "Create Notice"}</span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Notices", href: "/dashboard/notice" },
          { label: "Create Notice" },
        ]}
        action={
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
              onClick={handleSave}
              isLoading={saving}
            >
              <Save size={15} /> Save
            </Button>
          </div>
        }
      />

      {/* CONDITIONAL VIEW SWITCHING */}
      {!isPreviewMode ? (
        <NoticeEditor
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          committeeMembers={committeeMembers}
          committeeYear={committeeYear}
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