// app/(dashboard)/seller/layout.tsx
"use client";

import { useState } from "react";
import DashboardSidebar, { type SidebarItem } from "@/components/dashboard/DashboardSidebar";
import { site } from "@/lib/site";
import { BarChart2, Bot, Box, ClipboardList, CreditCard, FileText, LayoutGrid } from "lucide-react";

const NAV_ITEMS: SidebarItem[] = [
  { id: "overview", label: "نمای کلی عملکرد", icon: LayoutGrid },
  { id: "products", label: "کالاهای عمده", icon: Box, badge: "۶۴" },
  { id: "orders", label: "سفارش‌ها", icon: ClipboardList, badge: "۲۳" },
  { id: "bot-negotiations", label: "مذاکرات ربات", icon: Bot, badge: "۶" },
  { id: "invoices", label: "پیش‌فاکتورها", icon: FileText },
  { id: "torob", label: "تحلیل ترب", icon: BarChart2 },
  { id: "payouts", label: "تسویه و پرداخت", icon: CreditCard },
];

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState("overview");

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA] lg:flex-row" dir="rtl">
      <DashboardSidebar
        tone="dark"
        panelTitle="پنل فروشنده"
        businessName="شالیکوبی خوشه طلایی"
        businessMeta="مازندران، بابل · حسین رضایی"
        verified
        items={NAV_ITEMS}
        activeId={activeId}
        onSelect={setActiveId}
        supportTitle="همراه رشد کسب‌وکار شما"
        supportText="پشتیبانی فروشندگان، شنبه تا پنج‌شنبه، ساعت ۹ تا ۱۸"
        supportAction={
          <a
            href={site.phoneHref}
            className="flex h-[34px] w-full items-center justify-center rounded-[8px] border border-white/15 bg-white/10 text-[11px] font-bold text-white transition-colors hover:bg-white/15"
          >
            تماس با پشتیبانی
          </a>
        }
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 p-6 lg:p-7">{children}</main>
    </div>
  );
}
