// app/admin/orders/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import { ORDER_STATUS_META } from "@/components/admin/adminLabels";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { apiErrorMessage, authFetch, type ApiOrder, type ListEnvelope } from "@/lib/api";
import { faDate, faNumber, toPersianDigits } from "@/lib/format";

export default function AdminOrdersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), per_page: "12" });
    if (query) params.set("q", query);
    if (statusFilter) params.set("status", statusFilter);

    authFetch<ListEnvelope<ApiOrder>>(`/api/admin/orders?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setOrders(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.total_pages));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری سفارش‌ها ممکن نشد."));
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
        title="نظارت بر سفارش‌ها"
        description="مشاهده و پیگیری وضعیت کلیه سفارش‌های ثبت‌شده در بازار (فقط خواندنی)"
      />

      <Card padding="md">
        <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              id="admin-orders-search"
              placeholder="جستجو بر اساس شماره سفارش، نام کالا یا تأمین‌کننده..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              leftElement={<Search className="h-4 w-4 text-[#687385]" />}
            />
          </div>

          <div className="flex gap-2">
            <Select
              aria-label="وضعیت سفارش"
              containerClassName="flex-1"
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "", label: "همه مراحل" },
                { value: "producing", label: "در حال تولید" },
                { value: "loaded", label: "بارگیری‌شده" },
                { value: "transit", label: "در مسیر" },
                { value: "delivered", label: "تحویل‌شده" },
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
        ) : orders.length === 0 ? (
          <EmptyState title="سفارشی یافت نشد" description="فیلترهای جستجو را تغییر دهید." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">شماره سفارش</th>
                  <th className="px-4 py-3 font-bold">کالا</th>
                  <th className="px-4 py-3 font-bold">تأمین‌کننده</th>
                  <th className="px-4 py-3 font-bold">مقدار</th>
                  <th className="px-4 py-3 font-bold">مبلغ کل (تومان)</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">تاریخ ثبت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {orders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  return (
                    <tr key={order.id} className="hover:bg-[#F9FAFB]">
                      <td dir="ltr" className="px-4 py-3 text-right font-mono font-bold text-[#1D2433]">
                        {toPersianDigits(order.order_number)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#1D2433]">{order.product_title}</td>
                      <td className="px-4 py-3 text-[#475467]">
                        {order.supplier_name} · {order.supplier_location}
                      </td>
                      <td className="px-4 py-3 text-[#475467]">{order.quantity_label}</td>
                      <td className="px-4 py-3 font-bold text-[#1D2433]">
                        {faNumber(order.total_price)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.variant} size="sm">
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#687385]">{faDate(order.created_at)}</td>
                    </tr>
                  );
                })}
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
