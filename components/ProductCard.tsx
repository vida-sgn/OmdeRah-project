// components/ProductCard.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Star } from "lucide-react";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

/** تصویر نمونه برای کالاهای بدون تصویر (مثل کالای تازه منتشرشده فروشنده) */
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80";

export type ProductCardData = {
  id: number | string;
  title: string;
  supplier: string;
  image: string;
  /** متن قیمت (تک‌قیمت یا بازه) */
  price: string;
  unit: string;
  minOrder: string;
  badge?: string;
  badgeVariant?: BadgeVariant;
  /** امتیاز تأمین‌کننده؛ در صورت وجود کنار نام نمایش داده می‌شود */
  rating?: string;
  href?: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** پیشوند قیمت مثل «از» */
  pricePrefix?: string;
};

interface ProductCardProps {
  product: ProductCardData;
  saved?: boolean;
  onToggleSaved?: (id: number | string) => void;
}

/** کارت کالای عمده؛ مشترک بین صفحه اصلی و نتایج جستجو */
export default function ProductCard({ product, saved = false, onToggleSaved }: ProductCardProps) {
  const productHref = product.href ?? "/product";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[12px] border border-[#DFE3EB] bg-white transition-all hover:border-[#D92D43]/40 hover:shadow-md">
      <div className="relative h-[172px] overflow-hidden bg-[#F2F4F7]">
        <Image
          src={product.image || FALLBACK_IMAGE}
          alt={product.title}
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {product.badge && (
          <div className="absolute right-3 top-3">
            <Badge variant={product.badgeVariant ?? "neutral"} rounded="md">
              {product.badge}
            </Badge>
          </div>
        )}

        {onToggleSaved && (
          <button
            type="button"
            onClick={() => onToggleSaved(product.id)}
            aria-pressed={saved}
            aria-label={saved ? "حذف از ذخیره‌ها" : "ذخیره کالا"}
            title={saved ? "حذف از ذخیره‌ها" : "ذخیره کالا"}
            className={`absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/95 shadow-xs backdrop-blur-xs transition-colors cursor-pointer ${
              saved ? "text-[#D92D43]" : "text-[#687385] hover:text-[#D92D43]"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-[#D92D43]" : ""}`} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-1.5">
          <Link
            href={productHref}
            className="block truncate text-[15px] font-bold text-[#1D2433] transition-colors hover:text-[#D92D43]"
          >
            {product.title}
          </Link>

          <div className="flex items-center gap-1 text-[11px] text-[#687385]">
            <span className="truncate">{product.supplier}</span>
            {product.rating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="flex shrink-0 items-center gap-0.5 font-semibold text-[#1D2433]">
                  <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                  {product.rating}
                </span>
              </>
            )}
          </div>

          <p className="text-[11px] text-[#687385]">
            حداقل سفارش: <span className="font-medium text-[#1D2433]">{product.minOrder}</span>
          </p>
        </div>

        <div className="space-y-3 border-t border-[#F1F3F7] pt-3">
          <div className="flex items-baseline gap-1">
            {product.pricePrefix && (
              <span className="text-[11px] text-[#687385]">{product.pricePrefix}</span>
            )}
            <span className="text-[16px] font-bold text-[#1D2433]">{product.price}</span>
            <span className="text-[11px] text-[#687385]">{product.unit}</span>
          </div>

          <Button
            variant="outline-brand"
            size="sm"
            fullWidth
            href={product.ctaHref ?? productHref}
          >
            {product.ctaLabel ?? "استعلام قیمت و موجودی"}
          </Button>
        </div>
      </div>
    </article>
  );
}
