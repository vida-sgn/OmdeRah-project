// components/ui/Badge.tsx
import React from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "success" // سبز (هویت تأییدشده، تحویل‌شده، آماده ارسال)
  | "warning" // نارنجی (در حال تولید، خرید فوری، موجودی محدود)
  | "info" // آبی (در مسیر، آنلاین، قیمت همکاری)
  | "danger" // قرمز (پرفروش، بارگیری‌شده)
  | "neutral"; // خاکستری (منقضی‌شده، تأمین سفارشی)

interface BadgeProps {
  variant?: BadgeVariant;
  size?: "sm" | "md";
  icon?: React.ReactNode;
  children: React.ReactNode;
  rounded?: "full" | "md";
  className?: string;
}

const badgeVariants: Record<BadgeVariant, string> = {
  success: "bg-[#ECFDF3] text-[#169B62] border-[#ABEFC6]",
  warning: "bg-[#FFF4ED] text-[#B45309] border-[#F9DBAF]",
  info: "bg-[#EFF4FF] text-[#2E6BE6] border-[#B2CCFF]",
  danger: "bg-[#FFF0F2] text-[#D92D43] border-[#F5D0D6]",
  neutral: "bg-[#F2F4F7] text-[#475467] border-[#DFE3EB]",
};

const sizeStyles = {
  sm: "px-2 py-px text-[10px]",
  md: "px-2.5 py-0.5 text-[11px]",
};

export default function Badge({
  variant = "neutral",
  size = "md",
  icon,
  children,
  rounded = "full",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-bold border whitespace-nowrap",
        sizeStyles[size],
        rounded === "full" ? "rounded-full" : "rounded-[6px]",
        badgeVariants[variant],
        className
      )}
    >
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
