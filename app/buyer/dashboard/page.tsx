// app/buyer/dashboard/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Menu,
  ChevronDown,
  LayoutGrid,
  ClipboardList,
  MessageSquare,
  FileText,
  Package,
  ShieldCheck,
  Bookmark,
  Building2,
  Settings,
  Headphones,
  ArrowUpRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  PlusCircle,
  Box,
  Truck,
} from "lucide-react";

type OrderItem = {
  id: string;
  date: string;
  productTitle: string;
  unitPrice: string;
  image: string;
  supplierName: string;
  supplierLocation: string;
  quantity: string;
  totalPrice: string;
  statusType: "producing" | "loaded" | "transit" | "delivered";
  statusLabel: string;
};

const INITIAL_ORDERS: OrderItem[] = [
  {
    id: "۱۴۰۵-۰۸۴۲",
    date: "۱۲ مهر ۱۴۰۵",
    productTitle: "برنج طارم هاشمی درجه یک",
    unitPrice: "هر کیلو ۱۳۰,۰۰۰ تومان",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80",
    supplierName: "شالیکوبی خوشه طلایی",
    supplierLocation: "مازندران · بابل",
    quantity: "۱,۰۰۰ کیلوگرم",
    totalPrice: "۱۳۰,۰۰۰,۰۰۰",
    statusType: "producing",
    statusLabel: "در حال تولید",
  },
  {
    id: "۱۴۰۵-۰۸۳۹",
    date: "۱۱ مهر ۱۴۰۵",
    productTitle: "پسته اکبری صادراتی",
    unitPrice: "هر کیلو ۸۴۰,۰۰۰ تومان",
    image:
      "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=300&q=80",
    supplierName: "خشکبار سبز کرمان",
    supplierLocation: "کرمان",
    quantity: "۱۰۰ کیلوگرم",
    totalPrice: "۸۴,۰۰۰,۰۰۰",
    statusType: "loaded",
    statusLabel: "بارگیری‌شده",
  },
  {
    id: "۱۴۰۵-۰۸۳۳",
    date: "۱۰ مهر ۱۴۰۵",
    productTitle: "برنج فجر سورت‌شده",
    unitPrice: "هر کیلو ۹۸,۰۰۰ تومان",
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
    supplierName: "تعاونی شالیکاران خزر",
    supplierLocation: "مازندران · آمل",
    quantity: "۵۰۰ کیلوگرم",
    totalPrice: "۴۹,۰۰۰,۰۰۰",
    statusType: "transit",
    statusLabel: "در مسیر",
  },
  {
    id: "۱۴۰۵-۰۸۲۱",
    date: "۸ مهر ۱۴۰۵",
    productTitle: "برنج صدری دم‌سیاه گیلان",
    unitPrice: "هر کیلو ۱۶۰,۰۰۰ تومان",
    image:
      "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=300&q=80",
    supplierName: "بازرگانی برنج شمال",
    supplierLocation: "گیلان · رشت",
    quantity: "۳۰۰ کیلوگرم",
    totalPrice: "۴۸,۰۰۰,۰۰۰",
    statusType: "delivered",
    statusLabel: "تحویل‌شده",
  },
  {
    id: "۱۴۰۵-۰۸۱۵",
    date: "۶ مهر ۱۴۰۵",
    productTitle: "برنج نیم‌دانه هاشمی",
    unitPrice: "هر کیلو ۸۲,۰۰۰ تومان",
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
    supplierName: "عمده‌فروشی دانه سبز",
    supplierLocation: "تهران · بازار مولوی",
    quantity: "۲۰۰ کیلوگرم",
    totalPrice: "۱۶,۴۰۰,۰۰۰",
    statusType: "delivered",
    statusLabel: "تحویل‌شده",
  },
];

export default function BuyerDashboardPage() {
  const [activeNav, setActiveNav] = useState<string>("overview");
  const [requestText, setRequestText] = useState<string>(
    "خرید ۱,۰۰۰ کیلوگرم برنج طارم هاشمی · تحویل در تهران"
  );
  const [activeRequestsCount, setActiveRequestsCount] = useState<number>(8);
  const [requestPublishedToast, setRequestPublishedToast] =
    useState<boolean>(false);
  const [creditModalOpen, setCreditModalOpen] = useState<boolean>(false);

  const toPersianDigits = (n: number | string) =>
    String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  const handlePublishRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText.trim()) return;
    setActiveRequestsCount((c) => c + 1);
    setRequestPublishedToast(true);
    setTimeout(() => setRequestPublishedToast(false), 3000);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col" dir="rtl">
      {/* نوتیفیکیشن انتشار درخواست جدید */}
      {requestPublishedToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#1D2433] text-white text-[12px] font-medium px-4 py-3 rounded-[10px] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#169B62]" />
          <span>
            درخواست خرید عمده شما با موفقیت برای تأمین‌کنندگان منتشر شد!
          </span>
        </div>
      )}

      {/* مودال جزئیات اعتبار خرید امانی */}
      {creditModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCreditModalOpen(false)}
        >
          <div
            className="bg-white rounded-[16px] border border-[#DFE3EB] max-w-[420px] w-full p-6 space-y-4 text-right shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F1F3F7] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#D92D43]" />
                <h3 className="text-[15px] font-bold text-[#1D2433]">
                  جزئیات اعتبار خرید امانی
                </h3>
              </div>
              <button
                onClick={() => setCreditModalOpen(false)}
                className="text-[12px] text-[#687385] hover:text-[#1D2433] cursor-pointer"
              >
                بستن ✕
              </button>
            </div>
            <div className="space-y-2.5 text-[12px]">
              <div className="flex justify-between py-1.5 border-b border-[#F1F3F7]">
                <span className="text-[#687385]">سقف کل اعتبار مصوب:</span>
                <span className="font-bold text-[#1D2433]">
                  ۵۰۰,۰۰۰,۰۰۰ تومان
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F1F3F7]">
                <span className="text-[#687385]">اعتبار استفاده‌شده:</span>
                <span className="font-bold text-[#D92D43]">
                  ۱۸۰,۰۰۰,۰۰۰ تومان
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#687385]">مانده قابل استفاده:</span>
                <span className="font-bold text-[#169B62]">
                  ۳۲۰,۰۰۰,۰۰۰ تومان
                </span>
              </div>
            </div>
            <button
              onClick={() => setCreditModalOpen(false)}
              className="w-full h-[40px] rounded-[8px] bg-[#D92D43] text-white text-[12px] font-bold cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}

      {/* ================= ۱. هدر بالای صفحه ================= */}
      <header className="w-full bg-white border-b border-[#DFE3EB] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="h-[68px] flex items-center justify-between gap-6 border-b border-[#F1F3F7]">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white shadow-xs">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <circle cx="8.5" cy="15" r="3.5" />
                  <circle cx="15.5" cy="15" r="3.5" />
                </svg>
              </div>
              <span className="text-[21px] font-bold text-[#1D2433] tracking-tight">
                عمده‌راه
              </span>
            </Link>

            <div className="flex-1 max-w-[680px]">
              <div className="relative flex items-center w-full h-[40px] rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 focus-within:border-[#D92D43] focus-within:bg-white transition-colors">
                <Search className="w-4 h-4 text-[#687385] ml-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder="نام کالا، دسته‌بندی یا تأمین‌کننده"
                  className="w-full bg-transparent text-[12px] text-[#1D2433] placeholder-[#687385] focus:outline-none"
                />
                <ChevronDown className="w-4 h-4 text-[#687385] mr-2 shrink-0 cursor-pointer" />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-[12px] font-bold text-[#1D2433] px-2.5 py-1.5">
                حساب خریدار
              </span>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("quick-request-input");
                  el?.focus();
                }}
                className="h-[38px] px-4 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                ثبت درخواست خرید
              </button>
            </div>
          </div>

          <div className="h-[44px] flex items-center justify-between text-[12px]">
            <nav className="flex items-center gap-6">
              <button className="flex items-center gap-2 font-semibold text-[#1D2433] hover:text-[#D92D43] cursor-pointer">
                <Menu className="w-4 h-4 text-[#687385]" />
                <span>دسته‌بندی کالاها</span>
              </button>
              <Link href="/search" className="font-bold text-[#D92D43]">
                کالاهای عمده
              </Link>
              <Link
                href="/search"
                className="text-[#687385] hover:text-[#1D2433] transition-colors"
              >
                تأمین‌کنندگان
              </Link>
              <Link
                href="/buyer/dashboard"
                className="text-[#687385] hover:text-[#1D2433] transition-colors"
              >
                درخواست‌های خرید
              </Link>
              <Link
                href="/supplier-register"
                className="text-[#687385] hover:text-[#1D2433] transition-colors"
              >
                فروشنده شوید
              </Link>
              <Link
                href="/"
                className="text-[#687385] hover:text-[#1D2433] transition-colors"
              >
                راهنمای خرید
              </Link>
            </nav>

            <div className="text-[11px] text-[#687385]">
              مشاوره خرید:{" "}
              <span className="font-medium text-[#1D2433]">۰۲۱-۹۱۰۸۲۰۰۰</span>
            </div>
          </div>
        </div>
      </header>

      {/* ================= ۲. بدنه اصلی: سایدبار راست + محتوای داشبورد در چپ ================= */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* -------- سایدبار سمت راست (پنل خریدار) -------- */}
        <aside className="w-full lg:w-[250px] bg-white border-l border-[#DFE3EB] p-5 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            <div className="px-2 space-y-0.5 text-right">
              <h2 className="text-[14px] font-bold text-[#1D2433]">
                پنل خریدار
              </h2>
              <p className="text-[11px] text-[#98A2B3]">
                مدیریت خرید عمده کسب‌وکار
              </p>
            </div>

            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => setActiveNav("overview")}
                className={`w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] transition-colors cursor-pointer ${
                  activeNav === "overview"
                    ? "bg-[#FFF0F2] text-[#D92D43] font-bold"
                    : "text-[#475467] hover:bg-[#F7F8FA] font-medium"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutGrid className="w-4 h-4 text-[#D92D43]" />
                  <span>نمای کلی</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("requests")}
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <ClipboardList className="w-4 h-4 text-[#687385]" />
                  <span>درخواست‌های خرید</span>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] flex items-center justify-center font-bold">
                  {toPersianDigits(activeRequestsCount)}
                </span>
              </button>

              <Link
                href="/buyer/negotiations"
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4 text-[#687385]" />
                  <span>مذاکرات</span>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] flex items-center justify-center font-bold">
                  ۳
                </span>
              </Link>

              <Link
                href="/buyer/negotiations"
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#687385]" />
                  <span>پیش‌فاکتورها</span>
                </div>
                <span className="w-5 h-5 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] flex items-center justify-center font-bold">
                  ۴
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setActiveNav("orders")}
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-[#687385]" />
                  <span>سفارش‌های من</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCreditModalOpen(true)}
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#687385]" />
                  <span>اعتبار خرید امانی</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("saved")}
                className="w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Bookmark className="w-4 h-4 text-[#687385]" />
                  <span>تأمین‌کنندگان منتخب</span>
                </div>
              </button>
            </nav>

            <div className="pt-4 border-t border-[#F1F3F7] space-y-1">
              <button
                type="button"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-[#687385]" />
                <span>اطلاعات کسب‌وکار</span>
              </button>
              <button
                type="button"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#687385]" />
                <span>تنظیمات حساب</span>
              </button>
            </div>
          </div>

          <div className="pt-8 space-y-4">
            <div className="bg-[#F7F8FA] rounded-[12px] border border-[#DFE3EB] p-4 space-y-2.5 text-right">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#1D2433]">
                  در مسیر خرید همراه شماییم
                </span>
                <Headphones className="w-4 h-4 text-[#D92D43] shrink-0" />
              </div>
              <p className="text-[10px] text-[#687385] leading-5">
                برای اعتبار و پیگیری سفارش از پشتیبانی راهنمایی بگیرید.
              </p>
              <button
                type="button"
                className="w-full h-[34px] rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
              >
                تماس با پشتیبانی
              </button>
            </div>

            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#687385] hover:text-[#1D2433] py-1 transition-colors"
            >
              <span>بازگشت به بازار</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* -------- محتوای اصلی داشبورد در سمت چپ -------- */}
        <main className="flex-1 p-6 lg:p-7 space-y-5">
          {/* ردیف ۱: مشخصات حساب (راست) + کارت سقف اعتبار خرید امانی (چپ) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-1.5 text-right">
              <div className="text-[11px] text-[#687385]">
                حساب خریدار / نمای کلی
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-bold text-[#1D2433]">
                  بازرگانی سپهر · حساب نمونه
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  هویت تأییدشده
                </span>
              </div>

              <p className="text-[12px] text-[#687385]">
                نمای کلی خریدها، درخواست‌ها و اعتبار کسب‌وکار شما
              </p>

              <div className="flex items-center gap-1.5 text-[11px] text-[#98A2B3] pt-0.5">
                <Clock className="w-3.5 h-3.5" />
                <span>دوشنبه ۱۳ مهر ۱۴۰۵ · آخرین به‌روزرسانی ۱۰:۳۰</span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-[12px] border border-[#DFE3EB] p-4.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1D2433]">
                  <ShieldCheck className="w-4 h-4 text-[#D92D43]" />
                  <span>سقف اعتبار خرید امانی</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCreditModalOpen(true)}
                  className="px-2.5 py-1 rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  جزئیات اعتبار
                </button>
              </div>

              <div className="flex items-baseline justify-start gap-1.5">
                <span className="text-[20px] font-bold text-[#1D2433]">
                  ۵۰۰,۰۰۰,۰۰۰
                </span>
                <span className="text-[11px] text-[#687385]">تومان</span>
              </div>

              <div className="w-full h-1.5 bg-[#E4E7EC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D92D43] rounded-full"
                  style={{ width: "36%" }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#687385]">استفاده‌شده: ۱۸۰ میلیون</span>
                <span className="font-bold text-[#1D2433]">
                  قابل استفاده: ۳۲۰ میلیون
                </span>
              </div>
            </div>
          </div>

          {/* ردیف ۲: سه کارت آماری */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center shrink-0">
                    <ClipboardList className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-bold text-[#1D2433]">
                    درخواست‌های خرید فعال
                  </span>
                </div>
                <span className="text-[26px] font-bold text-[#1D2433] leading-none">
                  {toPersianDigits(activeRequestsCount)}
                </span>
              </div>

              <div className="space-y-2 text-right">
                <p className="text-[11px] text-[#687385]">
                  در حال دریافت پیشنهاد تأمین‌کنندگان
                </p>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#D92D43] pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveNav("requests")}
                    className="hover:underline cursor-pointer"
                  >
                    مدیریت درخواست‌ها
                  </button>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-bold text-[#1D2433]">
                    مذاکرات هوش مصنوعی در جریان
                  </span>
                </div>
                <span className="text-[26px] font-bold text-[#1D2433] leading-none">
                  ۳
                </span>
              </div>

              <div className="space-y-2 text-right">
                <p className="text-[11px] text-[#687385]">
                  در حال بررسی قیمت و شرایط تأمین
                </p>
                <Link
                  href="/buyer/negotiations"
                  className="flex items-center justify-between text-[11px] font-bold text-[#D92D43] pt-1 hover:underline"
                >
                  <span>مشاهده وضعیت مذاکرات</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span className="text-[13px] font-bold text-[#1D2433]">
                    پیش‌فاکتورهای در انتظار
                  </span>
                </div>
                <span className="text-[26px] font-bold text-[#1D2433] leading-none">
                  ۴
                </span>
              </div>

              <div className="space-y-2 text-right">
                <p className="text-[11px] text-[#687385]">
                  نیازمند بررسی و تأیید شما
                </p>
                <Link
                  href="/buyer/negotiations"
                  className="flex items-center justify-between text-[11px] font-bold text-[#D92D43] pt-1 hover:underline"
                >
                  <span>بررسی پیش‌فاکتورها</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* ردیف ۳: باکس صورتی «درخواست خرید عمده جدید منتشر کنید» */}
          <section className="bg-[#FFF5F6] rounded-[12px] border border-[#F5D0D6] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[14px] font-bold text-[#1D2433]">
                <PlusCircle className="w-4.5 h-4.5 text-[#D92D43]" />
                <span>درخواست خرید عمده جدید منتشر کنید</span>
              </div>
              <span className="text-[11px] text-[#687385]">
                رایگان و بدون واسطه
              </span>
            </div>

            <form
              onSubmit={handlePublishRequest}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="flex-1 h-[42px] px-3.5 rounded-[8px] bg-white border border-[#DFE3EB] focus-within:border-[#D92D43] flex items-center gap-2.5">
                <Box className="w-4 h-4 text-[#687385] shrink-0" />
                <input
                  id="quick-request-input"
                  type="text"
                  value={requestText}
                  onChange={(e) => setRequestText(e.target.value)}
                  placeholder="کالا، مقدار و مقصد را بنویسید..."
                  className="w-full bg-transparent text-[12px] font-medium text-[#1D2433] placeholder-[#98A2B3] focus:outline-none text-right"
                />
              </div>

              <button
                type="submit"
                className="h-[42px] px-6 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                انتشار درخواست
              </button>
            </form>

            <p className="text-[11px] text-[#687385] text-right">
              کالا، مقدار و مقصد را بنویسید؛ با یک کلیک درخواست شما برای
              تأمین‌کنندگان مرتبط منتشر می‌شود.
            </p>
          </section>

          {/* ردیف ۴: جدول «سفارش‌های اخیر» */}
          <section className="bg-white rounded-[12px] border border-[#DFE3EB] overflow-hidden">
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-right">
                <h2 className="text-[16px] font-bold text-[#1D2433]">
                  سفارش‌های اخیر
                </h2>
                <p className="text-[11px] text-[#687385]">
                  ۵ سفارش · ۳ در جریان · ۲ تحویل‌شده
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  className="h-[32px] px-3.5 rounded-full bg-white border border-[#DFE3EB] text-[#1D2433] text-[11px] font-semibold cursor-pointer hover:border-[#1D2433]"
                >
                  ۳۰ روز گذشته
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav("orders")}
                  className="h-[32px] px-3.5 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <span>همه سفارش‌ها</span>
                  <ArrowLeft className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 items-center bg-[#F7F8FA] border-y border-[#DFE3EB] px-5 py-2.5 text-[11px] font-medium text-[#687385]">
              <div className="col-span-2 text-right">شناسه سفارش</div>
              <div className="col-span-3 text-right">کالا</div>
              <div className="col-span-2 text-right">تأمین‌کننده</div>
              <div className="col-span-2 text-center">مقدار</div>
              <div className="col-span-1 text-center">قیمت کل</div>
              <div className="col-span-2 text-left">مرحله تحویل</div>
            </div>

            <div className="divide-y divide-[#F1F3F7]">
              {INITIAL_ORDERS.map((order) => (
                <div
                  key={order.id}
                  className="grid grid-cols-12 items-center px-5 py-3.5 hover:bg-[#FAFBFD] transition-colors"
                >
                  <div className="col-span-2 text-right space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {order.id}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      {order.date}
                    </div>
                  </div>

                  <div className="col-span-3 flex items-center gap-3 min-w-0">
                    <div className="w-11 h-10 rounded-[8px] bg-gray-100 overflow-hidden border border-[#DFE3EB] shrink-0">
                      <img
                        src={order.image}
                        alt={order.productTitle}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-right space-y-0.5 min-w-0">
                      <Link
                        href="/product"
                        className="block text-[12px] font-bold text-[#1D2433] hover:text-[#D92D43] truncate"
                      >
                        {order.productTitle}
                      </Link>
                      <div className="text-[10px] text-[#687385] truncate">
                        {order.unitPrice}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-2 text-right space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {order.supplierName}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      {order.supplierLocation}
                    </div>
                  </div>

                  <div className="col-span-2 text-center text-[12px] font-bold text-[#1D2433]">
                    {order.quantity}
                  </div>

                  <div className="col-span-1 text-center space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {order.totalPrice}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">تومان</div>
                  </div>

                  <div className="col-span-2 flex justify-end">
                    {order.statusType === "producing" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                        <Clock className="w-3 h-3" />
                        {order.statusLabel}
                      </span>
                    )}
                    {order.statusType === "loaded" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0F2] text-[#D92D43] text-[10px] font-bold">
                        {order.statusLabel}
                      </span>
                    )}
                    {order.statusType === "transit" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF4FF] text-[#2E6BE6] text-[10px] font-bold">
                        <Truck className="w-3 h-3" />
                        {order.statusLabel}
                      </span>
                    )}
                    {order.statusType === "delivered" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        {order.statusLabel}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#FAFBFD] border-t border-[#DFE3EB] flex items-center justify-between text-[11px] text-[#687385]">
              <span>مبالغ کالا بدون هزینه حمل نمایش داده می‌شوند.</span>
              <span>نمایش ۵ سفارش اخیر</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}