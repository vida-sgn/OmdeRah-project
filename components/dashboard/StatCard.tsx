// components/dashboard/StatCard.tsx
import React from "react";
import Link from "next/link";
import { ArrowLeft, TrendingUp } from "lucide-react";
import Card from "@/components/ui/Card";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  delta?: string;
  footnote?: string;
  highlight?: boolean;
  actionLabel?: string;
  actionHref?: string;
  action?: React.ReactNode;
}

/** کارت شاخص کلیدی (KPI) مشترک بین داشبورد خریدار و فروشنده */
export default function StatCard({
  icon,
  label,
  value,
  unit,
  delta,
  footnote,
  highlight = false,
  actionLabel,
  actionHref,
  action,
}: StatCardProps) {
  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
              highlight ? "bg-[#FFF0F2] text-[#D92D43]" : "bg-[#F7F8FA] text-[#475467]"
            }`}
          >
            {icon}
          </span>
          <span className="text-[13px] font-bold text-[#1D2433]">{label}</span>
        </div>
        <span
          className={`text-[26px] font-bold leading-none ${
            highlight ? "text-[#D92D43]" : "text-[#1D2433]"
          }`}
        >
          {value}
        </span>
      </div>

      <div className="space-y-1.5 text-right">
        {unit && <p className="text-[11px] text-[#687385]">{unit}</p>}
        {delta && (
          <p className="flex items-center gap-1 text-[11px] font-bold text-[#169B62]">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{delta}</span>
          </p>
        )}
        {footnote && <p className="text-[10px] text-[#98A2B3]">{footnote}</p>}

        {action ??
          (actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="flex items-center justify-between pt-1 text-[11px] font-bold text-[#D92D43] hover:underline"
            >
              <span>{actionLabel}</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          ))}
      </div>
    </Card>
  );
}
