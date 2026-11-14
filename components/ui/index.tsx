/**
 * Central Barrel File for All UI Primitives and Components
 * Location: @/components/ui
 */

// 1. Core Primitives & Form Controls
export { Button, buttonVariants } from "./Button";
export type { ButtonProps } from "./Button";
export { default } from "./Button";

export { Input } from "./input";
export type { InputProps } from "./input";

export { Checkbox } from "./checkbox";
export type { CheckboxProps } from "./checkbox";

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./select";

export { Badge, badgeVariants } from "./badge";
export type { BadgeProps } from "./badge";

// 2. Modals, Dialogs & Overlays
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./dialog";

export { default as Modal } from "./modal/Modal";
export { default as DeleteConfirmationModal } from "./modal/DeleteConfirmationModal";
export { default as GalleryPreviewModal } from "./modal/GalleryPreviewModal";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./dropdown-menu";

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./tooltip";

// 3. Tables & Data Presentation
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./table";

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  PaginationFirst,
  PaginationLast,
} from "./pagination";

export { DataTablePagination } from "./data-table-pagination";
export type { DataTablePaginationProps } from "./data-table-pagination";
export { default as EventPagination } from "./EventPagination";
export type { EventPaginationProps } from "./EventPagination";

// 4. Feedback, Loaders & Empty States
export {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "./empty";
export type { EmptyMediaProps } from "./empty";

export { Spinner, spinnerVariants } from "./spinner";
export type { SpinnerProps } from "./spinner";

export { Skeleton, EventSkeleton } from "./skeleton";

// 5. Media & Avatars
export { Avatar, AvatarImage, AvatarFallback } from "./avatar";
export { UserAvatar } from "./UserAvatar";
export type { UserAvatarProps } from "./UserAvatar";

// 6. Layout & Visual Breakpoints
export { Separator } from "./separator";
export { default as SearchInput } from "./SearchInput";

// 7. Cards & Specialized Cards
export * from "./card";

// 8. Miscellaneous Display Components
export { default as ActionLink } from "./ActionLink";
export { default as ErrorState } from "./ErrorState";
export { default as NotFoundCard } from "./NotFoundCard";
export { default as SectionHeader } from "./SectionHeader";
export { default as TitleDescription } from "./TitleDescription";
export { default as YearPagination, YearPaginationSkeleton } from "./YearPagination";
export { default as YearSelector } from "./YearPagination";
export type { YearPaginationProps } from "./YearPagination";
