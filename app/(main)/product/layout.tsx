// app/(main)/product/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "جزئیات کالا",
};

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
