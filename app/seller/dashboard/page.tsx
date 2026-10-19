// app/seller/dashboard/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Menu,
  ChevronDown,
  LayoutGrid,
  Box,
  ClipboardList,
  Bot,
  FileText,
  BarChart2,
  CreditCard,
  Building2,
  Settings,
  ArrowUpRight,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  TrendingUp,
  Eye,
  Sparkles,
  Plus,
  X,
  Store,
  Clock,
  AlertTriangle,
  Truck,
} from "lucide-react";

type BotNegotiationRow = {
  id: number;
  buyerName: string;
  buyerMeta: string;
  inquiryText: string;
  inquirySub: string;
  productName: string;
  productVolume: string;
  botPrice: string;
  statusType: "confirm_needed" | "shipping_check" | "near_floor" | "bot_replied";
  statusLabel: string;
  timeLabel: string;
  highlighted: boolean;
};

const INITIAL_NEGOTIATIONS: BotNegotiationRow[] = [
  {
    id: 1,
    buyerName: "بازرگانی سپهر",
    buyerMeta: "تهران · خریدار تأییدشده",
    inquiryText: "درخواست تخفیف برای خرید ۵ تن",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج طارم هاشمی",
    productVolume: "۵,۰۰۰ کیلوگرم",
    botPrice: "۱۲۶,۰۰۰",
    statusType: "confirm_needed",
    statusLabel: "نیازمند تأیید",
    timeLabel: "۱۰:۴۵ · همین حالا",
    highlighted: true,
  },
  {
    id: 2,
    buyerName: "پخش مواد غذایی آریا",
    buyerMeta: "اصفهان · ۳ خرید پیشین",
    inquiryText: "تحویل ۵ سه‌شنبه در انبار اصفهان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج فجر سورت‌شده",
    productVolume: "۲,۰۰۰ کیلوگرم",
    botPrice: "۹۸,۰۰۰",
    statusType: "shipping_check",
    statusLabel: "بررسی حمل",
    timeLabel: "۱۰:۴۲ · ۳ دقیقه پیش",
    highlighted: false,
  },
  {
    id: 3,
    buyerName: "فروشگاه زنجیره‌ای بهار",
    buyerMeta: "شیراز · خریدار تأییدشده",
    inquiryText: "پیشنهاد خریدار: هر کیلو ۱۵۵,۰۰۰ تومان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج صدری دم‌سیاه",
    productVolume: "۱,۵۰۰ کیلوگرم",
    botPrice: "۱۵۸,۰۰۰",
    statusType: "near_floor",
    statusLabel: "قیمت نزدیک کف",
    timeLabel: "۱۰:۳۸ · ۷ دقیقه پیش",
    highlighted: true,
  },
  {
    id: 4,
    buyerName: "عمده‌فروشی دانه سبز",
    buyerMeta: "کرج · ۱ خرید پیشین",
    inquiryText: "استعلام موجودی و بسته‌بندی ۱۰ کیلویی",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج نیم‌دانه هاشمی",
    productVolume: "۸۰۰ کیلوگرم",
    botPrice: "۸۲,۰۰۰",
    statusType: "bot_replied",
    statusLabel: "پاسخ ربات",
    timeLabel: "۱۰:۳۱ · ۱۴ دقیقه پیش",
    highlighted: false,
  },
];

export default function SellerDashboardPage() {
  const [activeMenu, setActiveMenu] = useState<string>("overview");
  const [chartMode, setChartMode] = useState<"cumulative" | "daily">("cumulative");
  const [hoveredDay, setHoveredDay] = useState<number>(7);
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);
  const [reportToast, setReportToast] = useState<boolean>(false);

  const sidebarItems = [
    { id: "overview", label: "نمای کلی عملکرد", icon: LayoutGrid },
    { id: "products", label: "کالاهای عمده", icon: Box, badge: "۶۴" },
    { id: "orders", label: "سفارش‌ها", icon: ClipboardList, badge: "۲۳" },
    { id: "bot-negotiations", label: "مذاکرات ربات", icon: Bot, badge: "۶" },
    { id: "invoices", label: "پیش‌فاکتورها", icon: FileText },
    { id: "torob", label: "تحلیل ترب", icon: BarChart2 },
    { id: "payouts", label: "تسویه و پرداخت", icon: CreditCard },
  ];

  // دیتای روزهای نمودار برای تعامل زنده با موس روی نقاط نمودار
  const chartPoints = [
    { day: "۱", x: 640, mehrY: 162, shahrivarY: 162, mehrTon: "۲٫۱", shahrivarTon: "۱٫۸", growth: "+۱۶٫۶٪" },
    { day: "۴", x: 495, mehrY: 142, shahrivarY: 148, mehrTon: "۸٫۴", shahrivarTon: "۷٫۲", growth: "+۱۶٫۷٪" },
    { day: "۷", x: 345, mehrY: 112, shahrivarY: 122, mehrTon: "۱۲٫۱", shahrivarTon: "۱۰٫۷", growth: "+۱۳٫۱٪" },
    { day: "۱۰", x: 195, mehrY: 78, shahrivarY: 96, mehrTon: "۲۱٫۵", shahrivarTon: "۱۸٫۴", growth: "+۱۶٫۸٪" },
    { day: "۱۳", x: 45, mehrY: 42, shahrivarY: 60, mehrTon: "۲۹٫۸", shahrivarTon: "۲۵٫۶", growth: "+۱۶٫۴٪" },
  ];

  const activePoint =
    chartPoints.find((p) => Number(p.day) === hoveredDay) || chartPoints[2];

  const handleDownloadReport = () => {
    setReportToast(true);
    setTimeout(() => setReportToast(false), 2500);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col" dir="rtl">
      {/* نوتیفیکیشن دریافت گزارش */}
      {reportToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#1D2433] text-white text-[12px] font-medium px-4 py-3 rounded-[10px] shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#169B62]" />
          <span>گزارش عملکرد فروش (۱ تا ۱۳ مهر ۱۴۰۵) آماده دانلود شد.</span>
        </div>
      )}

      {/* مودال افزودن کالای عمده جدید */}
      {showAddProductModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAddProductModal(false)}
        >
          <div
            className="bg-white rounded-[16px] border border-[#DFE3EB] max-w-[460px] w-full p-6 space-y-4 text-right shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F1F3F7] pb-3">
              <h3 className="text-[15px] font-bold text-[#1D2433]">
                افزودن کالای عمده جدید
              </h3>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="text-[#687385] hover:text-[#1D2433] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-[12px]">
              <div className="space-y-1">
                <label className="font-bold text-[#1D2433]">نام کالای عمده</label>
                <input
                  type="text"
                  placeholder="مثلاً برنج طارم استخوانی ممتاز"
                  className="w-full h-[40px] px-3 rounded-[8px] border border-[#DFE3EB] focus:outline-none focus:border-[#D92D43]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#1D2433]">
                    حداقل سفارش (کیلوگرم)
                  </label>
                  <input
                    type="text"
                    placeholder="۵۰۰"
                    className="w-full h-[40px] px-3 rounded-[8px] border border-[#DFE3EB] focus:outline-none focus:border-[#D92D43]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[#1D2433]">
                    قیمت پایه هر کیلو (تومان)
                  </label>
                  <input
                    type="text"
                    placeholder="۱۲۸,۰۰۰"
                    className="w-full h-[40px] px-3 rounded-[8px] border border-[#DFE3EB] focus:outline-none focus:border-[#D92D43]"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="h-[38px] px-4 rounded-[8px] border border-[#DFE3EB] text-[12px] font-bold text-[#687385] cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="h-[38px] px-5 rounded-[8px] bg-[#D92D43] text-white text-[12px] font-bold cursor-pointer"
              >
                ثبت کالا در فروشگاه
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ۱. هدر بالای صفحه (مطابق فیگما با نام حسین رضایی و مشاهده فروشگاه) ================= */}
      <header className="w-full bg-white border-b border-[#DFE3EB] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6">
          {/* ردیف بالا */}
          <div className="h-[68px] flex items-center justify-between gap-6 border-b border-[#F1F3F7]">
            {/* لوگو */}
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

            {/* باکس جستجوی ویژه فروشنده */}
            <div className="flex-1 max-w-[680px]">
              <div className="relative flex items-center w-full h-[40px] rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 focus-within:border-[#D92D43] focus-within:bg-white transition-colors">
                <Search className="w-4 h-4 text-[#687385] ml-2.5 shrink-0" />
                <input
                  type="text"
                  placeholder="جستجو در کالاها، سفارش‌ها و خریداران"
                  className="w-full bg-transparent text-[12px] text-[#1D2433] placeholder-[#687385] focus:outline-none"
                />
                <ChevronDown className="w-4 h-4 text-[#687385] mr-2 shrink-0 cursor-pointer" />
              </div>
            </div>

            {/* سمت چپ: حسین رضایی + دکمه مشاهده فروشگاه */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-[12px] font-bold text-[#1D2433] px-2">
                حسین رضایی
              </span>
              <Link
                href="/product"
                className="h-[38px] px-4 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors"
              >
                مشاهده فروشگاه
              </Link>
            </div>
          </div>

          {/* ردیف پایین هدر */}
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
                href="/seller/dashboard"
                className="font-bold text-[#1D2433]"
              >
                پنل فروشنده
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

      {/* ================= ۲. بدنه اصلی: سایدبار سرمه‌ای تیره در راست + محتوا در چپ ================= */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* -------- سایدبار سرمه‌ای تیره سمت راست (پنل فروشنده مطابق فیگما) -------- */}
        <aside className="w-full lg:w-[245px] bg-[#1D2433] text-white p-5 flex flex-col justify-between shrink-0">
          <div className="space-y-6">
            {/* مشخصات فروشگاه بالای سایدبار */}
            <div className="space-y-2 text-right border-b border-white/10 pb-5">
              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span>پنل فروشنده</span>
                <Store className="w-3.5 h-3.5 text-gray-400" />
              </div>
              <h2 className="text-[15px] font-bold text-white">
                شالیکوبی خوشه طلایی
              </h2>
              <p className="text-[11px] text-gray-400">
                مازندران، بابل · حسین رضایی
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  هویت تأییدشده
                </span>
              </div>
            </div>

            {/* منوی اصلی سایدبار */}
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveMenu(item.id)}
                    className={`w-full h-[40px] px-3 rounded-[8px] flex items-center justify-between text-[12px] transition-colors cursor-pointer relative ${
                      isActive
                        ? "bg-white/10 text-white font-bold"
                        : "text-gray-300 hover:bg-white/5 hover:text-white font-medium"
                    }`}
                  >
                    {/* نوار قرمز باریک کنار آیتم فعال */}
                    {isActive && (
                      <span className="absolute right-0 top-2 bottom-2 w-1 rounded-l-full bg-[#D92D43]" />
                    )}

                    <div className="flex items-center gap-2.5 pr-1">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? "text-[#D92D43]" : "text-gray-400"
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className="text-[11px] text-gray-400 font-medium">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* بخش حساب و کسب‌وکار */}
            <div className="pt-4 border-t border-white/10 space-y-1">
              <div className="px-3 pb-1 text-[10px] text-gray-400 text-right">
                حساب و کسب‌وکار
              </div>
              <button
                type="button"
                onClick={() => setActiveMenu("business-info")}
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-gray-300 hover:bg-white/5 hover:text-white font-medium cursor-pointer"
              >
                <Building2 className="w-4 h-4 text-gray-400" />
                <span>اطلاعات کسب‌وکار</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMenu("settings")}
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-gray-300 hover:bg-white/5 hover:text-white font-medium cursor-pointer"
              >
                <Settings className="w-4 h-4 text-gray-400" />
                <span>تنظیمات حساب</span>
              </button>
            </div>
          </div>

          {/* پایین سایدبار تیره: باکس پشتیبانی و بازگشت به بازار */}
          <div className="pt-8 space-y-4">
            <div className="bg-white/5 rounded-[12px] border border-white/10 p-4 space-y-2.5 text-right">
              <div className="text-[12px] font-bold text-white">
                همراه رشد کسب‌وکار شما
              </div>
              <p className="text-[10px] text-gray-400 leading-5">
                پشتیبانی فروشندگان، شنبه تا پنج‌شنبه، ساعت ۹ تا ۱۸
              </p>
              <button
                type="button"
                className="w-full h-[34px] rounded-[8px] bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold transition-colors cursor-pointer"
              >
                تماس با پشتیبانی
              </button>
            </div>

            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 text-[12px] font-medium text-gray-400 hover:text-white py-1 transition-colors"
            >
              <span>بازگشت به بازار</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* -------- محتوای اصلی داشبورد در سمت چپ -------- */}
        <main className="flex-1 p-6 lg:p-7 space-y-5">
          {/* ================= ردیف ۱: عنوان صفحه (راست) + تاریخ و دریافت گزارش (چپ) ================= */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1 text-right">
              <div className="text-[11px] text-[#687385]">
                پنل فروشنده / نمای کلی عملکرد
              </div>
              <h1 className="text-[22px] font-bold text-[#1D2433]">
                داشبورد مدیریتی فروش عمده
              </h1>
              <p className="text-[12px] text-[#687385]">
                شالیکوبی خوشه طلایی · نبض فروش، دیده‌شدن و مذاکرات شما در یک نگاه
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-1.5">
              <div className="flex items-center gap-2">
                <div className="h-[34px] px-3 rounded-full bg-white border border-[#DFE3EB] flex items-center gap-1.5 text-[11px] font-medium text-[#1D2433]">
                  <Calendar className="w-3.5 h-3.5 text-[#687385]" />
                  <span>۱ تا ۱۳ مهر ۱۴۰۵</span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="h-[34px] px-3.5 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[11px] font-bold transition-colors cursor-pointer"
                >
                  دریافت گزارش
                </button>
              </div>
              <span className="text-[10px] text-[#98A2B3]">
                دوشنبه ۱۳ مهر ۱۴۰۵ · ساعت ۱۰:۴۵
              </span>
            </div>
          </div>

          {/* ================= ردیف ۲: چهار کارت شاخص کلیدی (KPI Cards) ================= */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* کارت ۱ (راست): فروش ناخالص عمده */}
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-2 text-right">
              <div className="flex items-center justify-between text-[11px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-[6px] bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center">
                    <Store className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium">فروش ناخالص عمده</span>
                </div>
              </div>
              <div className="text-[28px] font-bold text-[#D92D43] leading-tight pt-1">
                ۳٫۸۴
              </div>
              <div className="text-[11px] text-[#687385]">میلیارد تومان</div>
              <div className="text-[11px] font-bold text-[#169B62] flex items-center gap-1 pt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>۱۶٫۴٪ افزایش</span>
              </div>
              <div className="text-[10px] text-[#98A2B3]">
                پیش از کسر کارمزد و مرجوعی
              </div>
            </div>

            {/* کارت ۲: معاملات نهایی‌شده با ربات */}
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-2 text-right">
              <div className="flex items-center justify-between text-[11px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-[6px] bg-[#F7F8FA] text-[#475467] flex items-center justify-center">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium">معاملات نهایی‌شده با ربات</span>
                </div>
              </div>
              <div className="text-[28px] font-bold text-[#1D2433] leading-tight pt-1">
                ۴۸
              </div>
              <div className="text-[11px] text-[#687385]">
                معامله با ربات هوش مصنوعی
              </div>
              <div className="text-[11px] font-bold text-[#169B62] flex items-center gap-1 pt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>۲۳٫۱٪ افزایش</span>
              </div>
              <div className="text-[10px] text-[#98A2B3]">از مجموع ۷۲ معامله</div>
            </div>

            {/* کارت ۳: نمایش کالا در ترب */}
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-2 text-right">
              <div className="flex items-center justify-between text-[11px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-[6px] bg-[#F7F8FA] text-[#475467] flex items-center justify-center">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium">نمایش کالا در ترب</span>
                </div>
              </div>
              <div className="text-[28px] font-bold text-[#1D2433] leading-tight pt-1">
                ۱۲۸,۴۵۰
              </div>
              <div className="text-[11px] text-[#687385]">
                نمایش در مقایسه‌گر قیمت
              </div>
              <div className="text-[11px] font-bold text-[#169B62] flex items-center gap-1 pt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>۱۲٫۸٪ افزایش</span>
              </div>
              <div className="text-[10px] text-[#98A2B3]">
                ۳,۸۲۰ ورود به فروشگاه
              </div>
            </div>

            {/* کارت ۴ (چپ): نرخ تبدیل استعلام به معامله */}
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-2 text-right">
              <div className="flex items-center justify-between text-[11px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-[6px] bg-[#F7F8FA] text-[#475467] flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-medium">نرخ تبدیل استعلام به معامله</span>
                </div>
              </div>
              <div className="text-[28px] font-bold text-[#1D2433] leading-tight pt-1">
                ۸٫۴٪
              </div>
              <div className="text-[11px] text-[#687385]">
                از استعلام‌های واجد شرایط
              </div>
              <div className="text-[11px] font-bold text-[#169B62] flex items-center gap-1 pt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>۱٫۱ واحد درصد افزایش</span>
              </div>
              <div className="text-[10px] text-[#98A2B3]">
                ۷٫۳٪ در بازه مشابه
              </div>
            </div>
          </div>

          {/* ================= ردیف ۳: نمودار روند حجم فروش عمده (راست: ۸ ستون) + از دیده‌شدن تا معامله (چپ: ۴ ستون) ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* -------- کارت نمودار خطی روند حجم فروش عمده (۸ ستون از ۱۲) -------- */}
            <div className="xl:col-span-8 bg-white rounded-[12px] border border-[#DFE3EB] p-5 flex flex-col justify-between space-y-4">
              {/* هدر نمودار */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 text-right">
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    روند حجم فروش عمده
                  </h2>
                  <p className="text-[11px] text-[#98A2B3]">
                    حجم تجمعی فروش · تن
                  </p>
                </div>

                {/* سمت چپ بالای نمودار: چیپ‌های تجمعی/روزانه و راهنمای خطوط (Legend) */}
                <div className="flex flex-col items-start sm:items-end gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChartMode("cumulative")}
                      className={`h-[28px] px-3 rounded-full text-[11px] flex items-center gap-1 cursor-pointer border transition-colors ${
                        chartMode === "cumulative"
                          ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-bold"
                          : "bg-white border-[#DFE3EB] text-[#687385]"
                      }`}
                    >
                      <span>تجمعی</span>
                      {chartMode === "cumulative" && <X className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMode("daily")}
                      className={`h-[28px] px-3 rounded-full text-[11px] flex items-center cursor-pointer border transition-colors ${
                        chartMode === "daily"
                          ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-bold"
                          : "bg-white border-[#DFE3EB] text-[#687385]"
                      }`}
                    >
                      روزانه
                    </button>
                  </div>

                  {/* راهنمای مهر و شهریور */}
                  <div className="flex items-center gap-4 text-[10px] text-[#687385]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-[2px] bg-[#D92D43]" />
                      <span>مهر · روزهای ۱ تا ۱۳</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-[2px] border-b border-dashed border-[#98A2B3]" />
                      <span>شهریور · روزهای ۱ تا ۱۳</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ناحیه SVG نمودار (دقیقاً مشابه شیب و نقاط فیگما: روز ۱ در راست، روز ۱۳ در چپ) */}
              <div className="relative w-full pt-2">
                <svg
                  viewBox="0 0 700 200"
                  className="w-full h-[210px] overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="mehrAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#D92D43" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#D92D43" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* خطوط افقی شبکه و اعداد محور عمودی در سمت راست */}
                  {[
                    { y: 35, label: "۳۰" },
                    { y: 78, label: "۲۰" },
                    { y: 121, label: "۱۰" },
                    { y: 164, label: "۰" },
                  ].map((row, idx) => (
                    <g key={idx}>
                      <line
                        x1="35"
                        y1={row.y}
                        x2="655"
                        y2={row.y}
                        stroke="#F1F3F7"
                        strokeWidth="1"
                      />
                      <text
                        x="675"
                        y={row.y + 4}
                        textAnchor="middle"
                        className="fill-[#98A2B3] text-[10px]"
                      >
                        {row.label}
                      </text>
                    </g>
                  ))}

                  {/* خط عمودی راهنمای نقطه فعال (پیش‌فرض روز ۷) */}
                  <line
                    x1={activePoint.x}
                    y1="35"
                    x2={activePoint.x}
                    y2="164"
                    stroke="#F5D0D6"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* مساحت زیر نمودار قرمز (مهر) */}
                  <path
                    d="M 45 42 L 120 55 L 195 78 L 270 86 L 345 112 L 420 118 L 495 142 L 570 152 L 640 162 L 640 164 L 45 164 Z"
                    fill="url(#mehrAreaGrad)"
                  />

                  {/* خط نقطه‌چین خاکستری (شهریور) */}
                  <path
                    d="M 45 60 L 120 75 L 195 96 L 270 112 L 345 122 L 420 132 L 495 148 L 570 156 L 640 162"
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                  />

                  {/* خط پررنگ قرمز (مهر) */}
                  <path
                    d="M 45 42 L 120 55 L 195 78 L 270 86 L 345 112 L 420 118 L 495 142 L 570 152 L 640 162"
                    fill="none"
                    stroke="#D92D43"
                    strokeWidth="2.4"
                  />

                  {/* دایره‌های نقطه انتخاب‌شده */}
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.shahrivarY}
                    r="3.5"
                    fill="#64748B"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.mehrY}
                    r="4.5"
                    fill="#D92D43"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />

                  {/* اعداد محور افقی (۱، ۴، ۷، ۱۰، ۱۳ از راست به چپ) */}
                  {chartPoints.map((pt) => (
                    <g
                      key={pt.day}
                      className="cursor-pointer"
                      onClick={() => setHoveredDay(Number(pt.day))}
                      onMouseEnter={() => setHoveredDay(Number(pt.day))}
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.mehrY}
                        r="14"
                        fill="transparent"
                      />
                      <text
                        x={pt.x}
                        y="186"
                        textAnchor="middle"
                        className={`text-[10px] ${
                          Number(pt.day) === hoveredDay
                            ? "fill-[#1D2433] font-bold"
                            : "fill-[#98A2B3]"
                        }`}
                      >
                        {pt.day}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* باکس Tooltip سرمه‌ای تیره روی نمودار (دقیقاً مطابق فیگما) */}
                <div
                  className="absolute top-[18px] bg-[#1D2433] text-white rounded-[10px] p-3 shadow-lg text-right space-y-1 pointer-events-none transition-all duration-200"
                  style={{
                    left: `${Math.min(Math.max((activePoint.x / 700) * 100 - 4, 15), 65)}%`,
                  }}
                >
                  <div className="text-[11px] font-bold text-white">
                    روز {activePoint.day} · مقایسه هم‌زمان
                  </div>
                  <div className="text-[10px] text-gray-300">
                    مهر: {activePoint.mehrTon} تن
                  </div>
                  <div className="text-[10px] text-gray-300">
                    شهریور: {activePoint.shahrivarTon} تن
                  </div>
                  <div className="text-[10px] font-bold text-[#F97066] pt-0.5">
                    {activePoint.growth} رشد حجم فروش
                  </div>
                </div>
              </div>

              {/* فوتر نمودار */}
              <div className="pt-2 border-t border-[#F1F3F7] flex items-center justify-between text-[10px] text-[#98A2B3]">
                <span>مقایسه ۱۳ روز سپری‌شده از هر ماه · پایان مهر: ۲۹٫۸ تن</span>
                <span>← روز ماه</span>
              </div>
            </div>

            {/* -------- کارت چپ: «از دیده‌شدن تا معامله» (۴ ستون از ۱۲) -------- */}
            <div className="xl:col-span-4 bg-white rounded-[12px] border border-[#DFE3EB] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="space-y-1 text-right">
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    از دیده‌شدن تا معامله
                  </h2>
                  <p className="text-[11px] text-[#98A2B3]">
                    مسیر خریداران · ۱ تا ۱۳ مهر
                  </p>
                </div>

                {/* ۳ نوار افقی قیف فروش */}
                <div className="space-y-4 pt-1">
                  {/* ۱. ورود از ترب */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475467] font-medium">
                        ورود از ترب
                      </span>
                      <span className="font-bold text-[#1D2433]">۳,۸۲۰</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#F1F3F7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D92D43] rounded-full"
                        style={{ width: "100%" }}
                      />
                    </div>
                  </div>

                  {/* ۲. استعلام واجد شرایط */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475467] font-medium">
                        استعلام واجد شرایط
                      </span>
                      <span className="font-bold text-[#1D2433]">۸۵۶</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#F1F3F7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D92D43] rounded-full"
                        style={{ width: "62%" }}
                      />
                    </div>
                  </div>

                  {/* ۳. معامله نهایی */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475467] font-medium">
                        معامله نهایی
                      </span>
                      <span className="font-bold text-[#1D2433]">۷۲</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#F1F3F7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D92D43] rounded-full"
                        style={{ width: "24%" }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* باکس صورتی پایین کارت: ۶۷٪ معاملات با کمک ربات */}
              <div className="p-3.5 rounded-[10px] bg-[#FFF5F6] border border-[#F5D0D6] space-y-1 text-right">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#D92D43]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>۶۷٪ معاملات با کمک ربات</span>
                </div>
                <p className="text-[11px] text-[#687385] leading-5">
                  ۴۸ معامله نهایی از ۷۲ معامله؛ ۲ مذاکره اکنون نیازمند توجه شماست.
                </p>
              </div>
            </div>
          </div>

          {/* ================= ردیف ۴: جدول «خریداران در حال مذاکره با ربات» ================= */}
          <section className="bg-white rounded-[12px] border border-[#DFE3EB] overflow-hidden">
            {/* هدر جدول */}
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 text-right">
                <div className="flex flex-wrap items-center gap-2">
                  <Bot className="w-4 h-4 text-[#D92D43]" />
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    خریداران در حال مذاکره با ربات
                  </h2>
                  <span className="text-[11px] font-bold text-[#169B62]">
                    ● ۶ خریدار فعال · ۲ نیازمند توجه
                  </span>
                </div>
                <p className="text-[11px] text-[#687385]">
                  کنترل هر مذاکره را با مداخله دستی از ربات تحویل بگیرید · نمایش نمونه استعلام‌های ورودی
                </p>
              </div>

              <Link
                href="/chat"
                className="h-[32px] px-3.5 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold flex items-center gap-1 self-start sm:self-auto transition-colors"
              >
                <span>همه مذاکرات</span>
                <ArrowLeft className="w-3 h-3" />
              </Link>
            </div>

            {/* سرستون‌های جدول */}
            <div className="grid grid-cols-12 items-center bg-[#F7F8FA] border-y border-[#DFE3EB] px-5 py-2.5 text-[11px] font-medium text-[#687385]">
              <div className="col-span-2 text-right">خریدار</div>
              <div className="col-span-3 text-right">استعلام ورودی</div>
              <div className="col-span-2 text-center">کالا / حجم سفارش</div>
              <div className="col-span-2 text-center">پیشنهاد فعلی ربات</div>
              <div className="col-span-2 text-center">وضعیت / آخرین پیام</div>
              <div className="col-span-1 text-left">کنترل اضطراری</div>
            </div>

            {/* ردیف‌های مذاکره */}
            <div className="divide-y divide-[#F1F3F7]">
              {INITIAL_NEGOTIATIONS.map((row) => (
                <div
                  key={row.id}
                  className={`grid grid-cols-12 items-center px-5 py-3.5 transition-colors ${
                    row.highlighted
                      ? "bg-[#FFF5F6]/70 hover:bg-[#FFF5F6]"
                      : "bg-white hover:bg-[#FAFBFD]"
                  }`}
                >
                  {/* ستون ۱: خریدار */}
                  <div className="col-span-2 text-right space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {row.buyerName}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      {row.buyerMeta}
                    </div>
                  </div>

                  {/* ستون ۲: استعلام ورودی */}
                  <div className="col-span-3 text-right space-y-0.5">
                    <div className="text-[12px] font-medium text-[#1D2433]">
                      {row.inquiryText}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      {row.inquirySub}
                    </div>
                  </div>

                  {/* ستون ۳: کالا / حجم سفارش */}
                  <div className="col-span-2 text-center space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {row.productName}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      {row.productVolume}
                    </div>
                  </div>

                  {/* ستون ۴: پیشنهاد فعلی ربات */}
                  <div className="col-span-2 text-center space-y-0.5">
                    <div className="text-[12px] font-bold text-[#1D2433]">
                      {row.botPrice}
                    </div>
                    <div className="text-[10px] text-[#98A2B3]">
                      تومان / کیلوگرم
                    </div>
                  </div>

                  {/* ستون ۵: وضعیت / آخرین پیام */}
                  <div className="col-span-2 flex flex-col items-center space-y-1">
                    {row.statusType === "confirm_needed" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                        <Clock className="w-3 h-3" />
                        {row.statusLabel}
                      </span>
                    )}
                    {row.statusType === "shipping_check" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#2E6BE6] text-[10px] font-bold">
                        <Truck className="w-3 h-3" />
                        {row.statusLabel}
                      </span>
                    )}
                    {row.statusType === "near_floor" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        {row.statusLabel}
                      </span>
                    )}
                    {row.statusType === "bot_replied" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#2E6BE6] text-[10px] font-bold">
                        <Bot className="w-3 h-3" />
                        {row.statusLabel}
                      </span>
                    )}
                    <span className="text-[10px] text-[#98A2B3]">
                      {row.timeLabel}
                    </span>
                  </div>

                  {/* ستون ۶: دکمه مداخله دستی */}
                  <div className="col-span-1 flex justify-end">
                    <Link
                      href="/chat"
                      className="h-[32px] px-3 rounded-[6px] bg-white border border-[#F5D0D6] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold flex items-center justify-center whitespace-nowrap transition-colors"
                    >
                      مداخله دستی
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* فوتر جدول */}
            <div className="px-5 py-3 bg-[#FAFBFD] border-t border-[#DFE3EB] flex items-center justify-between text-[10px] text-[#98A2B3]">
              <span>قیمت‌ها پیشنهادی‌اند؛ تأیید نهایی معامله با فروشنده است.</span>
              <span>نمایش ۴ مذاکره فعال</span>
            </div>
          </section>

          {/* ================= ردیف ۵: فوتر پایین داشبورد + دکمه «+ افزودن کالای عمده جدید» ================= */}
          <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[11px] text-[#98A2B3]">
              همه ارقام و استعلام‌ها نمونه‌اند؛ این نما به داده زنده متصل نیست.
            </span>

            <button
              type="button"
              onClick={() => setShowAddProductModal(true)}
              className="h-[42px] px-6 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-bold flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن کالای عمده جدید</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}