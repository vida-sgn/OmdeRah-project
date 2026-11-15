// components/SupplierCard.tsx
import Image from "next/image";
import { CheckCircle2, Laptop, Layers, Package, Sprout, Star } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { ApiSupplier } from "@/lib/api";
import { faNumber, toPersianDigits } from "@/lib/format";

/**
 * آیکون هر تأمین‌کننده بر اساس شناسه؛ GET /api/suppliers فیلد آیکون ندارد،
 * پس این نگاشت سمت کلاینت می‌ماند و تأمین‌کننده ناشناخته آیکون بسته می‌گیرد.
 */
const SUPPLIER_ICONS: Record<number, React.ComponentType<{ className?: string }>> = {
  1: Sprout,
  2: Laptop,
  3: Layers,
};

const SUPPLIER_FALLBACK_ICON = Package;

/** کارت تأمین‌کننده؛ مشترک بین صفحه اصلی و فهرست تأمین‌کنندگان */
export default function SupplierCard({ supplier }: { supplier: ApiSupplier }) {
  const CategoryIcon = SUPPLIER_ICONS[supplier.id] ?? SUPPLIER_FALLBACK_ICON;

  return (
    <Card
      as="article"
      padding="none"
      radius="xl"
      interactive
      className="flex flex-col overflow-hidden"
    >
      <div className="relative h-[115px] bg-[#F2F4F7]">
        <Image
          src={supplier.image_url}
          alt={supplier.name}
          fill
          sizes="(min-width: 768px) 33vw, 92vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 text-right">
              <h3 className="text-[16px] font-bold text-[#1D2433]">{supplier.name}</h3>
              <Badge
                variant="success"
                rounded="md"
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
              >
                هویت تأییدشده
              </Badge>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DFE3EB] bg-[#F7F8FA] text-[#169B62]">
              <CategoryIcon className="h-5 w-5" />
            </span>
          </div>

          <div className="space-y-1 pt-1 text-right">
            <p className="text-[13px] font-medium text-[#1D2433]">{supplier.description}</p>
            <p className="text-[12px] text-[#687385]">{supplier.response_time}</p>
          </div>
        </div>

        <div className="space-y-3.5 border-t border-[#F1F3F7] pt-3.5">
          <div className="flex items-center justify-between text-[12px] text-[#687385]">
            <span>{supplier.experience}</span>
            <span>{faNumber(supplier.products_count)} کالا</span>
            <span className="flex items-center gap-1 font-semibold text-[#1D2433]">
              {toPersianDigits(supplier.rating.toFixed(1))}
              <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            </span>
          </div>

          <Button
            variant="outline-brand"
            size="sm"
            fullWidth
            href={`/supplier?id=${supplier.id}`}
            className="bg-[#F9FAFB]"
          >
            مشاهده فروشگاه
          </Button>
        </div>
      </div>
    </Card>
  );
}
