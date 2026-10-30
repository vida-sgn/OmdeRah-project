// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "عمده‌راه | بازار آنلاین خرید و فروش عمده",
    template: "%s | عمده‌راه",
  },
  description: "پلتفرم ارتباط مستقیم خریداران عمده و تأمین‌کنندگان معتبر در سراسر ایران",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#F7F8FA] text-[#1D2433] antialiased">
        {/* فونت وزیرمتن از CDN جی‌اس‌دلیور؛ در صورت قطع بودن، Tahoma جایگزین می‌شود */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
        />
        {children}
      </body>
    </html>
  );
}