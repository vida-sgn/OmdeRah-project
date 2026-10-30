// app/(dashboard)/buyer/dashboard/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل خریدار",
};

export default function BuyerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
