// components/SectionHeader.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  action?: React.ReactNode;
  className?: string;
}

/** تیتر بخش‌های صفحه اصلی و صفحات لیستی: عنوان + توضیح + لینک «مشاهده همه» */
export default function SectionHeader({
  title,
  description,
  href,
  linkLabel = "مشاهده همه",
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div className="space-y-1 text-right">
        <h2 className="text-[20px] font-bold text-[#1D2433]">{title}</h2>
        {description && <p className="text-[13px] text-[#687385]">{description}</p>}
      </div>

      {action ??
        (href && linkLabel ? (
          <Link
            href={href}
            className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#D92D43] hover:underline"
          >
            <span>{linkLabel}</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        ) : null)}
    </div>
  );
}
