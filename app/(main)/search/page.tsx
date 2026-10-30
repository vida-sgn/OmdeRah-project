// app/(main)/search/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import SearchResults from "@/components/search/SearchResults";

export const metadata: Metadata = {
  title: "جستجوی کالای عمده",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    // کوئری جستجو فقط در زمان درخواست معلوم است؛ نتایج داخل Suspense استریم می‌شود
    <Suspense fallback={null}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
