import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vazirmatn",
});

export const metadata: Metadata = {
  title: "عمده‌راه | بازار آنلاین خرید و فروش عمده",
  description: "کالای مورد نیاز کسب‌وکارتان را پیدا کنید؛ قیمت بگیرید و بی‌واسطه معامله کنید.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="font-sans bg-[#F7F8FA] text-[#1D2433] antialiased">
        {children}
      </body>
    </html>
  );
}