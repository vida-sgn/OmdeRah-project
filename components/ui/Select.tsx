// components/ui/Select.tsx
import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export type SelectOption = { value: string; label: string };

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size" | "onChange"> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  onValueChange?: (value: string) => void;
  containerClassName?: string;
  selectSize?: "sm" | "md";
}

export default function Select({
  label,
  requiredMark,
  error,
  hint,
  options,
  placeholder,
  onValueChange,
  className,
  containerClassName,
  selectSize = "md",
  id,
  value,
  ...props
}: SelectProps) {
  return (
    <div className={cn("space-y-1.5 text-right", containerClassName)}>
      {label && (
        <label htmlFor={id} className="block text-[12px] font-bold text-[#1D2433]">
          {label}
          {requiredMark && <span className="text-[#D92D43]"> *</span>}
        </label>
      )}

      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onValueChange?.(event.target.value)}
          aria-invalid={error ? true : undefined}
          className={cn(
            "w-full appearance-none rounded-[8px] border bg-white pr-3.5 pl-9 text-[13px] transition-colors focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:bg-[#F7F8FA] disabled:text-[#98A2B3]",
            selectSize === "md" ? "h-[42px]" : "h-[36px]",
            value ? "font-medium text-[#1D2433]" : "text-[#98A2B3]",
            error
              ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
              : "border-[#DFE3EB] focus:border-[#D92D43] focus:ring-1 focus:ring-[#D92D43]/15",
            className
          )}
          {...props}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} className="text-[#1D2433]">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687385]"
        />
      </div>

      {error ? (
        <p className="text-[11px] font-medium text-[#D92D43]">{error}</p>
      ) : (
        hint && <p className="text-[10px] text-[#98A2B3]">{hint}</p>
      )}
    </div>
  );
}
