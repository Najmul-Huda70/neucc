"use client";
import {
  Badge,
  Button,
  DeleteConfirmationModal,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TooltipProvider,
} from "@/components/ui";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Edit3, FolderTree, MoreHorizontal } from "lucide-react";
import AddEditSarokModal from "./AddEditSarokModal";
import SarokHeaderActions from "./SarokHeaderActions";

interface SarokCategory {
  code: string;
  name: string;
  shortName: string;
  _count?: { notices: number };
}

export default function SarokClientManager({ initialCategories }: { initialCategories: SarokCategory[] }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const [editCategory, setEditCategory] = useState<SarokCategory | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<SarokCategory | null>(null);

  // ক্লায়েন্ট সাইডে চোখের পলকে ফিল্টারিং (কোনো সার্ভার ল্যাগ বা ডিলে ছাড়া)
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return initialCategories;
    const query = searchQuery.toLowerCase();
    return initialCategories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(query) ||
        cat.code.toLowerCase().includes(query) ||
        cat.shortName.toLowerCase().includes(query)
    );
  }, [initialCategories, searchQuery]);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        {/* Top Header with Instant Search */}
        <SarokHeaderActions
          totalCount={initialCategories.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Categories Table */}
        <div className="rounded-xl border border-(--border-color) bg-(--card-bg) overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <Table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow className="border-b border-(--border-color) bg-(--bg-app) text-[11px] uppercase tracking-wider text-(--text-secondary) hover:bg-transparent">
                  <TableHead className="p-4 text-(--text-secondary)">Code</TableHead>
                  <TableHead className="p-4 text-(--text-secondary)">Category Name</TableHead>
                  <TableHead className="p-4 text-(--text-secondary)">Short Name</TableHead>
                  <TableHead className="p-4 text-(--text-secondary)">Notices Count</TableHead>
                  <TableHead className="p-4 text-right text-(--text-secondary)">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-(--border-color) text-xs text-(--text-primary)">
                {filteredCategories.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={5} className="p-8">
                      <Empty className="py-6">
                        <EmptyMedia variant="icon">
                          <FolderTree className="h-6 w-6 text-(--text-muted)" />
                        </EmptyMedia>
                        <EmptyHeader>
                          <EmptyTitle>No sarok categories found</EmptyTitle>
                          <EmptyDescription>
                            {searchQuery
                              ? "No categories match your search query."
                              : "Get started by adding your first sarok category."}
                          </EmptyDescription>
                        </EmptyHeader>
                      </Empty>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((cat) => (
                    <TableRow key={cat.code} className="hover:bg-(--stat-card-bg)/50 transition-colors border-b border-(--border-color)">
                      <TableCell className="p-4 font-mono font-bold text-(--btn-primary-bg)">{cat.code}</TableCell>
                      <TableCell className="p-4 font-medium">{cat.name}</TableCell>
                      <TableCell className="p-4 font-mono">{cat.shortName}</TableCell>
                      <TableCell className="p-4">
                        <Badge variant="outline" className="border-blue-500/20 bg-blue-500/10 text-blue-500 font-bold text-[10px]">
                          {cat._count?.notices || 0} Notices
                        </Badge>
                      </TableCell>
                      <TableCell className="p-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 cursor-pointer"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem
                              onClick={() => setEditCategory(cat)}
                              className="cursor-pointer"
                            >
                              <Edit3 className="mr-2 h-4 w-4 text-(--text-secondary)" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setCategoryToDelete(cat)}
                              className="text-rose-600 focus:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {editCategory && (
          <AddEditSarokModal
            isOpen={!!editCategory}
            onClose={() => setEditCategory(null)}
            initialData={editCategory}
          />
        )}

        {categoryToDelete && (
          <DeleteConfirmationModal
            isOpen={!!categoryToDelete}
            onClose={() => setCategoryToDelete(null)}
            itemTitle={categoryToDelete.name}
            itemType="Sarok Category"
            apiEndpoint={`/api/sarok?code=${categoryToDelete.code}`}
            warningMessage="Note: You cannot delete this category if there are active notices associated with it."
            onSuccess={() => {
              setCategoryToDelete(null);
              router.refresh();
            }}
          />
        )}
      </div>
    </TooltipProvider>
  );
}