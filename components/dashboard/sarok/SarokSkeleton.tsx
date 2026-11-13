import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import PageHeader from "@/components/dashboard/PageHeader";

export default function SarokSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Sarok Categories</span>
            <span className="h-5 w-8 rounded-full bg-(--stat-card-bg) border border-(--border-color) animate-pulse" />
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Sarok" },
        ]}
        action={
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="h-9 w-60 rounded-md bg-(--stat-card-bg) border border-(--border-color)" />
            <div className="h-9 w-32 rounded-md bg-(--stat-card-bg)" />
          </div>
        }
      />

      <div className="overflow-x-auto rounded-xl border border-(--border-color) bg-(--card-bg)">
        <Table className="w-full text-left">
          <TableHeader className="border-b border-(--border-color) bg-(--bg-app)">
            <TableRow className="hover:bg-transparent">
              <TableHead className="p-4 w-28"><Skeleton className="h-4 w-16" /></TableHead>
              <TableHead className="p-4"><Skeleton className="h-4 w-36" /></TableHead>
              <TableHead className="p-4 w-32"><Skeleton className="h-4 w-20" /></TableHead>
              <TableHead className="p-4 w-36"><Skeleton className="h-4 w-24" /></TableHead>
              <TableHead className="p-4 w-20 text-right"><Skeleton className="h-4 w-10 ml-auto" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-(--border-color)">
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i} className="hover:bg-transparent border-b border-(--border-color)">
                <TableCell className="p-4"><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell className="p-4"><Skeleton className="h-4 w-44" /></TableCell>
                <TableCell className="p-4"><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell className="p-4"><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                <TableCell className="p-4 text-right"><Skeleton className="h-7 w-7 rounded-md ml-auto" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
