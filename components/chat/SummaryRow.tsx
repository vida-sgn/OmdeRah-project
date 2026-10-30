// components/chat/SummaryRow.tsx
import React from "react";
import { cn } from "@/lib/cn";

interface SummaryRowProps {
  label: string;
  labelHint?: React.ReactNode;
  value: React.ReactNode;
  valueHint?: string;
  tone?: "muted" | "surface" | "dark" | "brand";
  className?: string;
}

const toneStyles = {
  muted: "border-[#DFE3EB] bg-[#F7F8FA]",
  surface: "border-[#DFE3EB] bg-white",
  brand: "border-[#D92D43] bg-[#FFF5F6]",
  dark: "border-[#1D2433] bg-[#1D2433]",
};

/** ردیف خلاصه معامله: برچسب در راست و مقدار در چپ */
export default function SummaryRow({
  label,
  labelHint,
  value,
  valueHint,
  tone = "muted",
  className,
}: SummaryRowProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2.5 rounded-[8px] border p-3",
        toneStyles[tone],
        className
      )}
    >
      <div className="space-y-0.5 text-right">
        <div className={cn("text-[11px]", isDark ? "text-gray-200" : "text-[#687385]")}>
          {label}
        </div>
        {labelHint && (
          <div className={cn("text-[10px]", isDark ? "text-gray-400" : "text-[#687385]")}>
            {labelHint}
          </div>
        )}
      </div>

      <div className="space-y-0.5 text-left">
        <div className={cn("text-[13px] font-bold", isDark ? "text-white" : "text-[#1D2433]")}>
          {value}
        </div>
        {valueHint && (
          <div className={cn("text-[10px]", isDark ? "text-gray-400" : "text-[#687385]")}>
            {valueHint}
          </div>
        )}
      </div>
    </div>
  );
}
