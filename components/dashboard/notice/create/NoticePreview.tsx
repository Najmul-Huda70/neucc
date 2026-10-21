"use client";

import ReactMarkdown from "react-markdown";
import Image from "next/image";

interface NoticeFormData {
  noticeNo: string; // Sequence e.g., "01"
  shortName: string;
  subject: string;
  content: string;
  onulipi?: string;
  isApproved?: boolean;
  approvalText?: string;
  signatoryName: string;
  signatoryRole: string;
  signatorySignature?: string | null;
}

interface NoticePreviewProps {
  formData: NoticeFormData;
  committeeYear: number | string;
}

export default function NoticePreview({ formData, committeeYear }: NoticePreviewProps) {
  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="relative bg-white text-gray-900 p-10 sm:p-14 rounded-sm border border-gray-300 min-h-[840px] shadow-2xl flex flex-col justify-between text-xs transition-all overflow-hidden">

        {/* Center Watermark Logo */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          <div className="relative w-80 h-80 opacity-10">
            <Image
              src="/image/neucc.jpg"
              alt="Watermark Logo"
              fill
              className="object-contain"
              unoptimized
            />
          </div>
        </div>

        {/* MAIN BODY CONTENT */}
        <div className="relative z-10">
          {/* Official Document Pad Header */}
          <div className="border-b-2 border-gray-500 mb-2 flex items-center justify-between gap-4 text-center">
            {/* Left Side: Bengali Text */}
            <div className="text-left leading-tight space-y-0.5">
              <h3 className="font-bold text-gray-900 text-xs">কম্পিউটার ক্লাব</h3>
              <p className="text-[11px] text-gray-700">সিএসই বিভাগ</p>
              <p className="text-[11px] text-gray-700">নেত্রকোনা বিশ্ববিদ্যালয়</p>
              <p className="text-[10px] text-gray-600 font-medium">নেত্রকোনা- ২৪০০</p>
            </div>

            {/* Middle: University & Club Logos */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="relative w-16 h-14">
                <Image
                  src="/image/Logo-NeU-jpg.jpg"
                  alt="NEU Logo"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
              <div className="relative w-24 h-24">
                <Image
                  src="/image/neucc.jpg"
                  alt="NEUCC Logo"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
            </div>

            {/* Right Side: English Text */}
            <div className="text-right leading-tight space-y-0.5">
              <h3 className="font-bold text-gray-900 text-xs uppercase">Computer Club</h3>
              <p className="text-[11px] text-gray-700">CSE Department</p>
              <p className="text-[11px] text-gray-700">Netrokona University</p>
              <p className="text-[10px] text-gray-600 font-medium">Netrokona-2400</p>
            </div>
          </div>

          {/* Metadata: Dynamic Full Sarok & Current Date */}
          <div className="flex justify-between text-xs font-mono text-gray-600 mb-6 pb-2">
            <span>
              Rec. No: NEU-CSE-CC/{formData.shortName}/{committeeYear}/{formData.noticeNo || "01"}
            </span>

            <span>
              Date: {new Date().toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          {/* Subject */}
          <div className="mb-6">
            <p className="font-bold text-gray-900 text-sm">
              Subject:{" "}
              {formData.subject || "[ Notice Subject ]"}
            </p>
          </div>

          {/* Markdown Content */}
          <div className="prose max-w-none text-xs leading-relaxed text-gray-800 space-y-3">
            {formData.content ? (
              <ReactMarkdown>{formData.content}</ReactMarkdown>
            ) : (
              <p className="text-gray-400 italic">Notice content preview will appear here...</p>
            )}
          </div>
        </div>

        {/* BOTTOM SECTION: Signatory + Approval Statement + Onulipi */}
        <div className="relative z-10 space-y-6 pt-12">
          {/* Signatory Footer & Approval */}
          <div className="flex flex-col items-end">
            <div className="w-52 text-center flex flex-col items-center">
              {/* 1. Approval Statement Top Level */}
              {formData.isApproved && formData.approvalText && (
                <p className="text-[11px] font-semibold text-gray-800 italic mb-4">
                  {formData.approvalText}
                </p>
              )}

              {/* 2. DIGITAL SIGNATURE IMAGE DISPLAY */}
              <div className="h-14 w-40 relative flex items-center justify-center my-1">
                {formData.signatorySignature ? (
                  <img
                    src={formData.signatorySignature}
                    alt="Digital Signature"
                    className="max-h-14 w-auto object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-gray-400 italic">
                    [ No Digital Signature Uploaded ]
                  </span>
                )}
              </div>
              {/* Automatic Notice Date */}
              <p className="text-[10px] text-gray-500 font-mono mt-1 pt-1 border-t border-dashed border-gray-200 w-full">
                {new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric"
                }).replace(/\//g, "-")}
              </p>
              {/* 3. Signature Border, Name & Auto Date */}
              <div className="border-t border-gray-400 pt-1.5 w-full">
                <p className="font-bold text-gray-900 text-xs">
                  {formData.signatoryName || "Authorized Signatory"}
                </p>
                <p className="text-[11px] text-gray-600">{formData.signatoryRole}</p>
                <p className="text-[10px] text-emerald-800 font-semibold mt-0.5">
                  NEU Computer Club
                </p>
              </div>
            </div>
          </div>

          {/* Onulipi Section */}
          {formData.onulipi && (
            <div className="pt-1 text-xs">
              <p className="font-bold text-gray-900 mb-1">
                Copy for Kind Information and Necessary Action (Not in the order of seniority):
              </p>
              <div className="pl-3 whitespace-pre-line text-gray-700 leading-relaxed font-mono text-[11px]">
                {formData.onulipi}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}