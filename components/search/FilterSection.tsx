// components/search/FilterSection.tsx
"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

interface FilterSectionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

/** بخش بازشدنی سایدبار فیلترها */
export default function FilterSection({ title, open, onToggle, children }: FilterSectionProps) {
  return (
    <div className="space-y-3 border-b border-[#F1F3F7] pb-5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between"
      >
        <span className="text-[13px] font-bold text-[#1D2433]">{title}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-[#687385]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#687385]" />
        )}
      </button>

      {open && <div className="space-y-3 pt-1">{children}</div>}
    </div>
  );
}
