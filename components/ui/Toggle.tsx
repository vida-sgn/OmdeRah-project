// components/ui/Toggle.tsx
"use client";

import { cn } from "@/lib/cn";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  id?: string;
  className?: string;
}

/** سوییچ دسترس‌پذیر با برچسب متنی؛ جای تکرار مارک‌آپ سوییچ در فیلترها */
export default function Toggle({
  checked,
  onChange,
  label,
  description,
  id,
  className,
}: ToggleProps) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <div className="space-y-1 text-right">
        <label htmlFor={id} className="block cursor-pointer text-[13px] font-bold text-[#1D2433]">
          {label}
        </label>
        {description && (
          <span className="block text-[10px] text-[#98A2B3]">{description}</span>
        )}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "flex h-[22px] w-10 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer",
          checked ? "justify-start bg-[#D92D43]" : "justify-end bg-[#DFE3EB]"
        )}
      >
        <span className="h-[18px] w-[18px] rounded-full bg-white shadow-xs" />
      </button>
    </div>
  );
}
