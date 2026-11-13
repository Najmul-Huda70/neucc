import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-(--border-color)/50", className)}
      {...props}
    />
  );
}

export { Skeleton };
export { default as EventSkeleton } from "./skeleton/EventSkeleton";
