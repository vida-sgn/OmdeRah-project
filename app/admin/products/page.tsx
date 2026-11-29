// app/admin/products/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Search, Trash2 } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import { PRODUCT_STATUS_META } from "@/components/admin/adminLabels";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Toast from "@/components/ui/Toast";
import {
  apiErrorMessage,
  authFetch,
  type ApiProduct,
  type ApiProductStatus,
  type ListEnvelope,
} from "@/lib/api";
import { faNumber, toPersianDigits } from "@/lib/format";

export default function AdminProductsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApiProduct | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), per_page: "12" });
    if (query) params.set("q", query);
    if (statusFilter) params.set("status", statusFilter);

    authFetch<ListEnvelope<ApiProduct>>(`/api/admin/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.total_pages));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری کالاها ممکن نشد."));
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

  const handleToggleStatus = async (product: ApiProduct) => {
    const currentStatus: ApiProductStatus = product.status ?? "approved";
    const nextStatus: ApiProductStatus = currentStatus === "approved" ? "hidden" : "approved";

    setBusyId(product.id);
    try {
      const updated = await authFetch<ApiProduct>(`/api/admin/products/${product.id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      setProducts((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setToast(nextStatus === "approved" ? "کالا تأیید و منتشر شد." : "کالا از نمایش عمومی مخفی شد.");
    } catch (err) {
      setToast(apiErrorMessage(err, "تغییر وضعیت کالا ممکن نشد."));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authFetch(`/api/admin/products/${deleteTarget.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setTotal((prev) => Math.max(0, prev - 1));
      setToast("کالا حذف شد.");
      setDeleteTarget(null);
    } catch (err) {
      setToast(apiErrorMessage(err, "حذف کالا ممکن نشد."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="مدیریت و نظارت کالاها"
        description="تأیید، مخفی‌سازی یا حذف کالاهای عرضه‌شده در بازار عمده‌راه"
      />

      <Card padding="md">
        <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              id="admin-products-search"
              placeholder="جستجو در عنوان کالا، نام تأمین‌کننده یا استان..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              leftElement={<Search className="h-4 w-4 text-[#687385]" />}
            />
          </div>

          <div className="flex gap-2">
            <Select
              aria-label="وضعیت کالا"
              containerClassName="flex-1"
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              options={[
                { value: "", label: "همه وضعیت‌ها" },
                { value: "approved", label: "تأییدشده" },
                { value: "pending", label: "در انتظار تأیید" },
                { value: "hidden", label: "مخفی" },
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
        ) : products.length === 0 ? (
          <EmptyState title="کالایی یافت نشد" description="فیلترهای جستجو را تغییر دهید." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">شناسه</th>
                  <th className="px-4 py-3 font-bold">عنوان کالا</th>
                  <th className="px-4 py-3 font-bold">تأمین‌کننده</th>
                  <th className="px-4 py-3 font-bold">دسته‌بندی</th>
                  <th className="px-4 py-3 font-bold">قیمت پایه</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {products.map((product) => {
                  const status: ApiProductStatus = product.status ?? "approved";
                  const meta = PRODUCT_STATUS_META[status];
                  return (
                    <tr key={product.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-3 text-[#687385]">#{toPersianDigits(product.id)}</td>
                      <td className="px-4 py-3 font-bold text-[#1D2433]">{product.title}</td>
                      <td className="px-4 py-3 text-[#475467]">
                        {product.supplier_name} · {product.province}
                      </td>
                      <td className="px-4 py-3 text-[#475467]">{product.category || "—"}</td>
                      <td className="px-4 py-3 font-semibold text-[#1D2433]">
                        {faNumber(product.price_from)} {product.unit}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.variant} size="sm">
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="xs"
                            isLoading={busyId === product.id}
                            onClick={() => handleToggleStatus(product)}
                          >
                            {status === "approved" ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                مخفی‌سازی
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                تأیید انتشار
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline-brand"
                            size="xs"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`حذف ${product.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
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

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        ariaLabel="تأیید حذف کالا"
      >
        {deleteTarget && (
          <>
            <ModalHeader title="حذف کالا" onClose={() => setDeleteTarget(null)} />
            <ModalBody className="text-right text-[13px] leading-6 text-[#475467]">
              آیا از حذف دائمی کالای{" "}
              <span className="font-bold text-[#1D2433]">«{deleteTarget.title}»</span> مطمئن هستید؟
            </ModalBody>
            <ModalFooter className="justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
                انصراف
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={deleting}
                onClick={handleConfirmDelete}
              >
                حذف کالا
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      <Toast show={Boolean(toast)}>{toast}</Toast>
    </div>
  );
}
