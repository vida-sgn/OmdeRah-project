// components/ui/Card.tsx
import React from "react";
import { cn } from "@/lib/cn";

export type CardPadding = "none" | "sm" | "md" | "lg";
export type CardTone = "surface" | "muted" | "brand" | "dark";
export type CardRadius = "md" | "lg" | "xl";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  tone?: CardTone;
  radius?: CardRadius;
  /** سایه و تغییر رنگ کادر در هاور، برای کارت‌های قابل کلیک */
  interactive?: boolean;
  as?: "div" | "section" | "article" | "aside";
  children: React.ReactNode;
}

const paddingMap: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

const toneMap: Record<CardTone, string> = {
  surface: "bg-white border border-[#DFE3EB]",
  muted: "bg-[#F7F8FA] border border-[#DFE3EB]",
  brand: "bg-[#FFF5F6] border border-[#F5D0D6]",
  dark: "bg-[#1D2433] border border-[#1D2433] text-white",
};

const radiusMap: Record<CardRadius, string> = {
  md: "rounded-[10px]",
  lg: "rounded-[12px]",
  xl: "rounded-[16px]",
};

export default function Card({
  padding = "md",
  tone = "surface",
  radius = "lg",
  interactive = false,
  as = "div",
  children,
  className,
  ...props
}: CardProps) {
  const Component = as as React.ElementType;

  return (
    <Component
      className={cn(
        toneMap[tone],
        radiusMap[radius],
        paddingMap[padding],
        interactive && "transition-all hover:shadow-md hover:border-[#D92D43]/40",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
