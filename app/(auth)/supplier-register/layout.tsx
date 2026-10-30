// app/(auth)/supplier-register/layout.tsx
import type { Metadata } from "next";

// عنوان مشترک هر چهار مرحله ثبت‌نام تأمین‌کننده
export const metadata: Metadata = {
  title: "ثبت‌نام تأمین‌کننده",
};

export default function SupplierRegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
