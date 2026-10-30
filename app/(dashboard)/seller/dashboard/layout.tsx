// app/(dashboard)/seller/dashboard/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل فروشنده",
};

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
