// app/(main)/supplier/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, MapPin, Package } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import {
  ApiError,
  apiErrorMessage,
  badgeVariantOf,
  getJSON,
  type ApiProduct,
  type ApiSupplierDetail,
} from "@/lib/api";
import { faNumber, toEnglishDigits, toPersianDigits } from "@/lib/format";

/** کالای API → داده کارت؛ همان نگاشت صفحه نتایج جستجو */
const toProductCard = (product: ApiProduct): ProductCardData => ({
  id: product.id,
  title: product.title,
  supplier: product.supplier_location
    ? `${product.supplier_name} · ${product.supplier_location}`
    : product.supplier_name,
  minOrder: product.min_order_label,
  price: faNumber(product.price_from),
  pricePrefix: "از",
  unit: product.unit,
  badge: product.badge || undefined,
  badgeVariant: badgeVariantOf(product.badge_variant),
  rating: product.rating_value > 0 ? toPersianDigits(product.rating_value.toFixed(1)) : undefined,
  href: `/product?id=${product.id}`,
  image: product.image_url,
});

/** قاب مشترک حالت‌های بارگذاری، خطا و ۴۰۴ فروشگاه */
function SupplierPageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]" dir="rtl">
      <main className="mx-auto max-w-[1280px] space-y-6 px-6 py-6">
        <Breadcrumbs
          items={[
            { label: "عمده‌راه", href: "/" },
            { label: "تأمین‌کنندگان", href: "/suppliers" },
            { label: "فروشگاه تأمین‌کننده" },
          ]}
        />
        {children}
      </main>
    </div>
  );
}

/** شناسه تأمین‌کننده در آدرس می‌آید: /supplier?id=1 */
export default function SupplierStorePage() {
  return (
    <Suspense
      fallback={
        <SupplierPageFrame>
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
            در حال دریافت فروشگاه...
          </p>
        </SupplierPageFrame>
      }
    >
      <SupplierStore />
    </Suspense>
  );
}

function SupplierStore() {
  const supplierId = useSearchParams().get("id");
  const parsedId = Number(toEnglishDigits(supplierId ?? ""));
  const hasValidId = Number.isInteger(parsedId) && parsedId > 0;

  const [supplier, setSupplier] = useState<ApiSupplierDetail | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [loadError, setLoadError] = useState("");
  const [savedProductIds, setSavedProductIds] = useState<Array<string | number>>([]);

  // فروشگاه از GET /api/suppliers/{id} خوانده می‌شود؛ ۴۰۴ به EmptyState می‌رسد
  useEffect(() => {
    if (!hasValidId) return;

    let cancelled = false;

    getJSON<ApiSupplierDetail>(`/api/suppliers/${parsedId}`)
      .then((data) => {
        if (cancelled) return;
        setSupplier(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 404) {
          setStatus("missing");
          return;
        }
        setLoadError(apiErrorMessage(error));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [hasValidId, parsedId]);

  const toggleSaveProduct = (id: string | number) => {
    setSavedProductIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    );
  };

  // شناسه نادرست یا ۴۰۴ هر دو به EmptyState می‌رسند
  if (!hasValidId || status === "missing") {
    return (
      <SupplierPageFrame>
        <EmptyState
          title="تأمین‌کننده مورد نظر پیدا نشد!"
          description="ممکن است این فروشگاه حذف شده باشد یا نشانی صفحه نادرست باشد."
          action={
            <Button variant="primary" size="sm" href="/suppliers">
              مشاهده همه تأمین‌کنندگان
            </Button>
          }
        />
      </SupplierPageFrame>
    );
  }

  if (status !== "ready" || !supplier) {
    return (
      <SupplierPageFrame>
        {status === "error" ? (
          <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-10 text-center text-[12px] font-medium text-[#D92D43]">
            {loadError}
          </p>
        ) : (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
            در حال دریافت فروشگاه...
          </p>
        )}
      </SupplierPageFrame>
    );
  }

  const products = supplier.products.map(toProductCard);

  return (
    <SupplierPageFrame>
      <Card padding="none" className="overflow-hidden">
        <div className="relative h-[210px] bg-[#F2F4F7]">
          <Image
            src={supplier.image_url}
            alt={supplier.name}
            fill
            sizes="(min-width: 1280px) 1280px, 92vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1D2433]/70 to-transparent" />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-bold text-[#1D2433]">{supplier.name}</h1>
                <Badge
                  variant="success"
                  rounded="md"
                  icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                >
                  هویت تأییدشده
                </Badge>
              </div>
              <p className="text-[13px] font-medium text-[#1D2433]">{supplier.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#687385]">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {supplier.province} · {supplier.city}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {supplier.response_time}
                </span>
                <span className="flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  {faNumber(supplier.products_count)} کالا
                </span>
                <span>{supplier.experience}</span>
                <span className="font-semibold text-[#1D2433]">
                  امتیاز {toPersianDigits(supplier.rating.toFixed(1))} از ۵
                </span>
              </div>
            </div>

            <Button variant="outline-brand" size="sm" href="/suppliers">
              همه تأمین‌کنندگان
            </Button>
          </div>
        </div>
      </Card>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-bold text-[#1D2433]">کالاهای این فروشگاه</h2>
          <span className="text-[12px] text-[#687385]">
            {faNumber(products.length)} کالای عمده
          </span>
        </div>

        {products.length === 0 ? (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
            این تأمین‌کننده هنوز کالایی در بازار ثبت نکرده است.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                saved={savedProductIds.includes(product.id)}
                onToggleSaved={toggleSaveProduct}
              />
            ))}
          </div>
        )}
      </section>
    </SupplierPageFrame>
  );
}
