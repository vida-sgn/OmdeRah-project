// app/admin/categories/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import Toast from "@/components/ui/Toast";
import { apiErrorMessage, authFetch, getJSON, type ApiCategory } from "@/lib/api";
import { faNumber, toPersianDigits } from "@/lib/format";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Create/Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ApiCategory | null>(null);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<ApiCategory | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    let active = true;
    getJSON<ApiCategory[]>("/api/categories")
      .then((list) => {
        if (!active) return;
        setCategories(list);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری دسته‌بندی‌ها ممکن نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setSlug("");
    setTitle("");
    setSortOrder(String(categories.length + 1));
    setFormError("");
    setFormOpen(true);
  };

  const openEditModal = (cat: ApiCategory) => {
    setEditing(cat);
    setSlug(cat.slug);
    setTitle(cat.title);
    setSortOrder("0");
    setFormError("");
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");

    const trimmedSlug = slug.trim();
    const trimmedTitle = title.trim();
    if (!trimmedSlug || !trimmedTitle) {
      setFormError("لطفاً نامک (slug) و عنوان دسته را وارد کنید.");
      return;
    }

    const orderNum = Number.parseInt(sortOrder, 10);
    const body = {
      slug: trimmedSlug,
      title: trimmedTitle,
      sort_order: Number.isNaN(orderNum) ? 0 : orderNum,
    };

    setSaving(true);
    try {
      if (editing) {
        const updated = await authFetch<ApiCategory>(`/api/admin/categories/${editing.id}`, {
          method: "PATCH",
          body,
        });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        setToast("دسته‌بندی ویرایش شد.");
      } else {
        const created = await authFetch<ApiCategory>("/api/admin/categories", {
          method: "POST",
          body,
        });
        setCategories((prev) => [...prev, created]);
        setToast("دسته‌بندی جدید ایجاد شد.");
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(apiErrorMessage(err, "ذخیره دسته‌بندی ممکن نشد."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authFetch(`/api/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setToast("دسته‌بندی حذف شد.");
      setDeleteTarget(null);
    } catch (err) {
      setToast(apiErrorMessage(err, "حذف دسته‌بندی ممکن نشد."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="مدیریت دسته‌بندی‌ها"
        description="افزودن، ویرایش و حذف دسته‌بندی‌های اصلی بازار"
        actions={
          <Button type="button" variant="primary" size="sm" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            افزودن دسته‌بندی
          </Button>
        }
      />

      {error && (
        <Card padding="md" className="border-[#FECDCA] bg-[#FEF3F2] text-[13px] text-[#B42318]">
          {error}
        </Card>
      )}

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-[13px] text-[#687385]">در حال بارگذاری...</div>
        ) : categories.length === 0 ? (
          <EmptyState
            title="دسته‌بندی‌ای ثبت نشده است"
            description="اولین دسته‌بندی را ایجاد کنید."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">شناسه</th>
                  <th className="px-4 py-3 font-bold">عنوان</th>
                  <th className="px-4 py-3 font-bold">نامک (Slug)</th>
                  <th className="px-4 py-3 font-bold">تعداد کالا</th>
                  <th className="px-4 py-3 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 text-[#687385]">#{toPersianDigits(cat.id)}</td>
                    <td className="px-4 py-3 font-bold text-[#1D2433]">{cat.title}</td>
                    <td dir="ltr" className="px-4 py-3 text-right font-mono text-[11px] text-[#475467]">
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3 text-[#475467]">{faNumber(cat.product_count)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => openEditModal(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          ویرایش
                        </Button>
                        <Button
                          type="button"
                          variant="outline-brand"
                          size="xs"
                          onClick={() => setDeleteTarget(cat)}
                          aria-label={`حذف ${cat.title}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        size="md"
        ariaLabel={editing ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}
      >
        <form onSubmit={handleSave}>
          <ModalHeader
            title={editing ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی جدید"}
            onClose={() => setFormOpen(false)}
          />
          <ModalBody className="space-y-4">
            <Input
              id="cat-title"
              label="عنوان فارسی دسته‌بندی"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="مثال: محصولات شیمیایی"
            />
            <Input
              id="cat-slug"
              label="نامک انگلیسی (Slug)"
              dir="ltr"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="chemicals"
              className="text-left"
            />
            <Input
              id="cat-sort"
              label="ترتیب نمایش"
              type="number"
              dir="ltr"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              error={formError}
              className="text-left"
            />
          </ModalBody>
          <ModalFooter className="justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              انصراف
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saving}>
              {editing ? "ذخیره تغییرات" : "ایجاد دسته‌بندی"}
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        ariaLabel="تأیید حذف دسته‌بندی"
      >
        {deleteTarget && (
          <>
            <ModalHeader title="حذف دسته‌بندی" onClose={() => setDeleteTarget(null)} />
            <ModalBody className="text-right text-[13px] leading-6 text-[#475467]">
              آیا از حذف دسته‌بندی{" "}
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
                onClick={handleDelete}
              >
                حذف دسته‌بندی
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>

      <Toast show={Boolean(toast)}>{toast}</Toast>
    </div>
  );
}
