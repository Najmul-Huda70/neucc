import { getNoticeById } from "@/lib/services/notice";
import NoticePdfViewer from "@/components/dashboard/notice/NoticePdfViewer";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function DashboardNoticeViewPage({ params }: PageProps) {
  const { id } = await params;

  // ⭐️ Direct server-side data fetching using lib/notice service
  const res = await getNoticeById(id);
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