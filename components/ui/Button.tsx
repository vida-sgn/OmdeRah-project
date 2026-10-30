// components/ui/Button.tsx
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary" // قرمز اصلی (#D92D43) با متن سفید
  | "outline-brand" // سفید با کادر خاکستری و متن قرمز
  | "secondary" // سفید با متن سرمه‌ای (#1D2433)
  | "ghost" // بدون کادر (ورود / ثبت‌نام)
  | "success"; // سبز (#169B62)

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  href?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white border border-transparent shadow-2xs",
  "outline-brand":
    "bg-white hover:bg-[#FFF5F6] text-[#D92D43] border border-[#DFE3EB] hover:border-[#D92D43]",
  secondary:
    "bg-white hover:bg-[#F7F8FA] text-[#1D2433] border border-[#DFE3EB] hover:border-[#1D2433]",
  ghost: "bg-transparent hover:bg-[#F7F8FA] text-[#1D2433] hover:text-[#D92D43] border border-transparent",
  success: "bg-[#169B62] hover:bg-[#128050] text-white border border-transparent shadow-2xs",
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: "h-[30px] px-3 text-[11px] rounded-[6px] gap-1",
  sm: "h-[36px] px-4 text-[12px] rounded-[8px] gap-1.5",
  md: "h-[40px] px-5 text-[13px] rounded-[8px] gap-2",
  lg: "h-[44px] px-7 text-[14px] rounded-[8px] gap-2",
};

const baseClass =
  "inline-flex items-center justify-center font-bold transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0";

export default function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  isLoading = false,
  loadingText,
  leftIcon,
  rightIcon,
  href,
  children,
  className,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = cn(
    baseClass,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className
  );

  const content = isLoading ? (
    <>
      <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      <span>{loadingText || "در حال بررسی..."}</span>
    </>
  ) : (
    <>
      {rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
      <span>{children}</span>
      {leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>}
    </>
  );

  if (href && !disabled && !isLoading) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {content}
    </button>
  );
}
