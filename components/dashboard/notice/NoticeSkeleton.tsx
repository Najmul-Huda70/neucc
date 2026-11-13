import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

export default function NoticeSkeleton() {
  return (
    <div className="w-full space-y-4 animate-pulse">
      <div className="overflow-x-auto rounded-xl border border-(--border-color) bg-(--card-bg)">
        <Table className="w-full">
          <TableHeader className="bg-(--stat-card-bg) border-b border-(--border-color)">
            <TableRow className="hover:bg-transparent">
              <TableHead className="p-4 w-32"><Skeleton className="h-4 w-20" /></TableHead>
              <TableHead className="p-4"><Skeleton className="h-4 w-36" /></TableHead>
              <TableHead className="p-4 w-36"><Skeleton className="h-4 w-24" /></TableHead>
              <TableHead className="p-4 w-28 text-center"><Skeleton className="h-4 w-16 mx-auto" /></TableHead>
              <TableHead className="p-4 w-28 text-center"><Skeleton className="h-4 w-16 mx-auto" /></TableHead>
              <TableHead className="p-4 w-20 text-right"><Skeleton className="h-4 w-10 ml-auto" /></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-(--border-color)">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <TableRow key={i} className="hover:bg-transparent border-b border-(--border-color)">
                <TableCell className="p-4"><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell className="p-4"><Skeleton className="h-4 w-48" /></TableCell>
                <TableCell className="p-4"><Skeleton className="h-4 w-28" /></TableCell>
                <TableCell className="p-4 text-center"><Skeleton className="h-5 w-20 rounded-full mx-auto" /></TableCell>
                <TableCell className="p-4 text-center"><Skeleton className="h-5 w-16 rounded-full mx-auto" /></TableCell>
                <TableCell className="p-4 text-right"><Skeleton className="h-7 w-7 rounded-md ml-auto" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
