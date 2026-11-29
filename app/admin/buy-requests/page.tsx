// app/admin/buy-requests/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { apiErrorMessage, authFetch, type ApiBuyRequest, type ListEnvelope } from "@/lib/api";
import { faDate, faNumber, toPersianDigits } from "@/lib/format";

export default function AdminBuyRequestsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<ApiBuyRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), per_page: "12" });
    if (query) params.set("q", query);
    if (statusFilter) params.set("status", statusFilter);

    authFetch<ListEnvelope<ApiBuyRequest>>(`/api/admin/buy-requests?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.total_pages));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری درخواست‌های خرید ممکن نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, query, statusFilter]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setQuery(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="نظارت بر درخواست‌های خرید (RFQ)"
        description="پایش درخواست‌های خرید عمده ثبت‌شده توسط خریداران (فقط خواندنی)"
      />

      <Card padding="md">
        <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              id="admin-rfq-search"
              placeholder="جستجو بر اساس عنوان درخواست، دسته‌بندی یا شهر..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              leftElement={<Search className="h-4 w-4 text-[#687385]" />}
            />
          </div>

          <div className="flex gap-2">
            <Select
              aria-label="وضعیت درخواست"
              containerClassName="flex-1"
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "", label: "همه وضعیت‌ها" },
                { value: "خرید فوری", label: "خرید فوری" },
                { value: "در حال دریافت پیشنهاد", label: "در حال دریافت پیشنهاد" },
              ]}
            />
            <Button type="submit" variant="primary" size="md">
              جستجو
            </Button>
          </div>
        </form>
      </Card>

      {error && (
        <Card padding="md" className="border-[#FECDCA] bg-[#FEF3F2] text-[13px] text-[#B42318]">
          {error}
        </Card>
      )}

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[13px] text-[#687385]">در حال بارگذاری...</div>
        ) : items.length === 0 ? (
          <EmptyState title="درخواستی یافت نشد" description="فیلترهای جستجو را تغییر دهید." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">شناسه</th>
                  <th className="px-4 py-3 font-bold">عنوان درخواست</th>
                  <th className="px-4 py-3 font-bold">دسته‌بندی</th>
                  <th className="px-4 py-3 font-bold">مقدار</th>
                  <th className="px-4 py-3 font-bold">شهر</th>
                  <th className="px-4 py-3 font-bold">پیشنهادها</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">تاریخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {items.map((req) => (
                  <tr key={req.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 text-[#687385]">#{toPersianDigits(req.id)}</td>
                    <td className="px-4 py-3 font-bold text-[#1D2433]">{req.title}</td>
                    <td className="px-4 py-3 text-[#475467]">{req.category || "—"}</td>
                    <td className="px-4 py-3 text-[#475467]">{req.amount_label}</td>
                    <td className="px-4 py-3 text-[#475467]">{req.city}</td>
                    <td className="px-4 py-3 font-semibold text-[#1D2433]">
                      {faNumber(req.offers_count)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={req.is_urgent ? "danger" : "info"} size="sm">
                        {req.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[#687385]">{faDate(req.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <AdminPagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
