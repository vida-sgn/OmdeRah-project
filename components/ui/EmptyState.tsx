// components/ui/EmptyState.tsx
import React from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-12 text-center",
        className
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F8FA] text-[#98A2B3]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </span>
      <div className="space-y-1">
        <p className="text-[15px] font-bold text-[#1D2433]">{title}</p>
        {description && <p className="text-[12px] text-[#687385]">{description}</p>}
      </div>
      {action}
    </div>
  );
}
