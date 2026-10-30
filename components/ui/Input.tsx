// components/ui/Input.tsx
import React, { forwardRef } from "react";
import { cn } from "@/lib/cn";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
  hint?: string;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  containerClassName?: string;
  inputSize?: "sm" | "md";
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      requiredMark,
      error,
      hint,
      rightElement,
      leftElement,
      className,
      containerClassName,
      inputSize = "md",
      id,
      ...props
    },
    ref
  ) => {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
      <div className={cn("space-y-1.5 text-right", containerClassName)}>
        {label && (
          <label htmlFor={id} className="block text-[12px] font-bold text-[#1D2433]">
            {label}
            {requiredMark && <span className="text-[#D92D43]"> *</span>}
          </label>
        )}

        <div
          className={cn(
            "relative flex w-full items-center rounded-[8px] border bg-white px-3.5 transition-colors",
            inputSize === "md" ? "h-[42px]" : "h-[36px]",
            error
              ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
              : "border-[#DFE3EB] focus-within:border-[#D92D43] focus-within:ring-1 focus-within:ring-[#D92D43]/15"
          )}
        >
          {rightElement && (
            <span className="ml-2.5 shrink-0 text-[#687385]">{rightElement}</span>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "w-full min-w-0 bg-transparent text-[13px] font-medium text-[#1D2433] placeholder-[#98A2B3] focus:outline-none disabled:text-[#98A2B3]",
              className
            )}
            {...props}
          />
          {leftElement && (
            <span className="mr-2 shrink-0 text-[#687385]">{leftElement}</span>
          )}
        </div>

        {error ? (
          <p id={`${id}-error`} className="text-[11px] font-medium text-[#D92D43]">
            {error}
          </p>
        ) : (
          hint && (
            <p id={`${id}-hint`} className="text-[10px] text-[#98A2B3]">
              {hint}
            </p>
          )
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
