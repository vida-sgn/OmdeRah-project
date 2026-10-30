// components/ui/Toast.tsx
import React from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";

interface ToastProps {
  show: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "dark" | "success";
  className?: string;
}

export default function Toast({
  show,
  children,
  icon,
  tone = "dark",
  className,
}: ToastProps) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-6 left-6 z-[110] flex max-w-[calc(100vw-3rem)] items-center gap-2 rounded-[10px] px-4 py-3 text-[12px] font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200",
        tone === "dark"
          ? "bg-[#1D2433] text-white"
          : "border border-[#ABEFC6] bg-[#ECFDF3] text-[#169B62]",
        className
      )}
    >
      <span className="shrink-0 text-[#169B62]">
        {icon ?? <CheckCircle2 className="h-4 w-4" />}
      </span>
      <span>{children}</span>
    </div>
  );
}
