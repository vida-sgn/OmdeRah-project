// app/admin/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Box, ClipboardList, Package, Store, TrendingUp, Users } from "lucide-react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { apiErrorMessage, authFetch, type ApiAdminDashboardStats } from "@/lib/api";
import { faNumber } from "@/lib/format";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<ApiAdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    authFetch<ApiAdminDashboardStats>("/api/admin/dashboard")
      .then((data) => {
        if (!active) return;
        setStats(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(apiErrorMessage(err, "بارگذاری آمار داشبورد ممکن نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="داشبورد مدیریت عمده‌راه"
        description="نمای کلی کاربران، پرونده‌های تأمین‌کنندگان، کالاها، سفارش‌ها و درخواست‌های خرید"
        actions={
          <Button variant="primary" size="sm" href="/admin/suppliers?status=submitted">
            بررسی تأمین‌کنندگان در انتظار
          </Button>
        }
      />

      {loading && (
        <Card padding="lg" className="text-center text-[13px] text-[#687385]">
          در حال بارگذاری آمار...
        </Card>
      )}

      {error && (
        <Card padding="lg" className="border-[#FECDCA] bg-[#FEF3F2] text-[13px] text-[#B42318]">
          {error}
        </Card>
      )}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={<Users className="h-4 w-4" />}
              label="کل کاربران"
              value={faNumber(stats.total_users)}
              unit={`${faNumber(stats.total_buyers)} خریدار · ${faNumber(stats.total_sellers)} تأمین‌کننده`}
              delta={`${faNumber(stats.recent_users_7d)} کاربر جدید در ۷ روز اخیر`}
              actionLabel="مدیریت کاربران"
              actionHref="/admin/users"
            />

            <StatCard
              icon={<Store className="h-4 w-4" />}
              label="تأمین‌کنندگان در انتظار تأیید"
              value={faNumber(stats.pending_supplier_verifications)}
              highlight={stats.pending_supplier_verifications > 0}
              unit="پرونده‌های ارسالی و در حال بررسی"
              actionLabel="مشاهده پرونده‌ها"
              actionHref="/admin/suppliers"
            />

            <StatCard
              icon={<Box className="h-4 w-4" />}
              label="کل کالاهای ثبت‌شده"
              value={faNumber(stats.total_products)}
              unit="کالاهای کاتالوگ و تأمین‌کنندگان"
              actionLabel="مدیریت کالاها"
              actionHref="/admin/products"
            />

            <StatCard
              icon={<Package className="h-4 w-4" />}
              label="کل سفارش‌ها"
              value={faNumber(stats.total_orders)}
              delta={`${faNumber(stats.recent_orders_7d)} سفارش در ۷ روز اخیر`}
              actionLabel="مشاهده سفارش‌ها"
              actionHref="/admin/orders"
            />

            <StatCard
              icon={<ClipboardList className="h-4 w-4" />}
              label="کل درخواست‌های خرید (RFQ)"
              value={faNumber(stats.total_buy_requests)}
              delta={`${faNumber(stats.recent_buy_requests_7d)} درخواست در ۷ روز اخیر`}
              actionLabel="مشاهده درخواست‌ها"
              actionHref="/admin/buy-requests"
            />

            <StatCard
              icon={<TrendingUp className="h-4 w-4" />}
              label="فعالیت ۷ روز گذشته"
              value={faNumber(stats.recent_users_7d + stats.recent_orders_7d + stats.recent_buy_requests_7d)}
              unit={`${faNumber(stats.recent_users_7d)} ثبت‌نام · ${faNumber(stats.recent_orders_7d)} سفارش · ${faNumber(stats.recent_buy_requests_7d)} استعلام`}
              actionLabel="مدیریت دسته‌بندی‌ها"
              actionHref="/admin/categories"
            />
          </div>
        </>
      )}
    </div>
  );
}
