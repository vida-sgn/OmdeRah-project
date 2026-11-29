// app/admin/users/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AdminPagination from "@/components/admin/AdminPagination";
import { useAdminUser } from "@/components/admin/AdminShell";
import { ROLE_LABELS } from "@/components/admin/adminLabels";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Toast from "@/components/ui/Toast";
import { apiErrorMessage, authFetch, type AuthUser, type ListEnvelope } from "@/lib/api";
import { toPersianDigits } from "@/lib/format";

export default function AdminUsersPage() {
  const currentAdmin = useAdminUser();
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState<number | null>(null);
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
    if (roleFilter) params.set("role", roleFilter);
    if (activeFilter) params.set("is_active", activeFilter);

    authFetch<ListEnvelope<AuthUser>>(`/api/admin/users?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setUsers(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.total_pages));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری فهرست کاربران ممکن نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, query, roleFilter, activeFilter]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setQuery(searchInput.trim());
    setPage(1);
  };

  const toggleUserStatus = async (target: AuthUser) => {
    const nextActive = target.is_active === false;
    setTogglingId(target.id);
    try {
      const updated = await authFetch<AuthUser>(`/api/admin/users/${target.id}/status`, {
        method: "PATCH",
        body: { is_active: nextActive },
      });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setToast(nextActive ? "حساب کاربر فعال شد." : "حساب کاربر مسدود شد.");
    } catch (err) {
      setToast(apiErrorMessage(err, "تغییر وضعیت کاربر ممکن نشد."));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="مدیریت کاربران"
        description="جستجو، فیلتر نقش و فعال یا مسدودسازی حساب کاربران پلتفرم"
      />

      <Card padding="md">
        <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <Input
              id="admin-users-search"
              placeholder="جستجو بر اساس شماره همراه یا ایمیل..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              leftElement={<Search className="h-4 w-4 text-[#687385]" />}
            />
          </div>

          <Select
            aria-label="فیلتر نقش"
            value={roleFilter}
            onValueChange={(val) => {
              setRoleFilter(val);
              setPage(1);
            }}
            options={[
              { value: "", label: "همه نقش‌ها" },
              { value: "buyer", label: "خریدار" },
              { value: "seller", label: "تأمین‌کننده" },
              { value: "admin", label: "مدیر" },
            ]}
          />

          <div className="flex gap-2">
            <Select
              aria-label="فیلتر وضعیت"
              containerClassName="flex-1"
              value={activeFilter}
              onValueChange={(val) => {
                setActiveFilter(val);
                setPage(1);
              }}
              options={[
                { value: "", label: "همه وضعیت‌ها" },
                { value: "true", label: "فعال" },
                { value: "false", label: "مسدود" },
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
        ) : users.length === 0 ? (
          <EmptyState title="کاربری یافت نشد" description="فیلترهای جستجو را تغییر دهید." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-right text-[12px]">
              <thead className="border-b border-[#EAECF0] bg-[#F9FAFB] text-[#475467]">
                <tr>
                  <th className="px-4 py-3 font-bold">شناسه</th>
                  <th className="px-4 py-3 font-bold">شماره همراه</th>
                  <th className="px-4 py-3 font-bold">ایمیل</th>
                  <th className="px-4 py-3 font-bold">نقش</th>
                  <th className="px-4 py-3 font-bold">امنیت</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECF0]">
                {users.map((user) => {
                  const isSelf = currentAdmin?.id === user.id;
                  const isActive = user.is_active !== false;
                  return (
                    <tr key={user.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-3 text-[#687385]">#{toPersianDigits(user.id)}</td>
                      <td dir="ltr" className="px-4 py-3 text-right font-bold text-[#1D2433]">
                        {toPersianDigits(`0${user.phone}`)}
                      </td>
                      <td dir="ltr" className="px-4 py-3 text-right text-[#475467]">
                        {user.email || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={user.role === "admin" ? "info" : "neutral"} size="sm">
                          {ROLE_LABELS[user.role]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#475467]">
                        {user.has_password ? "رمز فعال" : "OTP"}
                        {user.email_verified ? " · ایمیل تأییدشده" : ""}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={isActive ? "success" : "danger"} size="sm">
                          {isActive ? "فعال" : "مسدود"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          variant={isActive ? "outline-brand" : "secondary"}
                          size="xs"
                          disabled={isSelf}
                          isLoading={togglingId === user.id}
                          onClick={() => toggleUserStatus(user)}
                          title={isSelf ? "امکان مسدود کردن حساب خودتان وجود ندارد" : undefined}
                        >
                          {isSelf ? "حساب شما" : isActive ? "مسدود کردن" : "فعال‌سازی"}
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

      <Toast show={Boolean(toast)}>{toast}</Toast>
    </div>
  );
}
