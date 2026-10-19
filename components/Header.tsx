// components/Header.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Menu, ChevronDown } from "lucide-react";
import AuthModal from "./AuthModal";

export default function Header() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultRole, setAuthDefaultRole] = useState<"buyer" | "supplier">("buyer");

  const openAuth = (role: "buyer" | "supplier" = "buyer") => {
    setAuthDefaultRole(role);
    setIsAuthOpen(true);
  };

  return (
    <header className="w-full bg-white border-b border-[#DFE3EB] sticky top-0 z-50" dir="rtl">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="h-[72px] flex items-center justify-between gap-6 border-b border-[#F1F3F7]">
          {/* لوگو */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white shadow-xs">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="8" r="3.5" />
                <circle cx="8.5" cy="15" r="3.5" />
                <circle cx="15.5" cy="15" r="3.5" />
              </svg>
            </div>
            <span className="text-[22px] font-bold text-[#1D2433] tracking-tight">عمده‌راه</span>
          </Link>

          {/* جستجو */}
          <div className="flex-1 max-w-[640px]">
            <div className="relative flex items-center w-full h-[42px] rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 focus-within:border-[#D92D43] focus-within:bg-white transition-colors">
              <Search className="w-4 h-4 text-[#687385] ml-2.5 shrink-0" />
              <input
                type="text"
                placeholder="نام کالا، دسته‌بندی یا تأمین‌کننده"
                className="w-full bg-transparent text-[13px] text-[#1D2433] placeholder-[#687385] focus:outline-none"
              />
              <ChevronDown className="w-4 h-4 text-[#687385] mr-2 shrink-0 cursor-pointer" />
            </div>
          </div>

          {/* دکمه‌های ورود / ثبت‌نام و ثبت درخواست خرید */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openAuth("buyer")}
              className="text-[13px] font-medium text-[#1D2433] hover:text-[#D92D43] px-2 py-2 transition-colors cursor-pointer"
            >
              ورود
            </button>

            <span className="w-[1px] h-4 bg-[#DFE3EB]" />

            {/* کلیک روی ثبت‌نام مستقیم صفحه /login (تصویر ۶ فیگما) را باز می‌کند */}
            <Link
              href="/login"
              className="text-[13px] font-medium text-[#1D2433] hover:text-[#D92D43] px-2 py-2 transition-colors"
            >
              ثبت‌نام
            </Link>

            <Link
              href="/buyer/dashboard"
              className="h-[40px] px-4 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
            >
              ثبت درخواست خرید
            </Link>
          </div>
        </div>

        {/* منوی ناوبری */}
        <div className="h-[48px] flex items-center justify-between text-[13px]">
          <nav className="flex items-center gap-6">
            <button className="flex items-center gap-2 font-semibold text-[#1D2433] hover:text-[#D92D43] cursor-pointer">
              <Menu className="w-4 h-4 text-[#687385]" />
              <span>دسته‌بندی کالاها</span>
            </button>
            <Link href="/search" className="font-semibold text-[#D92D43]">کالاهای عمده</Link>
            <Link href="/search" className="text-[#687385] hover:text-[#1D2433] transition-colors">تأمین‌کنندگان</Link>
            <Link href="/buyer/dashboard" className="text-[#687385] hover:text-[#1D2433] transition-colors">درخواست‌های خرید</Link>
            <Link href="/supplier-register" className="text-[#687385] hover:text-[#1D2433] transition-colors">فروشنده شوید</Link>
            <Link href="/seller/dashboard" className="text-[#687385] hover:text-[#1D2433] transition-colors">پنل فروشنده</Link>
          </nav>
          <div className="text-[12px] text-[#687385]">
            مشاوره خرید: <span className="font-medium text-[#1D2433] dir-ltr inline-block">۰۲۱-۹۱۰۸۲۰۰۰</span>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultRole={authDefaultRole}
      />
    </header>
  );
}