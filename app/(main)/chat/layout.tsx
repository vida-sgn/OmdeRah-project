// app/(main)/chat/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "گفتگو و مذاکره",
};

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return children;
}
