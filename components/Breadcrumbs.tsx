// components/Breadcrumbs.tsx
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";

export type Crumb = { label: string; href?: string };

interface BreadcrumbsProps {
  items: Crumb[];
  className?: string;
}

/** مسیر صفحه در صفحات داخلی (خانه › دسته › کالا) */
export default function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="مسیر صفحه" className={cn("flex flex-wrap items-center gap-1.5 text-[12px] text-[#687385]", className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.href && !isLast ? (
              <Link href={item.href} className="transition-colors hover:text-[#D92D43]">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-medium text-[#1D2433]" : undefined}>
                {item.label}
              </span>
            )}
            {!isLast && <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5 text-[#98A2B3]" />}
          </span>
        );
      })}
    </nav>
  );
}
