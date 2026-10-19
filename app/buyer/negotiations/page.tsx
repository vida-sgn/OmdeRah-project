// app/buyer/negotiations/page.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Menu,
  ChevronDown,
  ChevronLeft,
  LayoutGrid,
  ClipboardList,
  MessageSquare,
  FileText,
  Package,
  ShieldCheck,
  Bookmark,
  Building2,
  Settings,
  CheckCircle2,
  Clock,
  Sparkles,
  Truck,
  Check,
  X,
} from "lucide-react";
import InvoicePreviewModal, {
  type NegotiationItem,
} from "../../../components/InvoicePreviewModal";

const NEGOTIATIONS_DATA: NegotiationItem[] = [
  {
    id: 1,
    code: "۱۴۰۵-۰۴۲۰",
    invoiceCode: "۰۳۱۸-۱۴۰۵",
    categoryGroup: "active",
    title: "برنج طارم هاشمی درجه یک",
    supplier: "شالیکوبی خوشه طلایی",
    repName: "حسین رضایی",
    location: "مازندران، بابل",
    lastOffer: "۱۲۶,۰۰۰",
    basePrice: "۱۲۸,۰۰۰",
    unitWeight: "۵,۰۰۰ کیلوگرم",
    bagsText: "۵۰۰ کیسه ۱۰ کیلوگرمی",
    statusType: "agreed",
    statusLabel: "توافق‌شده",
    timeText: "امروز · ۱۰:۴۰",
    discountPercent: "۱٫۵۶۲۵٪",
    savingsAmount: "۱۰,۰۰۰,۰۰۰",
    goodsTotal: "۶۳۰,۰۰۰,۰۰۰",
    shippingCost: "۳,۰۰۰,۰۰۰",
    finalAmount: "۶۳۳,۰۰۰,۰۰۰",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 2,
    code: "۱۴۰۵-۰۴۱۸",
    invoiceCode: "۰۳۱۵-۱۴۰۵",
    categoryGroup: "active",
    title: "برنج صدری دم‌سیاه گیلان",
    supplier: "بازرگانی برنج شمال",
    repName: "کامران گیلانی",
    location: "گیلان، رشت",
    lastOffer: "۱۵۸,۰۰۰",
    basePrice: "۱۶۲,۰۰۰",
    unitWeight: "۳۰۰ کیلوگرم",
    bagsText: "۳۰ کیسه ۱۰ کیلوگرمی",
    statusType: "negotiating",
    statusLabel: "در حال مذاکره",
    timeText: "امروز · ۱۰:۲۰",
    discountPercent: "۲٫۴۶٪",
    savingsAmount: "۱,۲۰۰,۰۰۰",
    goodsTotal: "۴۷,۴۰۰,۰۰۰",
    shippingCost: "۱,۵۰۰,۰۰۰",
    finalAmount: "۴۸,۹۰۰,۰۰۰",
    image:
      "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 3,
    code: "۱۴۰۵-۰۴۱۲",
    invoiceCode: "۰۳۱۰-۱۴۰۵",
    categoryGroup: "active",
    title: "برنج فجر سورت‌شده",
    supplier: "تعاونی شالیکاران خزر",
    repName: "رضا محمدی",
    location: "مازندران، آمل",
    lastOffer: "۹۸,۰۰۰",
    basePrice: "۱۰۲,۰۰۰",
    unitWeight: "۵۰۰ کیلوگرم",
    bagsText: "۵۰ کیسه ۱۰ کیلوگرمی",
    statusType: "negotiating",
    statusLabel: "در حال مذاکره",
    timeText: "امروز · ۰۹:۴۰",
    discountPercent: "۳٫۹۲٪",
    savingsAmount: "۲,۰۰۰,۰۰۰",
    goodsTotal: "۴۹,۰۰۰,۰۰۰",
    shippingCost: "۲,۰۰۰,۰۰۰",
    finalAmount: "۵۱,۰۰۰,۰۰۰",
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 4,
    code: "۱۴۰۵-۰۳۹۵",
    invoiceCode: "۰۲۹۸-۱۴۰۵",
    categoryGroup: "archived",
    title: "برنج نیم‌دانه هاشمی",
    supplier: "عمده‌فروشی دانه سبز",
    repName: "مهدی کریمی",
    location: "تهران، بازار مولوی",
    lastOffer: "۸۲,۰۰۰",
    basePrice: "۸۵,۰۰۰",
    unitWeight: "۲۰۰ کیلوگرم",
    bagsText: "۲۰ کیسه ۱۰ کیلوگرمی",
    statusType: "expired",
    statusLabel: "منقضی‌شده",
    timeText: "۱۰ مهر · ۱۵:۰۰",
    discountPercent: "۳٫۵۲٪",
    savingsAmount: "۶۰۰,۰۰۰",
    goodsTotal: "۱۶,۴۰۰,۰۰۰",
    shippingCost: "۸۰۰,۰۰۰",
    finalAmount: "۱۷,۲۰۰,۰۰۰",
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 5,
    code: "۱۴۰۵-۰۳۸۰",
    invoiceCode: "۰۲۸۴-۱۴۰۵",
    categoryGroup: "archived",
    title: "برنج شیرودی ممتاز",
    supplier: "شالیکوبی دانه سفید",
    repName: "سعید علوی",
    location: "مازندران، تنکابن",
    lastOffer: "۹۰,۰۰۰",
    basePrice: "۹۴,۰۰۰",
    unitWeight: "۱,۰۰۰ کیلوگرم",
    bagsText: "۱۰۰ کیسه ۱۰ کیلوگرمی",
    statusType: "expired",
    statusLabel: "منقضی‌شده",
    timeText: "۸ مهر · ۱۲:۳۰",
    discountPercent: "۴٫۲۵٪",
    savingsAmount: "۴,۰۰۰,۰۰۰",
    goodsTotal: "۹۰,۰۰۰,۰۰۰",
    shippingCost: "۲,۵۰۰,۰۰۰",
    finalAmount: "۹۲,۵۰۰,۰۰۰",
    image:
      "https://images.unsplash.com/photo-1613728913293-c99bb00ef39c?auto=format&fit=crop&w=300&q=80",
  },
];

export default function BuyerNegotiationsPage() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterMode, setFilterMode] = useState<"all" | "active" | "archived">(
    "all"
  );
  const [showInvoiceModal, setShowInvoiceModal] = useState<boolean>(false);
  const [isPaid, setIsPaid] = useState<boolean>(false);

  const selectedItem =
    NEGOTIATIONS_DATA.find((item) => item.id === selectedId) ||
    NEGOTIATIONS_DATA[0];

  const filteredList = useMemo(() => {
    return NEGOTIATIONS_DATA.filter((item) => {
      if (filterMode === "active" && item.categoryGroup !== "active")
        return false;
      if (filterMode === "archived" && item.categoryGroup !== "archived")
        return false;
      if (
        searchQuery.trim() &&
        !item.title.includes(searchQuery.trim()) &&
        !item.supplier.includes(searchQuery.trim())
      ) {
        return false;
      }
      return true;
    });
  }, [filterMode, searchQuery]);

  const activeItems = filteredList.filter((i) => i.categoryGroup === "active");
  const archivedItems = filteredList.filter(
    (i) => i.categoryGroup === "archived"
  );

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col" dir="rtl">
      {/* مودال پیش‌نمایش پیش‌فاکتور رسمی (صفحه سوم) */}
      <InvoicePreviewModal
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
        item={selectedItem}
      />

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
              <Link
                href="/buyer/dashboard"
                className="text-[12px] font-bold text-[#1D2433] hover:text-[#D92D43] px-2.5 py-1.5"
              >
                حساب خریدار
              </Link>
              <Link
                href="/buyer/dashboard"
                className="h-[38px] px-4 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors"
              >
                ثبت درخواست خرید
              </Link>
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

      {/* ================= ۲. بدنه اصلی: سایدبار راست + محتوای صفحه در چپ ================= */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        {/* -------- سایدبار سمت راست (پنل خریدار) -------- */}
        <aside className="w-full lg:w-[235px] bg-white border-l border-[#DFE3EB] p-5 flex flex-col justify-between shrink-0">
          <div className="space-y-5">
            <div className="px-2 space-y-0.5 text-right">
              <h2 className="text-[13px] font-bold text-[#1D2433]">
                پنل خریدار
              </h2>
              <p className="text-[10px] text-[#98A2B3]">
                بازرگانی سپهر · حساب نمونه
              </p>
            </div>

            <nav className="space-y-1">
              <Link
                href="/buyer/dashboard"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium"
              >
                <LayoutGrid className="w-4 h-4 text-[#687385]" />
                <span>نمای کلی</span>
              </Link>
              <Link
                href="/buyer/dashboard"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium"
              >
                <ClipboardList className="w-4 h-4 text-[#687385]" />
                <span>درخواست‌های خرید</span>
              </Link>
              <Link
                href="/buyer/negotiations"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] bg-[#FFF0F2] text-[#D92D43] font-bold"
              >
                <MessageSquare className="w-4 h-4 text-[#D92D43]" />
                <span>مذاکرات</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium cursor-pointer"
              >
                <FileText className="w-4 h-4 text-[#687385]" />
                <span>پیش‌فاکتورها</span>
              </button>
              <Link
                href="/buyer/dashboard"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium"
              >
                <Package className="w-4 h-4 text-[#687385]" />
                <span>سفارش‌های من</span>
              </Link>
              <Link
                href="/buyer/dashboard"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium"
              >
                <ShieldCheck className="w-4 h-4 text-[#687385]" />
                <span>اعتبار خرید امانی</span>
              </Link>
              <Link
                href="/buyer/dashboard"
                className="w-full h-[38px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium"
              >
                <Bookmark className="w-4 h-4 text-[#687385]" />
                <span>تأمین‌کنندگان منتخب</span>
              </Link>
            </nav>

            <div className="pt-4 border-t border-[#F1F3F7] space-y-1">
              <button className="w-full h-[36px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium cursor-pointer">
                <Building2 className="w-4 h-4 text-[#687385]" />
                <span>اطلاعات کسب‌وکار</span>
              </button>
              <button className="w-full h-[36px] px-3 rounded-[8px] flex items-center gap-2.5 text-[12px] text-[#475467] hover:bg-[#F7F8FA] font-medium cursor-pointer">
                <Settings className="w-4 h-4 text-[#687385]" />
                <span>تنظیمات حساب</span>
              </button>
            </div>
          </div>

          <div className="pt-6 space-y-3">
            <div className="bg-[#F7F8FA] rounded-[12px] border border-[#DFE3EB] p-3.5 space-y-2 text-right">
              <div className="text-[11px] font-bold text-[#1D2433]">
                در مسیر خرید همراه شماییم
              </div>
              <p className="text-[10px] text-[#687385] leading-4">
                برای پرداخت امانی و پیگیری معامله از پشتیبانی راهنمایی بگیرید.
              </p>
              <button
                type="button"
                className="w-full h-[32px] rounded-[6px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
              >
                تماس با پشتیبانی
              </button>
            </div>

            <Link
              href="/"
              className="w-full h-[32px] rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] text-[11px] font-bold text-[#D92D43] flex items-center justify-center hover:border-[#D92D43] transition-colors"
            >
              بازگشت به بازار
            </Link>
          </div>
        </aside>

        {/* -------- محتوای اصلی در سمت چپ -------- */}
        <main className="flex-1 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div className="space-y-1 text-right">
              <div className="text-[11px] text-[#687385]">
                حساب خریدار / مذاکرات و پیش‌فاکتورها
              </div>
              <h1 className="text-[22px] font-bold text-[#1D2433]">
                سوابق مذاکرات هوش مصنوعی و پیش‌فاکتورها
              </h1>
              <p className="text-[11px] text-[#687385]">
                بازرگانی سپهر · حساب نمونه | پیشنهادها، توافق‌ها و مهلت پرداخت را
                یکجا دنبال کنید.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              {/* ستون سمت راست: لیست مذاکرات شما (۴ ستون) */}
              <div className="xl:col-span-4 bg-white rounded-[12px] border border-[#DFE3EB] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-bold text-[#1D2433]">
                    مذاکرات شما
                  </h2>
                  <span className="text-[11px] text-[#98A2B3]">۵ پرونده</span>
                </div>

                <div className="relative flex items-center h-[38px] rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3 focus-within:border-[#D92D43] focus-within:bg-white">
                  <Search className="w-3.5 h-3.5 text-[#687385] ml-2 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجوی کالا یا تأمین‌کننده"
                    className="w-full bg-transparent text-[11px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none text-right"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFilterMode(filterMode === "active" ? "all" : "active")
                    }
                    className={`h-[28px] px-3 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer border transition-colors ${
                      filterMode === "active" || filterMode === "all"
                        ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43]"
                        : "bg-white border-[#DFE3EB] text-[#687385]"
                    }`}
                  >
                    <span>فعال · ۳</span>
                    <X className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFilterMode(
                        filterMode === "archived" ? "all" : "archived"
                      )
                    }
                    className={`h-[28px] px-3 rounded-full text-[11px] font-medium flex items-center cursor-pointer border transition-colors ${
                      filterMode === "archived"
                        ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-bold"
                        : "bg-white border-[#DFE3EB] text-[#475467]"
                    }`}
                  >
                    بایگانی · ۲
                  </button>
                </div>

                {activeItems.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    <div className="text-[11px] font-bold text-[#1D2433] text-right">
                      فعال · ۳ گفتگو
                    </div>

                    {activeItems.map((item) => {
                      const isSelected = item.id === selectedId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={`p-3 rounded-[10px] border transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? "bg-[#FFF5F6] border-[#D92D43]"
                              : "bg-white border-[#DFE3EB] hover:border-[#98A2B3]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-11 h-10 rounded-[6px] bg-gray-100 overflow-hidden border border-[#DFE3EB] shrink-0">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="text-right min-w-0 flex-1">
                              <div className="text-[12px] font-bold text-[#1D2433] truncate">
                                {item.title}
                              </div>
                              <div className="text-[10px] text-[#687385] truncate">
                                {item.supplier}
                              </div>
                            </div>
                          </div>

                          <div className="text-right space-y-0.5">
                            <div className="text-[11px] font-bold text-[#1D2433]">
                              آخرین پیشنهاد: {item.lastOffer} تومان
                            </div>
                            <div className="text-[10px] text-[#687385]">
                              هر کیلوگرم · {item.unitWeight}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            {item.statusType === "agreed" ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                {item.statusLabel}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                                <Clock className="w-3 h-3" />
                                {item.statusLabel}
                              </span>
                            )}
                            <span className="text-[10px] text-[#98A2B3]">
                              {item.timeText}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {archivedItems.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <div className="text-[11px] font-bold text-[#475467] text-right">
                      بایگانی · ۲ گفتگو
                    </div>

                    {archivedItems.map((item) => {
                      const isSelected = item.id === selectedId;
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedId(item.id)}
                          className={`p-3 rounded-[10px] border transition-all cursor-pointer space-y-2 ${
                            isSelected
                              ? "bg-[#FFF5F6] border-[#D92D43]"
                              : "bg-[#FAFBFD] border-[#DFE3EB] hover:border-[#98A2B3]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-11 h-10 rounded-[6px] bg-gray-100 overflow-hidden border border-[#DFE3EB] shrink-0">
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="text-right min-w-0 flex-1">
                              <div className="text-[12px] font-bold text-[#1D2433] truncate">
                                {item.title}
                              </div>
                              <div className="text-[10px] text-[#687385] truncate">
                                {item.supplier}
                              </div>
                            </div>
                          </div>

                          <div className="text-right space-y-0.5">
                            <div className="text-[11px] font-bold text-[#1D2433]">
                              آخرین پیشنهاد: {item.lastOffer} تومان
                            </div>
                            <div className="text-[10px] text-[#687385]">
                              هر کیلوگرم · {item.unitWeight}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] font-semibold">
                              {item.statusLabel}
                            </span>
                            <span className="text-[10px] text-[#98A2B3]">
                              {item.timeText}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <p className="text-[10px] text-[#98A2B3] text-center pt-1">
                  پیشنهادهای منقضی‌شده نیازمند استعلام مجدد هستند.
                </p>
              </div>

              {/* ستون سمت چپ: جزئیات پرونده انتخاب‌شده (۸ ستون) */}
              <div className="xl:col-span-8 space-y-4">
                <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-12 rounded-[8px] bg-gray-100 overflow-hidden border border-[#DFE3EB] shrink-0">
                      <img
                        src={selectedItem.image}
                        alt={selectedItem.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-right space-y-0.5">
                      <h2 className="text-[15px] font-bold text-[#1D2433]">
                        {selectedItem.title}
                      </h2>
                      <p className="text-[11px] text-[#687385]">
                        {selectedItem.supplier} · {selectedItem.repName} ·{" "}
                        {selectedItem.location}
                      </p>
                      <p className="text-[10px] text-[#98A2B3]">
                        پرونده مذاکره {selectedItem.code} · ثبت با کمک دستیار
                        هوش مصنوعی
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#169B62] text-[11px] font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {selectedItem.statusLabel}
                  </span>
                </div>

                <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                        <Clock className="w-3 h-3" />
                        {isPaid
                          ? "پرداخت امانی انجام شد"
                          : "در انتظار پرداخت امانی"}
                      </span>
                      <div className="text-[11px] text-[#687385] pt-0.5">
                        مهلت نهایی: ۱۴ مهر ۱۴۰۵ · ساعت ۱۰:۳۰
                      </div>
                    </div>

                    <div className="text-right sm:text-left space-y-0.5">
                      <div className="text-[20px] font-bold text-[#B45309]">
                        ۲۳ ساعت و ۴۵ دقیقه
                      </div>
                      <div className="text-[10px] text-[#687385]">
                        باقی‌مانده تا پایان مهلت پرداخت
                      </div>
                    </div>
                  </div>

                  <div className="py-2.5 px-4 rounded-[8px] bg-[#FAFBFD] border border-[#F1F3F7] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 text-[#169B62] font-bold">
                      <Check className="w-3.5 h-3.5" />
                      <span>پیش‌فاکتور · صادرشده</span>
                    </div>
                    <ChevronLeft className="w-3.5 h-3.5 text-[#CBD5E1]" />
                    <div className="font-bold text-[#1D2433]">
                      {isPaid
                        ? "پرداخت امانی · تکمیل‌شده"
                        : "پرداخت امانی · در انتظار"}
                    </div>
                    <ChevronLeft className="w-3.5 h-3.5 text-[#CBD5E1]" />
                    <div className="text-[#98A2B3]">
                      ارسال کالا · پس از پرداخت
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-[#687385]">
                      {isPaid
                        ? "مبلغ در حساب امانی عمده‌راه ثبت شد و تأمین‌کننده در حال بارگیری است."
                        : "هنوز وجهی پرداخت نشده و ارسال آغاز نشده است. زمان نمایش: ۱۳ مهر، ۱۰:۴۵."}
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsPaid(!isPaid)}
                      className={`h-[38px] px-6 rounded-[8px] text-white text-[12px] font-bold transition-colors cursor-pointer shrink-0 ${
                        isPaid
                          ? "bg-[#169B62]"
                          : "bg-[#D92D43] hover:bg-[#BC2338]"
                      }`}
                    >
                      {isPaid ? "پرداخت امانی ثبت شد ✓" : "پرداخت امانی"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* روند مذاکره و توافق (۷ ستون) */}
                  <div className="lg:col-span-7 bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-bold text-[#1D2433]">
                        روند مذاکره و توافق
                      </h3>
                      <span className="text-[11px] text-[#98A2B3]">
                        ۱۳ مهر ۱۴۰۵
                      </span>
                    </div>
                    <p className="text-[11px] text-[#687385] border-b border-[#F1F3F7] pb-3">
                      دستیار هوش مصنوعی مذاکره را ثبت می‌کند؛ تأیید نهایی و صدور
                      پیش‌فاکتور با تأمین‌کننده است.
                    </p>

                    <div className="space-y-4 relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#687385] shrink-0 mt-0.5">
                            <ClipboardList className="w-3.5 h-3.5" />
                          </div>
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#1D2433]">
                              ثبت درخواست خرید و آغاز مذاکره
                            </div>
                            <div className="text-[10px] text-[#98A2B3]">
                              خریدار · بازرگانی سپهر
                            </div>
                            <p className="text-[11px] text-[#475467] pt-0.5">
                              خرید ۵,۰۰۰ کیلوگرم برنج طارم هاشمی، ۵۰۰ کیسه ۱۰
                              کیلوگرمی، با مقصد تهران.
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#98A2B3] shrink-0">
                          ۱۰:۳۰
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#687385] shrink-0 mt-0.5">
                            <MessageSquare className="w-3.5 h-3.5" />
                          </div>
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#1D2433]">
                              دریافت قیمت اولیه از تأمین‌کننده
                            </div>
                            <div className="text-[10px] text-[#98A2B3]">
                              {selectedItem.repName} · {selectedItem.supplier}
                            </div>
                            <p className="text-[11px] text-[#475467] pt-0.5">
                              قیمت پایه برای سفارش ۵ تن: هر کیلوگرم{" "}
                              {selectedItem.basePrice} تومان. موجودی اعلام‌شده:
                              ۲۰ تن.
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#98A2B3] shrink-0">
                          ۱۰:۳۲
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#FFF0F2] border border-[#F5D0D6] flex items-center justify-center text-[#D92D43] shrink-0 mt-0.5">
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#1D2433]">
                              پیشنهاد متقابل دستیار هوش مصنوعی
                            </div>
                            <div className="text-[10px] text-[#98A2B3]">
                              دستیار هوش مصنوعی · به درخواست خریدار
                            </div>
                            <p className="text-[11px] text-[#475467] pt-0.5">
                              درخواست کاهش قیمت به {selectedItem.lastOffer}{" "}
                              تومان و تثبیت هزینه حمل تا تهران در مبلغ ۳,۰۰۰,۰۰۰
                              تومان.
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#98A2B3] shrink-0">
                          ۱۰:۳۶
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#ECFDF3] border border-[#ABEFC6] flex items-center justify-center text-[#169B62] shrink-0 mt-1">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 p-3 rounded-[10px] bg-[#ECFDF3] border border-[#ABEFC6] flex items-start justify-between gap-2">
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#169B62]">
                              توافق قیمت: {selectedItem.discountPercent} تخفیف
                            </div>
                            <div className="text-[10px] text-[#169B62]/80">
                              تأیید خریدار و تأمین‌کننده
                            </div>
                            <p className="text-[11px] text-[#1D2433] pt-0.5">
                              کاهش ۲,۰۰۰ تومان در هر کیلوگرم؛ صرفه‌جویی کل{" "}
                              {selectedItem.savingsAmount} تومان نسبت به قیمت
                              پایه.
                            </p>
                          </div>
                          <span className="text-[10px] text-[#169B62] shrink-0">
                            ۱۰:۴۰
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#687385] shrink-0 mt-0.5">
                            <Truck className="w-3.5 h-3.5" />
                          </div>
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#1D2433]">
                              تأیید شرایط تحویل و حمل
                            </div>
                            <div className="text-[10px] text-[#98A2B3]">
                              تأمین‌کننده · شرایط تأییدشده
                            </div>
                            <p className="text-[11px] text-[#475467] pt-0.5">
                              مبدأ بابل، مقصد انبار خریدار در تهران. ارسال
                              حداکثر ۲ روز کاری پس از پرداخت امانی. هزینه حمل با
                              خریدار.
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#98A2B3] shrink-0">
                          ۱۰:۴۲
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#687385] shrink-0 mt-0.5">
                            <FileText className="w-3.5 h-3.5" />
                          </div>
                          <div className="space-y-0.5 text-right">
                            <div className="text-[12px] font-bold text-[#1D2433]">
                              صدور پیش‌فاکتور توسط تأمین‌کننده
                            </div>
                            <div className="text-[10px] text-[#98A2B3]">
                              {selectedItem.supplier} · پیش‌فاکتور{" "}
                              {selectedItem.invoiceCode}
                            </div>
                            <p className="text-[11px] text-[#475467] pt-0.5">
                              پیش‌فاکتور صادر شد. مبلغ نهایی{" "}
                              {selectedItem.finalAmount} تومان؛ در انتظار پرداخت
                              امانی خریدار.
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#98A2B3] shrink-0">
                          ۱۰:۴۵
                        </span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link
                        href="/chat"
                        className="w-full h-[38px] rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold flex items-center justify-center transition-colors"
                      >
                        مشاهده گفتگوی مستقیم با تأمین‌کننده
                      </Link>
                    </div>
                  </div>

                  {/* خلاصه توافق (۵ ستون) */}
                  <div className="lg:col-span-5 bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
                    <div className="space-y-0.5 text-right">
                      <h3 className="text-[15px] font-bold text-[#1D2433]">
                        خلاصه توافق
                      </h3>
                      <p className="text-[10px] text-[#98A2B3]">
                        پیش‌فاکتور {selectedItem.invoiceCode} · همه مبالغ به
                        تومان
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowInvoiceModal(true)}
                      className="w-full h-[36px] rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
                    >
                      پیش‌نمایش پیش‌فاکتور
                    </button>

                    <div className="p-3.5 rounded-[10px] bg-[#ECFDF3] border border-[#ABEFC6] text-center space-y-1">
                      <div className="text-[18px] font-bold text-[#169B62]">
                        {selectedItem.discountPercent} تخفیف
                      </div>
                      <div className="text-[11px] font-medium text-[#169B62]">
                        {selectedItem.savingsAmount} تومان صرفه‌جویی
                      </div>
                    </div>

                    <div className="space-y-2.5 text-[11px] pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[#687385]">قیمت پایه / کیلو</span>
                        <span className="font-bold text-[#1D2433]">
                          {selectedItem.basePrice}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#687385]">
                          قیمت توافق / کیلو
                        </span>
                        <span className="font-bold text-[#1D2433]">
                          {selectedItem.lastOffer}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pb-2.5 border-b border-[#F1F3F7]">
                        <span className="text-[#687385]">مقدار سفارش</span>
                        <span className="font-bold text-[#1D2433]">
                          {selectedItem.unitWeight}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#687385]">جمع کالا</span>
                        <span className="font-bold text-[#1D2433]">
                          {selectedItem.goodsTotal}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#687385]">هزینه حمل</span>
                        <span className="font-bold text-[#1D2433]">
                          {selectedItem.shippingCost}
                        </span>
                      </div>

                      <div className="p-3 rounded-[8px] bg-[#FFF5F6] border border-[#F5D0D6] flex items-center justify-between">
                        <span className="font-bold text-[#1D2433]">
                          مبلغ نهایی
                        </span>
                        <span className="text-[14px] font-bold text-[#1D2433]">
                          {selectedItem.finalAmount}
                        </span>
                      </div>

                      <p className="text-[10px] text-[#98A2B3] leading-4 text-right">
                        {selectedItem.bagsText} · مبلغ اضافی در این نمونه منظور
                        نشده است.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F1F3F7] space-y-2 text-right text-[11px]">
                      <div className="font-bold text-[#1D2433] text-[12px]">
                        شرایط تحویل تأییدشده
                      </div>
                      <div className="text-[#475467]">مبدأ: مازندران، بابل</div>
                      <div className="text-[#475467]">
                        مقصد: انبار سپهر، تهران
                      </div>
                      <div className="text-[#475467]">
                        ارسال: حداکثر ۲ روز کاری پس از پرداخت امانی
                      </div>
                      <div className="text-[#475467]">
                        هزینه حمل: بر عهده خریدار؛ در مبلغ نهایی لحاظ شده
                      </div>
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          شرایط تأییدشده
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F1F3F7] space-y-1 text-right text-[10px] text-[#98A2B3]">
                      <div className="font-bold text-[#1D2433] text-[11px]">
                        پیش‌فاکتور {selectedItem.invoiceCode}
                      </div>
                      <div>صادرکننده: {selectedItem.supplier}</div>
                      <div>صدور: ۱۳ مهر ۱۴۰۵ · ۱۰:۴۵</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 text-[10px] text-[#98A2B3] text-right">
            نمونه نمایشی: اطلاعات معامله و پیش‌فاکتور برای نمایش رابط کاربری است
            و اعتبار حقوقی ندارد.
          </div>
        </main>
      </div>
    </div>
  );
}