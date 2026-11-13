import React from "react";
import Button from "@/components/ui/Button";
import { FolderOpen } from "lucide-react";
import {
  Empty,
  EmptyMedia,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  href?: string;
  className?: string;
}

export default function EmptyStateCard({
  title = "No Data Found",
  description = "There are no items to display at the moment.",
  icon = <FolderOpen size={24} className="text-(--text-muted)" />,
  actionText,
  onAction,
  href,
  className,
}: EmptyStateProps) {
  return (
    <Empty className={className}>
      <EmptyMedia>{icon}</EmptyMedia>
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {actionText && (
        <EmptyContent>
          <Button variant="secondary" size="sm" onClick={onAction} href={href}>
            {actionText}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
