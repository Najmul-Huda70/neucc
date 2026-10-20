import { Suspense } from "react";
import { Metadata } from "next";
import { FileText } from "lucide-react";
import NoticeFormSkeleton from "@/components/dashboard/notice/create/NoticeFormSkeleton";
import NoticeFormFetcher from "@/components/dashboard/notice/create/NoticeFormFetcher";

export const metadata: Metadata = {
  title: "Create Notice | NEU Computer Club",
  description: "Generate and publish official notices for NEU Computer Club.",
};

export default function CreateNoticePage() {
  return (
   <div className="max-w-7xl mx-auto p-6">
      <Suspense fallback={<NoticeFormSkeleton />}>
        <NoticeFormFetcher />
      </Suspense>
    </div>
  );
}