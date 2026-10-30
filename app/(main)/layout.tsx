// app/(main)/layout.tsx
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function MainWithHeaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col" dir="rtl">
      <Header />
      <div className="flex-1 w-full">{children}</div>
      <Footer />
    </div>
  );
}