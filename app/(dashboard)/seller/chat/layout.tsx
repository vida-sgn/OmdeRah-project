// app/(dashboard)/seller/chat/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "گفتگو با خریداران",
};

export default function SellerChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
