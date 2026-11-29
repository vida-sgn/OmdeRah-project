// app/admin/suppliers/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Eye, FileText } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import { REGISTRATION_STATUS_META } from "@/components/admin/adminLabels";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import Toast from "@/components/ui/Toast";
import {
  apiErrorMessage,
  authFetch,
  type ApiAdminSupplierRegistration,
  type ApiRegistrationStatus,
  type ListEnvelope,
} from "@/lib/api";
import { faDate, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

const STATUS_TABS: { id: string; label: string }[] = [
  { id: "", label: "همه" },
  { id: "submitted", label: "در انتظار بررسی" },
  { id: "under_review", label: "در حال بررسی" },
  { id: "approved", label: "تأییدشده" },
  { id: "rejected", label: "ردشده" },
  { id: "suspended", label: "تعلیق‌شده" },
];

export default function AdminSuppliersPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ApiAdminSupplierRegistration[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Detail modal & moderation state
  const [selected, setSelected] = useState<ApiAdminSupplierRegistration | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [reason, setReason] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), per_page: "12" });
    if (statusFilter) params.set("status", statusFilter);

    authFetch<ListEnvelope<ApiAdminSupplierRegistration>>(
      `/api/admin/suppliers?${params.toString()}`
    )
      .then((res) => {
        if (!active) return;
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.total_pages));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری فهرست تأمین‌کنندگان ممکن نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  const openDetail = async (id: number) => {
    setLoadingDetail(true);
    setReason("");
    try {
      const detail = await authFetch<ApiAdminSupplierRegistration>(`/api/admin/suppliers/${id}`);
      setSelected(detail);
      setReason(detail.status_reason ?? "");
    } catch (err) {
      setToast(apiErrorMessage(err, "دریافت جزئیات پرونده ممکن نشد."));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleStatusChange = async (
    nextStatus: Extract<ApiRegistrationStatus, "under_review" | "approved" | "rejected" | "suspended">
  ) => {
    if (!selected) return;
    setUpdatingStatus(true);
    try {
      const updated = await authFetch<ApiAdminSupplierRegistration>(
        `/api/admin/suppliers/${selected.id}/status`,
        {
          method: "PATCH",
          body: { status: nextStatus, reason: reason.trim() },
        }
      );
      setSelected(updated);
      setItems((prev) => prev.map((row) => (row.id === updated.id ? updated : row)));
      setToast("وضعیت پرونده تأمین‌کننده به‌روزرسانی شد.");
    } catch (err) {
      setToast(apiErrorMessage(err, "به‌روزرسانی وضعیت ممکن نشد."));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="مدیریت و احراز هویت تأمین‌کنندگان"
        description="بررسی پرونده‌های ثبت‌نام، مدارک بارگذاری‌شده و تأیید، رد یا تعلیق حساب تأمین‌کنندگان"
      />

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id || "all"}
            type="button"
            onClick={() => {
              setStatusFilter(tab.id);
              setPage(1);
            }}
            className={cn(
              "cursor-pointer rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold transition-colors",
              statusFilter === tab.id
                ? "border-[#D92D43] bg-[#FFF0F2] text-[#D92D43]"
                : "border-[#DFE3EB] bg-white text-[#475467] hover:bg-[#F7F8FA]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <Card padding="md" className="border-[#FECDCA] bg-[#FEF3F2] text-[13px] text-[#B42318]">
          {error}
        </Card>
      )}

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[13px] text-[#687385]">در حال بارگذاری...</div>
        ) : items.length === 0 ? (
          <EmptyState
            title="پرونده‌ای یافت نشد"
            description="در این وضعیت پرونده ثبت‌نامی وجود ندارد."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">کد پیگیری</th>
                  <th className="px-4 py-3 font-bold">نام حقوقی / کسب‌وکار</th>
                  <th className="px-4 py-3 font-bold">استان / شهر</th>
                  <th className="px-4 py-3 font-bold">نماینده</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">به‌روزرسانی</th>
                  <th className="px-4 py-3 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {items.map((row) => {
                  const meta = REGISTRATION_STATUS_META[row.status];
                  return (
                    <tr key={row.id} className="hover:bg-[#F9FAFB]">
                      <td dir="ltr" className="px-4 py-3 text-right font-mono text-[11px] text-[#475467]">
                        {row.tracking_code || `#${toPersianDigits(row.id)}`}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#1D2433]">
                        {row.legal_name || "بدون نام"}
                      </td>
                      <td className="px-4 py-3 text-[#475467]">
                        {[row.province, row.city].filter(Boolean).join("، ") || "—"}
                      </td>
                      <td className="px-4 py-3 text-[#475467]">
                        {row.representative_name || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.variant} size="sm">
                          {meta.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#687385]">{faDate(row.updated_at)}</td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => openDetail(row.id)}
                          isLoading={loadingDetail && selected?.id === row.id}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          بررسی پرونده
                        </Button>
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
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="lg"
        ariaLabel="جزئیات پرونده تأمین‌کننده"
      >
        {selected && (
          <>
            <ModalHeader
              title={selected.legal_name || `پرونده شماره ${toPersianDigits(selected.id)}`}
              description={
                selected.tracking_code
                  ? `کد پیگیری: ${selected.tracking_code}`
                  : `شناسه کاربر: ${toPersianDigits(selected.user_id)}`
              }
              onClose={() => setSelected(null)}
            />
            <ModalBody className="space-y-5 text-right text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#687385]">وضعیت فعلی:</span>
                <Badge variant={REGISTRATION_STATUS_META[selected.status].variant} size="md">
                  {REGISTRATION_STATUS_META[selected.status].label}
                </Badge>
                {selected.status_reason && (
                  <span className="text-[11px] text-[#B42318]">
                    (توضیح: {selected.status_reason})
                  </span>
                )}
              </div>

              <div className="grid gap-3 rounded-[10px] border border-[#EAECF0] bg-[#F9FAFB] p-4 sm:grid-cols-2">
                <div>
                  <span className="text-[#687385]">نوع کسب‌وکار: </span>
                  <span className="font-semibold text-[#1D2433]">{selected.business_type || "—"}</span>
                </div>
                <div>
                  <span className="text-[#687385]">شناسه ملی: </span>
                  <span dir="ltr" className="font-semibold text-[#1D2433]">{selected.national_id || "—"}</span>
                </div>
                <div>
                  <span className="text-[#687385]">کد اقتصادی: </span>
                  <span dir="ltr" className="font-semibold text-[#1D2433]">{selected.economic_code || "—"}</span>
                </div>
                <div>
                  <span className="text-[#687385]">زمینه فعالیت: </span>
                  <span className="font-semibold text-[#1D2433]">{selected.activity_field || "—"}</span>
                </div>
                <div>
                  <span className="text-[#687385]">نماینده: </span>
                  <span className="font-semibold text-[#1D2433]">
                    {selected.representative_name || "—"} ({selected.representative_role || "—"})
                  </span>
                </div>
                <div>
                  <span className="text-[#687385]">موبایل نماینده: </span>
                  <span dir="ltr" className="font-semibold text-[#1D2433]">
                    {selected.representative_mobile || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-[#687385]">صاحب مجوز: </span>
                  <span className="font-semibold text-[#1D2433]">{selected.owner_name || "—"}</span>
                </div>
                <div>
                  <span className="text-[#687385]">انبار و نشانی: </span>
                  <span className="font-semibold text-[#1D2433]">
                    {[selected.province, selected.city, selected.address].filter(Boolean).join("، ") || "—"}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-[#1D2433]">مدارک بارگذاری‌شده</h4>
                {selected.documents && selected.documents.length > 0 ? (
                  <ul className="space-y-2">
                    {selected.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between rounded-[8px] border border-[#EAECF0] px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-[#D92D43]" />
                          <span className="font-semibold text-[#1D2433]">
                            {doc.doc_type === "business_license" ? "جواز کسب / پروانه" : "کارت ملی"}
                          </span>
                          <span className="text-[#687385]">({doc.original_name})</span>
                        </div>
                        <span className="text-[11px] text-[#98A2B3]">{faDate(doc.uploaded_at)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[#687385]">مدرکی بارگذاری نشده است.</p>
                )}
              </div>

              <Input
                id="supplier-status-reason"
                label="توضیح / دلیل تغییر وضعیت (اختیاری)"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="مثال: مدارک کامل و معتبر است / نقص در تصویر جواز کسب"
              />
            </ModalBody>

            <ModalFooter className="flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="success"
                  size="sm"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("approved")}
                >
                  تأیید تأمین‌کننده
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("under_review")}
                >
                  در حال بررسی
                </Button>
                <Button
                  type="button"
                  variant="outline-brand"
                  size="sm"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("rejected")}
                >
                  رد پرونده
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={updatingStatus}
                  onClick={() => handleStatusChange("suspended")}
                >
                  تعلیق حساب
                </Button>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(null)}>
                بستن
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      <Toast show={Boolean(toast)}>{toast}</Toast>
    </div>
  );
}
