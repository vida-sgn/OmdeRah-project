// components/dashboard/PageHeader.tsx
import React from "react";
import { cn } from "@/lib/cn";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badge?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

/** سربرگ صفحات داشبورد: مسیر، عنوان، وضعیت و اکشن‌ها */
export default function DashboardPageHeader({
  eyebrow,
  title,
  description,
  badge,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className="space-y-1.5 text-right">
        {eyebrow && <div className="text-[11px] text-[#687385]">{eyebrow}</div>}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[22px] font-bold text-[#1D2433]">{title}</h1>
          {badge}
        </div>
        {description && <p className="text-[12px] text-[#687385]">{description}</p>}
        {meta && <div className="pt-0.5 text-[11px] text-[#98A2B3]">{meta}</div>}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-col items-start gap-1.5 md:items-end">{actions}</div>
      )}
    </div>
  );
}
