// app/(dashboard)/buyer/layout.tsx
"use client";

import { usePathname } from "next/navigation";
import DashboardSidebar, { type SidebarItem } from "@/components/dashboard/DashboardSidebar";
import Button from "@/components/ui/Button";
import { site } from "@/lib/site";
import { Bookmark, ClipboardList, FileText, LayoutGrid, MessageSquare, Package, ShieldCheck } from "lucide-react";

const NAV_ITEMS: SidebarItem[] = [
  { id: "overview", label: "نمای کلی", icon: LayoutGrid, href: "/buyer/dashboard" },
  { id: "requests", label: "درخواست‌های خرید", icon: ClipboardList, badge: "۸", href: "/buyer/dashboard" },
  { id: "negotiations", label: "مذاکرات", icon: MessageSquare, badge: "۳", href: "/buyer/negotiations" },
  { id: "invoices", label: "پیش‌فاکتورها", icon: FileText, badge: "۴", href: "/buyer/negotiations" },
  { id: "orders", label: "سفارش‌های من", icon: Package, href: "/buyer/dashboard" },
  { id: "credit", label: "اعتبار خرید امانی", icon: ShieldCheck, href: "/buyer/dashboard" },
  { id: "saved-suppliers", label: "تأمین‌کنندگان منتخب", icon: Bookmark, href: "/buyer/dashboard" },
];

export default function BuyerDashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const activeId = pathname.startsWith("/buyer/settings")
    ? "settings"
    : pathname.startsWith("/buyer/negotiations")
      ? "negotiations"
      : "overview";

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA] lg:flex-row" dir="rtl">
      <DashboardSidebar
        tone="light"
        panelTitle="پنل خریدار"
        businessName="بازرگانی سپهر"
        businessMeta="حساب نمونه · تهران"
        items={NAV_ITEMS}
        activeId={activeId}
        settingsHref="/buyer/settings"
        supportTitle="در مسیر خرید همراه شماییم"
        supportText="برای اعتبار و پیگیری سفارش از پشتیبانی راهنمایی بگیرید."
        supportAction={
          <Button variant="outline-brand" size="xs" fullWidth href={site.phoneHref}>
            تماس با پشتیبانی
          </Button>
        }
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 p-6 lg:p-7">{children}</main>
    </div>
  );
}
