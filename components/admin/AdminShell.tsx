// components/admin/AdminShell.tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Box,
  ClipboardList,
  FolderTree,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  Store,
  Users,
  X,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import { ApiError, authFetch, clearToken, getToken, type AuthUser } from "@/lib/api";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";

const AdminUserContext = createContext<AuthUser | null>(null);

export const useAdminUser = () => useContext(AdminUserContext);

const ADMIN_NAV = [
  { id: "dashboard", label: "داشبورد", href: "/admin", icon: LayoutGrid },
  { id: "suppliers", label: "تأمین‌کنندگان", href: "/admin/suppliers", icon: Store },
  { id: "users", label: "کاربران", href: "/admin/users", icon: Users },
  { id: "products", label: "کالاها", href: "/admin/products", icon: Box },
  { id: "categories", label: "دسته‌بندی‌ها", href: "/admin/categories", icon: FolderTree },
  { id: "orders", label: "سفارش‌ها", href: "/admin/orders", icon: Package },
  { id: "buy-requests", label: "درخواست‌های خرید", href: "/admin/buy-requests", icon: ClipboardList },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<"loading" | "authorized" | "forbidden">("loading");
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);

  const drawerOpen = mobileOpenPath === pathname;

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      const token = getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const me = await authFetch<AuthUser>("/api/auth/me");
        if (!active) return;

        if (me.role !== "admin") {
          setStatus("forbidden");
          return;
        }

        setAdminUser(me);
        setStatus("authorized");
      } catch (error) {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          clearToken();
          router.replace("/login");
          return;
        }
        setStatus("forbidden");
      }
    };

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = () => {
    clearToken();
    router.push("/login");
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-6" dir="rtl">
        <Card padding="lg" className="w-full max-w-[360px] text-center text-[13px] text-[#687385]">
          در حال بررسی دسترسی پنل مدیریت...
        </Card>
      </div>
    );
  }

  if (status === "forbidden") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-6" dir="rtl">
        <Card padding="lg" className="w-full max-w-[440px] space-y-4 text-center">
          <ShieldAlert className="mx-auto h-11 w-11 text-[#D92D43]" />
          <div className="space-y-1.5">
            <h1 className="text-[18px] font-bold text-[#1D2433]">دسترسی غیرمجاز (۴۰۳)</h1>
            <p className="text-[13px] leading-6 text-[#687385]">
              این بخش فقط برای مدیران سیستم عمده‌راه در دسترس است.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button variant="primary" size="sm" href="/">
              بازگشت به صفحه اصلی
            </Button>
            <Button variant="secondary" size="sm" href="/login">
              ورود با حساب دیگر
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const isNavActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Logo size="sm" href="/" inverted />
          <button
            type="button"
            onClick={() => setMobileOpenPath(null)}
            aria-label="بستن منو"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-gray-300 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1 border-t border-white/10 px-2 pt-3 text-right">
          <div className="text-[11px] text-gray-400">پنل مدیریت عمده‌راه</div>
          <div className="text-[13px] font-bold text-white">ادمین سیستم</div>
          {adminUser && (
            <div dir="ltr" className="text-right text-[11px] text-gray-400">
              {toPersianDigits(`0${adminUser.phone}`)}
            </div>
          )}
        </div>

        <nav className="space-y-1" aria-label="منوی مدیریت">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpenPath(null)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-[40px] w-full items-center gap-2.5 rounded-[8px] px-3 text-[12px] transition-colors",
                  active
                    ? "bg-white/10 font-bold text-white"
                    : "font-medium text-gray-300 hover:bg-white/5 hover:text-white"
                )}
              >
                {active && (
                  <span className="absolute bottom-2 right-0 top-2 w-1 rounded-l-full bg-[#D92D43]" />
                )}
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[#D92D43]" : "text-gray-400")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/"
          className="flex h-[36px] items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
        >
          <span>بازگشت به بازار</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-[36px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-medium text-[#F97066] transition-colors hover:bg-white/5"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>خروج از حساب</span>
        </button>
      </div>
    </div>
  );

  return (
    <AdminUserContext.Provider value={adminUser}>
      <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA] lg:flex-row" dir="rtl">
        {/* موبایل: هدر چسبان با دکمه منو */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#1D2433] px-4 text-white lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpenPath(pathname)}
              aria-label="باز کردن منوی مدیریت"
              aria-expanded={drawerOpen}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-white/15 bg-white/5 text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-[14px] font-bold">پنل مدیریت عمده‌راه</span>
          </div>
          <Link href="/" className="text-[11px] text-gray-300 hover:text-white">
            بازار
          </Link>
        </header>

        {/* موبایل: منوی کشویی */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileOpenPath(null)}
              aria-hidden="true"
            />
            <aside className="relative z-10 h-full w-[260px] max-w-[80vw] overflow-y-auto bg-[#1D2433] text-white shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* دسکتاپ: سایدبار ثابت */}
        <aside className="hidden w-[250px] shrink-0 bg-[#1D2433] text-white lg:block lg:min-h-screen">
          {sidebarContent}
        </aside>

        <main className="mx-auto w-full max-w-[1220px] flex-1 p-5 sm:p-6 lg:p-7">{children}</main>
      </div>
    </AdminUserContext.Provider>
  );
}
