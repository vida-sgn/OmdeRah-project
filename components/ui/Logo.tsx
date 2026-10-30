// components/ui/Logo.tsx
import Link from "next/link";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

export type LogoSize = "sm" | "md" | "lg";

interface LogoProps {
  size?: LogoSize;
  href?: string | null;
  showText?: boolean;
  /** برای سایدبار تیره پنل فروشنده */
  inverted?: boolean;
  className?: string;
  textClassName?: string;
}

const markSize: Record<LogoSize, string> = {
  sm: "w-8 h-8 rounded-[8px]",
  md: "w-9 h-9 rounded-[8px]",
  lg: "w-11 h-11 rounded-[10px]",
};

const glyphSize: Record<LogoSize, number> = { sm: 18, md: 20, lg: 24 };

const textSize: Record<LogoSize, string> = {
  sm: "text-[18px]",
  md: "text-[21px]",
  lg: "text-[23px]",
};

/** نشان برند بدون متن؛ در هدر، فوتر، سایدبارها و مودال ورود استفاده می‌شود */
export function LogoMark({
  size = "md",
  className,
}: {
  size?: LogoSize;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex items-center justify-center bg-[#D92D43] text-white shadow-2xs shrink-0",
        markSize[size],
        className
      )}
    >
      <svg
        width={glyphSize[size]}
        height={glyphSize[size]}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        <circle cx="12" cy="8" r="3.5" />
        <circle cx="8.5" cy="15" r="3.5" />
        <circle cx="15.5" cy="15" r="3.5" />
      </svg>
    </span>
  );
}

/** لوگو + نام برند؛ با href لینک و بدون آن فقط نشانه است */
export default function Logo({
  size = "md",
  href = "/",
  showText = true,
  inverted = false,
  className,
  textClassName,
}: LogoProps) {
  const content = (
    <>
      <LogoMark size={size} />
      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight",
            textSize[size],
            inverted ? "text-white" : "text-[#1D2433]",
            textClassName
          )}
        >
          {site.name}
        </span>
      )}
    </>
  );

  const baseClassName = cn("flex items-center gap-2.5", className);

  if (!href) {
    return <span className={baseClassName}>{content}</span>;
  }

  return (
    <Link href={href} className={baseClassName} aria-label={`${site.name} — صفحه اصلی`}>
      {content}
    </Link>
  );
}
