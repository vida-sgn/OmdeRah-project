// app/(dashboard)/buyer/settings/page.tsx
import type { Metadata } from "next";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import AccountSecurityPanel from "@/components/auth/AccountSecurityPanel";

export const metadata: Metadata = {
  title: "تنظیمات حساب کاربری",
};

export default function BuyerSettingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="تنظیمات حساب و امنیت"
        description="مدیریت رمز عبور و تأیید ایمیل حساب خریدار"
      />
      <AccountSecurityPanel />
    </div>
  );
}
