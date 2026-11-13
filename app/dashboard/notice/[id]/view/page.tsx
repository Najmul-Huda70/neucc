import { getNoticeById } from "@/lib/services/notice";
import NoticePdfViewer from "@/components/dashboard/notice/NoticePdfViewer";
import PageHeader from "@/components/dashboard/PageHeader";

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
      <div className="space-y-6 max-w-5xl">
        <PageHeader
          title="Notice Not Found"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Notices", href: "/dashboard/notice" },
            { label: "Not Found" },
          ]}
        />
        <div className="border border-dashed border-(--border-color) rounded-2xl p-12 text-center bg-(--card-bg)">
          <h3 className="text-sm font-semibold text-(--text-primary)">
            Notice Not Found
          </h3>
          <p className="text-xs text-(--text-muted) mt-1">
            The requested notice does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={notice.subject || "Notice Details"}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Notices", href: "/dashboard/notice" },
          { label: "Notice Details" },
        ]}
      />
      <NoticePdfViewer notice={notice} />
    </div>
  );
}
