// components/Header.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, X } from "lucide-react";
import AuthModal from "./AuthModal";
import Button from "./ui/Button";
import Logo from "./ui/Logo";
import { mainNav, site } from "@/lib/site";
import { cn } from "@/lib/cn";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authDefaultRole, setAuthDefaultRole] = useState<"buyer" | "supplier">("buyer");
  const [query, setQuery] = useState("");
  // منوی موبایل با مسیر باز شدن کلید می‌شود؛ با تغییر مسیر خودکار بسته می‌شود
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isMenuOpen = menuPath === pathname;
  const closeMenu = () => setMenuPath(null);
  const toggleMenu = () => setMenuPath(isMenuOpen ? null : pathname);

  const openAuth = (role: "buyer" | "supplier" = "buyer") => {
    setAuthDefaultRole(role);
    setIsAuthOpen(true);
    closeMenu();
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeMenu();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  const isActive = (href: string) =>
    href === "/search" ? pathname === "/search" || pathname === "/product" : pathname === href;

  const searchField = (
    <form
      onSubmit={submitSearch}
      role="search"
      className="flex h-[42px] w-full items-center rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 transition-colors focus-within:border-[#D92D43] focus-within:bg-white"
    >
      <Search aria-hidden="true" className="ml-2.5 h-4 w-4 shrink-0 text-[#687385]" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="نام کالا، دسته‌بندی یا تأمین‌کننده"
        aria-label="جستجوی کالا"
        className="w-full min-w-0 bg-transparent text-[13px] text-[#1D2433] placeholder-[#687385] focus:outline-none"
      />
      <Button type="submit" variant="primary" size="xs" className="mr-2 hidden sm:inline-flex">
        جستجو
      </Button>
    </form>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#DFE3EB] bg-white" dir="rtl">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex h-[72px] items-center justify-between gap-4 lg:gap-6">
          <Logo size="md" />

          <div className="hidden flex-1 max-w-[640px] md:block">{searchField}</div>

          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <Button variant="ghost" size="sm" onClick={() => openAuth("buyer")}>
              ورود
            </Button>

            <span aria-hidden="true" className="h-4 w-[1px] bg-[#DFE3EB]" />

            <Button variant="ghost" size="sm" href="/login">
              ثبت‌نام
            </Button>

            <Button variant="primary" size="md" href="/buyer/dashboard">
              ثبت درخواست خرید
            </Button>
          </div>

          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "بستن منو" : "باز کردن منو"}
            className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#DFE3EB] text-[#1D2433] transition-colors hover:border-[#D92D43] hover:text-[#D92D43] lg:hidden cursor-pointer"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="hidden h-[48px] items-center justify-between text-[13px] lg:flex">
          <nav aria-label="ناوبری اصلی" className="flex items-center gap-6">
            <Link
              href="/search"
              className="flex items-center gap-2 font-semibold text-[#1D2433] transition-colors hover:text-[#D92D43]"
            >
              <Menu aria-hidden="true" className="h-4 w-4 text-[#687385]" />
              <span>دسته‌بندی کالاها</span>
            </Link>

            {mainNav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "transition-colors",
                  isActive(item.href)
                    ? "font-semibold text-[#D92D43]"
                    : "text-[#687385] hover:text-[#1D2433]"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="text-[12px] text-[#687385]">
            مشاوره خرید:{" "}
            <a
              href={site.phoneHref}
              className="inline-block font-medium text-[#1D2433] hover:text-[#D92D43]"
            >
              {site.phone}
            </a>
          </div>
        </div>

        {isMenuOpen && (
          <div id="mobile-menu" className="space-y-4 border-t border-[#F1F3F7] py-4 lg:hidden">
            <div className="md:hidden">{searchField}</div>

            <nav aria-label="ناوبری موبایل" className="grid grid-cols-1 gap-1">
              {mainNav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMenu}
                  className={cn(
                    "rounded-[8px] px-3 py-2 text-[13px] transition-colors",
                    isActive(item.href)
                      ? "bg-[#FFF0F2] font-bold text-[#D92D43]"
                      : "font-medium text-[#475467] hover:bg-[#F7F8FA]"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 border-t border-[#F1F3F7] pt-3">
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => openAuth("buyer")}>
                ورود
              </Button>
              <Button variant="outline-brand" size="sm" className="flex-1" href="/login">
                ثبت‌نام
              </Button>
              <Button variant="primary" size="sm" className="flex-1" href="/buyer/dashboard">
                درخواست خرید
              </Button>
            </div>
          </div>
        )}
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultRole={authDefaultRole}
      />
    </header>
  );
}
