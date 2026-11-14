import { getCachedNoticeById } from "@/lib/services/notice";
import NoticePdfViewer from "@/components/dashboard/notice/NoticePdfViewer";

// Revalidate notice view every 1 hour
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicNoticeViewPage({ params }: PageProps) {
  const { id } = await params;
  
  // Fetch deduplicated and cached notice
  const res = await getCachedNoticeById(id);
  const notice = res.success ? res.data : null;

  if (!notice) {
    return (
      <main className="min-h-[80vh] bg-(--bg-app) py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto border border-dashed border-(--border-color) rounded-2xl p-12 text-center bg-(--card-bg)">
          <h3 className="text-sm font-semibold text-(--text-primary)">
            Notice Not Found
          </h3>
          <p className="text-xs text-(--text-muted) mt-1">
            The requested notice does not exist or has been removed.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[80vh] bg-(--bg-app) py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <NoticePdfViewer notice={notice} />
      </div>
    </main>
  );
}