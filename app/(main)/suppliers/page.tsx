// app/(main)/suppliers/page.tsx
"use client";

import { useEffect, useState } from "react";
import Breadcrumbs from "@/components/Breadcrumbs";
import SupplierCard from "@/components/SupplierCard";
import { apiErrorMessage, getJSON, type ApiSupplier, type ListEnvelope } from "@/lib/api";
import { faNumber } from "@/lib/format";

/** فهرست تأمین‌کنندگان؛ همان کارت‌های صفحه اصلی روی GET /api/suppliers */
export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<ApiSupplier[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await getJSON<ListEnvelope<ApiSupplier>>("/api/suppliers");
        if (cancelled) return;
        setSuppliers(data.items);
        setTotal(data.total);
        setLoadError("");
      } catch (error) {
        if (!cancelled) setLoadError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]" dir="rtl">
      <main className="mx-auto max-w-[1280px] space-y-6 px-6 py-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <Breadcrumbs
              items={[{ label: "عمده‌راه", href: "/" }, { label: "تأمین‌کنندگان" }]}
            />
            <h1 className="text-[24px] font-bold text-[#1D2433]">تأمین‌کنندگان معتبر</h1>
            <p className="text-[12px] text-[#687385]">
              هویت و اطلاعات کسب‌وکار هر تأمین‌کننده بررسی شده است؛ فروشگاه هر کدام را باز کنید و
              کالاهایش را ببینید.
            </p>
          </div>

          <span className="text-[12px] text-[#687385]">
            {loadError
              ? "فهرست در دسترس نیست"
              : isLoading
                ? "در حال دریافت تأمین‌کنندگان..."
                : `${faNumber(total)} تأمین‌کننده تأییدشده`}
          </span>
        </div>

        {loadError ? (
          <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
            {loadError}
          </p>
        ) : isLoading ? (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
            در حال دریافت تأمین‌کنندگان...
          </p>
        ) : suppliers.length === 0 ? (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
            تأمین‌کننده‌ای برای نمایش وجود ندارد.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {suppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
