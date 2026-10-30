// components/ui/Chip.tsx
import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  size?: "xs" | "sm";
  icon?: React.ReactNode;
  /** آیکون ضربدر برای فیلترهای فعال */
  removable?: boolean;
  children: React.ReactNode;
}

const sizeStyles = {
  xs: "h-[28px] px-2.5 text-[11px] gap-1",
  sm: "h-[32px] px-3.5 text-[12px] gap-1.5",
};

export default function Chip({
  active = false,
  size = "sm",
  icon,
  removable = false,
  children,
  className,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border font-medium transition-colors cursor-pointer",
        sizeStyles[size],
        active
          ? "border-[#D92D43] bg-[#FFF0F2] font-bold text-[#D92D43]"
          : "border-[#DFE3EB] bg-white text-[#687385] hover:border-[#1D2433] hover:text-[#1D2433]",
        className
      )}
      {...props}
    >
      {icon && <span className="flex shrink-0 items-center">{icon}</span>}
      <span>{children}</span>
      {removable && <X className="h-3 w-3 shrink-0 opacity-70" />}
    </button>
  );
}
