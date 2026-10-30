// components/ui/ProgressBar.tsx
import React from "react";
import { cn } from "@/lib/cn";

interface ProgressBarProps {
  /** مقدار بین ۰ تا ۱۰۰ */
  value: number;
  label?: React.ReactNode;
  valueLabel?: React.ReactNode;
  tone?: "brand" | "success" | "neutral";
  size?: "sm" | "md";
  className?: string;
  trackClassName?: string;
  valueClassName?: string;
}

const toneStyles = {
  brand: "bg-[#D92D43]",
  success: "bg-[#169B62]",
  neutral: "bg-[#475467]",
};

export default function ProgressBar({
  value,
  label,
  valueLabel,
  tone = "brand",
  size = "sm",
  className,
  trackClassName,
  valueClassName,
}: ProgressBarProps) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("space-y-1.5", className)}>
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-2 text-[11px]">
          {label && <span className="font-medium text-[#687385]">{label}</span>}
          {valueLabel && (
            <span className={cn("font-bold text-[#D92D43]", valueClassName)}>{valueLabel}</span>
          )}
        </div>
      )}

      <div
        className={cn(
          "w-full overflow-hidden rounded-full bg-[#DFE3EB]",
          size === "sm" ? "h-1.5" : "h-2",
          trackClassName
        )}
        role="progressbar"
        aria-valuenow={safeValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500 ease-out", toneStyles[tone])}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
