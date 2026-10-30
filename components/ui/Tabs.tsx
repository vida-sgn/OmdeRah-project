// components/ui/Tabs.tsx
"use client";

import React, { useRef } from "react";
import { cn } from "@/lib/cn";

export type TabItem<T extends string> = {
  id: T;
  label: React.ReactNode;
  badge?: React.ReactNode;
};

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  variant?: "underline" | "pill";
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
}

export default function Tabs<T extends string>({
  items,
  value,
  onChange,
  variant = "underline",
  fullWidth = false,
  className,
  ariaLabel,
}: TabsProps<T>) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // الگوی استاندارد ARIA Tabs؛ چیدمان راست‌به‌چپ است: ArrowLeft تب بعدی و ArrowRight تب قبلی
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowLeft") nextIndex = index + 1;
    else if (event.key === "ArrowRight") nextIndex = index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    const clamped = Math.min(items.length - 1, Math.max(0, nextIndex));
    onChange(items[clamped].id);
    tabRefs.current[clamped]?.focus();
  };

  const renderTab = (item: TabItem<T>, index: number, isActive: boolean) => {
    const sharedProps = {
      role: "tab" as const,
      type: "button" as const,
      "aria-selected": isActive,
      tabIndex: isActive ? 0 : -1,
      onClick: () => onChange(item.id),
      onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => handleKeyDown(event, index),
      ref: (element: HTMLButtonElement | null) => {
        tabRefs.current[index] = element;
      },
    };

    if (variant === "pill") {
      return (
        <button
          key={item.id}
          {...sharedProps}
          className={cn(
            "h-[34px] rounded-full border px-4 text-[12px] transition-colors cursor-pointer",
            fullWidth && "flex-1",
            isActive
              ? "border-[#D92D43] bg-[#D92D43] font-bold text-white"
              : "border-[#DFE3EB] bg-white font-semibold text-[#1D2433] hover:border-[#D92D43] hover:text-[#D92D43]"
          )}
        >
          {item.label}
        </button>
      );
    }

    return (
      <button
        key={item.id}
        {...sharedProps}
        className={cn(
          "-mb-px flex items-center gap-1.5 border-b-2 pb-3 transition-colors cursor-pointer",
          fullWidth && "flex-1 justify-center",
          isActive
            ? "border-[#D92D43] font-bold text-[#D92D43]"
            : "border-transparent font-medium text-[#687385] hover:text-[#1D2433]"
        )}
      >
        <span>{item.label}</span>
        {item.badge}
      </button>
    );
  };

  const tabs = items.map((item, index) => renderTab(item, index, item.id === value));

  if (variant === "pill") {
    return (
      <div role="tablist" aria-label={ariaLabel} className={cn("flex items-center gap-2", className)}>
        {tabs}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("flex items-center gap-7 border-b border-[#DFE3EB] text-[13px]", className)}
    >
      {tabs}
    </div>
  );
}
