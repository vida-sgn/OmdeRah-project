// components/admin/AdminPagination.tsx
"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { toPersianDigits } from "@/lib/format";

interface AdminPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export default function AdminPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: AdminPaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] px-4 py-3 text-[12px] text-[#687385]">
      <div>
        صفحه <span className="font-bold text-[#1D2433]">{toPersianDigits(page)}</span> از{" "}
        <span className="font-bold text-[#1D2433]">{toPersianDigits(safeTotalPages)}</span>{" "}
        <span className="text-[#98A2B3]">({toPersianDigits(total)} مورد)</span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronRight className="h-3.5 w-3.5" />
          قبلی
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="xs"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
        >
          بعدی
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
