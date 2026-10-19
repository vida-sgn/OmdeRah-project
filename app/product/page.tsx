"use client";

import { useState } from "react";
import Header from "../../components/Header";
import Link from "next/link";
import {
  ChevronLeft,
  Check,
  X,
  Truck,
  Clock,
  Maximize2,
  TrendingDown,
  TrendingUp,
  Share2,
  Bookmark,
} from "lucide-react";

// تعریف پله‌های حجمی سفارش برای محاسبه زنده
type VolumeTier = "tier1" | "tier2" | "tier3";

export default function ProductComparePage() {
  // ۱. استیت تأمین‌کننده انتخاب‌شده (پیش‌فرض: ۱ - شالیکوبی خوشه طلایی)
  const [selectedSupplierId, setSelectedSupplierId] = useState<number>(1);

  // ۲. استیت پله حجمی انتخاب‌شده (پیش‌فرض: tier3 یعنی ۵ تن = ۵۰۰۰ کیلو مطابق فیگما)
  const [selectedTier, setSelectedTier] = useState<VolumeTier>("tier3");

  // ۳. استیت تب فعال بالای جدول
  const [activeTab, setActiveTab] = useState<"suppliers" | "priceHistory" | "specs">("suppliers");

  // ۴. استیت‌های فیلتر جدول
  const [onlyVerified, setOnlyVerified] = useState<boolean>(true);
  const [onlyReadyToShip, setOnlyReadyToShip] = useState<boolean>(false);

  // ۵. استیت گالری عکس و مودال بزرگ‌نمایی (Lightbox)
  const [activeImage, setActiveImage] = useState<number>(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  // ۶. استیت ذخیره کالا و کپی لینک اشتراک‌گذاری
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [copiedToast, setCopiedToast] = useState<boolean>(false);

  const galleryImages = [
    "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80",
  ];

  // دیتای دقیق ۴ تأمین‌کننده همراه با مقادیر عددی برای محاسبه زنده
  const suppliers = [
    {
      id: 1,
      name: "شالیکوبی خوشه طلایی",
      shortName: "خوشه طلایی",
      location: "مازندران · بابل",
      verified: true,
      priceTier1: "۱۳۲,۰۰۰",
      priceTier1Num: 132000,
      priceTier2: "۱۳۰,۰۰۰",
      priceTier2Num: 130000,
      priceTier3: "۱۲۸,۰۰۰",
      priceTier3Num: 128000,
      priceTier3Available: true,
      stockType: "ready",
      stockLabel: "آماده ارسال",
      stockDetail: "۲۰ تن · ارسال ۲ روزه",
    },
    {
      id: 2,
      name: "بازرگانی برنج شمال",
      shortName: "برنج شمال",
      location: "گیلان · رشت",
      verified: true,
      priceTier1: "۱۳۵,۰۰۰",
      priceTier1Num: 135000,
      priceTier2: "۱۳۲,۰۰۰",
      priceTier2Num: 132000,
      priceTier3: "۱۲۹,۰۰۰",
      priceTier3Num: 129000,
      priceTier3Available: true,
      stockType: "ready",
      stockLabel: "آماده ارسال",
      stockDetail: "۱۲ تن · ارسال ۳ روزه",
    },
    {
      id: 3,
      name: "عمده‌فروشی دانه سبز",
      shortName: "دانه سبز",
      location: "تهران · بازار مولوی",
      verified: true,
      priceTier1: "۱۳۸,۰۰۰",
      priceTier1Num: 138000,
      priceTier2: "۱۳۴,۰۰۰",
      priceTier2Num: 134000,
      priceTier3: "—",
      priceTier3Num: 134000,
      priceTier3Available: false,
      stockType: "limited",
      stockLabel: "موجودی محدود",
      stockDetail: "۲ تن · ارسال امروز",
    },
    {
      id: 4,
      name: "تعاونی شالیکاران خزر",
      shortName: "شالیکاران خزر",
      location: "مازندران · آمل",
      verified: true,
      priceTier1: "۱۳۴,۰۰۰",
      priceTier1Num: 134000,
      priceTier2: "۱۳۱,۰۰۰",
      priceTier2Num: 131000,
      priceTier3: "۱۲۸,۵۰۰",
      priceTier3Num: 128500,
      priceTier3Available: true,
      stockType: "custom",
      stockLabel: "تأمین سفارشی",
      stockDetail: "۳۰ تن · تأمین ۷ روزه",
    },
  ];

  // اعمال فیلترهای «فقط تأییدشده» و «آماده ارسال»
  const filteredSuppliers = suppliers.filter((s) => {
    if (onlyVerified && !s.verified) return false;
    if (onlyReadyToShip && s.stockType !== "ready") return false;
    return true;
  });

  const selectedSupplier =
    suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

  // محاسبه زنده حجم، تعداد کیسه و مبلغ کل بر اساس پله انتخابی
  const tierConfig = {
    tier1: { label: "سفارش ۵۰۰ کیلو · ۵۰ کیسه", weightKg: 500 },
    tier2: { label: "سفارش ۱ تن · ۱۰۰ کیسه", weightKg: 1000 },
    tier3: { label: "سفارش ۵ تن · ۵۰۰ کیسه", weightKg: 5000 },
  };

  const activeTier =
    selectedTier === "tier3" && !selectedSupplier.priceTier3Available
      ? "tier2"
      : selectedTier;

  const unitPrice =
    activeTier === "tier1"
      ? selectedSupplier.priceTier1Num
      : activeTier === "tier2"
      ? selectedSupplier.priceTier2Num
      : selectedSupplier.priceTier3Num;

  const totalAmount = unitPrice * tierConfig[activeTier].weightKg;
  const formattedTotal = totalAmount.toLocaleString("fa-IR");

  // هندلر دکمه اشتراک‌گذاری
  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <Header />

      {/* نوتیفیکیشن کپی شدن لینک اشتراک‌گذاری */}
      {copiedToast && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#1D2433] text-white text-[12px] font-medium px-4 py-2.5 rounded-[8px] shadow-lg flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-[#169B62]" />
          <span>لینک صفحه محصول در حافظه کپی شد!</span>
        </div>
      )}

      {/* مودال بزرگ‌نمایی تصویر (Lightbox) */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-[12px] overflow-hidden p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-5 left-5 z-10 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={galleryImages[activeImage]}
              alt="برنج طارم هاشمی درجه یک"
              className="w-full max-h-[75vh] object-cover rounded-[8px]"
            />
            <div className="flex items-center justify-center gap-3 pt-3">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-12 rounded-[6px] overflow-hidden border-2 cursor-pointer ${
                    activeImage === i ? "border-[#D92D43]" : "border-transparent opacity-60"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="max-w-[1280px] mx-auto px-6 py-6">
        {/* ================= ۱. مسیر راهنما (Breadcrumb) ================= */}
        <nav className="flex items-center gap-1.5 text-[12px] text-[#687385] mb-3">
          <Link href="/" className="hover:text-[#D92D43] transition-colors">
            عمده‌راه
          </Link>
          <ChevronLeft className="w-3.5 h-3.5 text-[#98A2B3]" />
          <Link href="/search" className="hover:text-[#D92D43] transition-colors">
            کشاورزی و غذایی
          </Link>
          <ChevronLeft className="w-3.5 h-3.5 text-[#98A2B3]" />
          <span className="text-[#1D2433] font-medium">برنج ایرانی</span>
        </nav>

        {/* ================= ۲. عنوان صفحه و دکمه‌های ذخیره/اشتراک‌گذاری ================= */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="text-[24px] font-bold text-[#1D2433]">
                برنج طارم هاشمی درجه یک
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F2] text-[#D92D43] text-[11px] font-semibold">
                پرفروش
              </span>
            </div>
            <p className="text-[13px] text-[#687385]">
              برنج ایرانی · عرضه عمده در کیسه‌های ۱۰ کیلوگرمی · مقایسه ۴ تأمین‌کننده
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={() => setIsSaved(!isSaved)}
              className={`h-[36px] px-4 rounded-[8px] border text-[12px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isSaved
                  ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43]"
                  : "bg-white border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43]"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-[#D92D43]" : ""}`} />
              <span>{isSaved ? "ذخیره شد" : "ذخیره کالا"}</span>
            </button>

            <button
              onClick={handleShare}
              className="h-[36px] px-4 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>اشتراک‌گذاری</span>
            </button>
          </div>
        </div>

        {/* ================= ۳. گرید اصلی دو ستونه ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* -------- ستون سمت راست: جدول مقایسه تأمین‌کنندگان (۸ ستون از ۱۲) -------- */}
          <div className="lg:col-span-8 bg-white rounded-[12px] border border-[#DFE3EB] p-6">
            {/* تب‌های بالای کارت (کاملاً تعاملی) */}
            <div className="flex items-center gap-7 border-b border-[#DFE3EB] text-[13px] mb-5">
              <button
                onClick={() => setActiveTab("suppliers")}
                className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                  activeTab === "suppliers"
                    ? "border-[#D92D43] text-[#D92D43] font-bold"
                    : "border-transparent text-[#687385] hover:text-[#1D2433] font-medium"
                }`}
              >
                تأمین‌کنندگان ({filteredSuppliers.length.toLocaleString("fa-IR")})
              </button>
              <button
                onClick={() => setActiveTab("priceHistory")}
                className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                  activeTab === "priceHistory"
                    ? "border-[#D92D43] text-[#D92D43] font-bold"
                    : "border-transparent text-[#687385] hover:text-[#1D2433] font-medium"
                }`}
              >
                تغییرات قیمت
              </button>
              <button
                onClick={() => setActiveTab("specs")}
                className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                  activeTab === "specs"
                    ? "border-[#D92D43] text-[#D92D43] font-bold"
                    : "border-transparent text-[#687385] hover:text-[#1D2433] font-medium"
                }`}
              >
                مشخصات کالا
              </button>
            </div>

            {/* محتوای تب ۱: لیست تأمین‌کنندگان */}
            {activeTab === "suppliers" && (
              <>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[16px] font-bold text-[#1D2433]">
                      مقایسه قیمت و شرایط تأمین
                    </h2>
                    <span className="text-[11px] text-[#687385]">
                      آخرین به‌روزرسانی: امروز، ۱۰:۳۰
                    </span>
                  </div>

                  {/* چیپ‌های فیلتر زنده + انتخاب پله حجم */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setOnlyVerified(!onlyVerified)}
                        className={`h-[30px] px-3 rounded-full border text-[12px] flex items-center gap-1.5 transition-all cursor-pointer ${
                          onlyVerified
                            ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-semibold"
                            : "bg-white border-[#DFE3EB] text-[#687385] hover:border-[#1D2433]"
                        }`}
                      >
                        <span>فقط تأییدشده</span>
                        {onlyVerified && <X className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => setOnlyReadyToShip(!onlyReadyToShip)}
                        className={`h-[30px] px-3 rounded-full border text-[12px] flex items-center gap-1.5 transition-all cursor-pointer ${
                          onlyReadyToShip
                            ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-semibold"
                            : "bg-white border-[#DFE3EB] text-[#1D2433] font-medium hover:border-[#1D2433]"
                        }`}
                      >
                        <span>آماده ارسال</span>
                        {onlyReadyToShip && <X className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <span className="text-[12px] text-[#687385]">
                      همه قیمت‌ها: تومان / کیلوگرم · حداقل سفارش: ۵۰۰ کیلوگرم
                    </span>
                  </div>
                </div>

                {/* سرستون‌های جدول (با قابلیت کلیک برای تغییر حجم سفارش!) */}
                <div className="grid grid-cols-12 items-center bg-[#F7F8FA] rounded-[8px] px-4 py-2.5 text-[11px] font-medium text-[#687385] mb-2.5">
                  <div className="col-span-3 text-right">تأمین‌کننده / محل عرضه</div>
                  <button
                    onClick={() => setSelectedTier("tier1")}
                    className={`col-span-2 text-center cursor-pointer transition-colors ${
                      selectedTier === "tier1" ? "text-[#D92D43] font-bold" : "hover:text-[#1D2433]"
                    }`}
                    title="کلیک برای محاسبه بر اساس ۵۰۰ کیلو"
                  >
                    ۵۰۰ تا ۹۹۹ کیلو
                  </button>
                  <button
                    onClick={() => setSelectedTier("tier2")}
                    className={`col-span-2 text-center cursor-pointer transition-colors ${
                      selectedTier === "tier2" ? "text-[#D92D43] font-bold" : "hover:text-[#1D2433]"
                    }`}
                    title="کلیک برای محاسبه بر اساس ۱ تن"
                  >
                    ۱,۰۰۰–۴,۹۹۹ کیلو
                  </button>
                  <button
                    onClick={() => setSelectedTier("tier3")}
                    className={`col-span-2 text-center cursor-pointer transition-colors ${
                      selectedTier === "tier3" ? "text-[#D92D43] font-bold" : "hover:text-[#1D2433]"
                    }`}
                    title="کلیک برای محاسبه بر اساس ۵ تن"
                  >
                    ۵ تن و بیشتر
                  </button>
                  <div className="col-span-1 text-center">انتخاب</div>
                  <div className="col-span-2 text-left">موجودی عمده</div>
                </div>

                {/* ردیف‌های تأمین‌کنندگان */}
                <div className="space-y-2.5">
                  {filteredSuppliers.map((sup) => {
                    const isSelected = sup.id === selectedSupplierId;
                    return (
                      <div
                        key={sup.id}
                        onClick={() => setSelectedSupplierId(sup.id)}
                        className={`grid grid-cols-12 items-center rounded-[10px] px-4 py-3.5 border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#FFF5F6] border-[#D92D43] shadow-2xs"
                            : "bg-white border-[#DFE3EB] hover:border-[#98A2B3] hover:bg-[#FAFBFD]"
                        }`}
                      >
                        {/* ستون ۱: نام تأمین‌کننده و شهر */}
                        <div className="col-span-3 space-y-1 text-right">
                          <div className="text-[13px] font-bold text-[#1D2433]">
                            {sup.name}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#687385]">
                            <span>{sup.location}</span>
                            {sup.verified && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#ECFDF3] text-[#169B62] text-[10px] font-semibold">
                                <Check className="w-2.5 h-2.5" />
                                تأییدشده
                              </span>
                            )}
                          </div>
                        </div>

                        {/* ستون ۲: ۵۰۰ تا ۹۹۹ کیلو */}
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSupplierId(sup.id);
                            setSelectedTier("tier1");
                          }}
                          className={`col-span-2 text-center text-[13px] font-bold rounded py-1 transition-colors ${
                            isSelected && activeTier === "tier1"
                              ? "text-[#D92D43]"
                              : "text-[#1D2433] hover:text-[#D92D43]"
                          }`}
                        >
                          {sup.priceTier1}
                        </div>

                        {/* ستون ۳: ۱,۰۰۰ تا ۴,۹۹۹ کیلو */}
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSupplierId(sup.id);
                            setSelectedTier("tier2");
                          }}
                          className={`col-span-2 text-center text-[13px] font-bold rounded py-1 transition-colors ${
                            isSelected && activeTier === "tier2"
                              ? "text-[#D92D43]"
                              : "text-[#1D2433] hover:text-[#D92D43]"
                          }`}
                        >
                          {sup.priceTier2}
                        </div>

                        {/* ستون ۴: ۵ تن و بیشتر */}
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSupplierId(sup.id);
                            if (sup.priceTier3Available) setSelectedTier("tier3");
                          }}
                          className="col-span-2 text-center"
                        >
                          {sup.priceTier3Available ? (
                            <div>
                              <div
                                className={`text-[13px] font-bold ${
                                  isSelected && activeTier === "tier3"
                                    ? "text-[#D92D43]"
                                    : "text-[#1D2433]"
                                }`}
                              >
                                {sup.priceTier3}
                              </div>
                              <div className="text-[10px] text-[#687385]">
                                تومان / کیلوگرم
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[13px] font-bold text-[#687385]">
                                —
                              </div>
                              <div className="text-[10px] text-[#687385]">
                                ناموجود در این حجم
                              </div>
                            </div>
                          )}
                        </div>

                        {/* ستون ۵: دکمه انتخاب / منتخب */}
                        <div className="col-span-1 flex justify-center">
                          <button
                            className={`h-[32px] px-3.5 rounded-[6px] text-[12px] font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#D92D43] text-white shadow-xs"
                                : "bg-[#F7F8FA] border border-[#DFE3EB] text-[#1D2433] hover:border-[#D92D43] hover:text-[#D92D43]"
                            }`}
                          >
                            {isSelected ? "منتخب" : "انتخاب"}
                          </button>
                        </div>

                        {/* ستون ۶: موجودی عمده */}
                        <div className="col-span-2 flex flex-col items-end space-y-1">
                          {sup.stockType === "ready" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EFF4FF] text-[#2E6BE6] text-[10px] font-semibold">
                              <Truck className="w-3 h-3" />
                              {sup.stockLabel}
                            </span>
                          )}
                          {sup.stockType === "limited" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF4ED] text-[#D9822B] text-[10px] font-semibold">
                              <Clock className="w-3 h-3" />
                              {sup.stockLabel}
                            </span>
                          )}
                          {sup.stockType === "custom" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] font-semibold">
                              {sup.stockLabel}
                            </span>
                          )}
                          <span className="text-[10px] text-[#687385]">
                            {sup.stockDetail}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* محتوای تب ۲: تغییرات قیمت (وقتی کاربر روی تب دوم کلیک می‌کند) */}
            {activeTab === "priceHistory" && (
              <div className="py-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-[#1D2433]">
                    روند تغییرات میانگین قیمت عمده (۶ ماه اخیر)
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[12px] text-[#169B62] font-semibold bg-[#ECFDF3] px-2.5 py-1 rounded-full">
                    <TrendingDown className="w-3.5 h-3.5" />
                    ۱.۵٪ کاهش نسبت به ماه گذشته
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { month: "تیر ۱۴۰۵", avg: "۱۳۴,۰۰۰", change: "+۲٪", up: true },
                    { month: "مرداد ۱۴۰۵", avg: "۱۳۲,۵۰۰", change: "-۱.۱٪", up: false },
                    { month: "شهریور ۱۴۰۵", avg: "۱۳۰,۰۰۰", change: "-۱.۸٪", up: false },
                    { month: "مهر ۱۴۰۵ (جاری)", avg: "۱۲۸,۰۰۰", change: "-۱.۵٪", up: false },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] space-y-1"
                    >
                      <div className="text-[11px] text-[#687385]">{item.month}</div>
                      <div className="text-[15px] font-bold text-[#1D2433]">
                        {item.avg} <span className="text-[10px] font-normal">تومان</span>
                      </div>
                      <div
                        className={`text-[11px] font-semibold flex items-center gap-1 ${
                          item.up ? "text-[#D92D43]" : "text-[#169B62]"
                        }`}
                      >
                        {item.up ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        <span>{item.change}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* محتوای تب ۳: مشخصات تکمیلی کالا */}
            {activeTab === "specs" && (
              <div className="py-3 space-y-3">
                <h3 className="text-[15px] font-bold text-[#1D2433]">
                  مشخصات فنی و استانداردهای کیفی برنج طارم هاشمی
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  {[
                    { k: "کشت", v: "کشت اول (فریدونکنار و بابل)" },
                    { k: "درصد شکستگی (نیم‌دانه)", v: "زیر ۲ درصد (سورتینگ لیزری)" },
                    { k: "حداکثر رطوبت دانه", v: "۱۲ درصد (استاندارد انبارداری)" },
                    { k: "نوع بسته‌بندی عمده", v: "کیسه پلی‌پروپیلن لمینت‌دار ۱۰ و ۵۰ کیلویی" },
                    { k: "شرایط ارسال نمونه", v: "امکان ارسال بسته نمونه ۱ کیلوگرمی پیش از تسویه" },
                    { k: "گواهی بهداشت و سیب سلامت", v: "دارد (قابل استعلام در پیش‌فاکتور)" },
                  ].map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-between"
                    >
                      <span className="text-[#687385]">{row.k}</span>
                      <span className="font-bold text-[#1D2433]">{row.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* باکس خاکستری پایین جدول (خلاصه انتخاب و دکمه‌های گفت‌وگو / پیش‌فاکتور) */}
            <div className="mt-5 bg-[#F7F8FA] rounded-[10px] border border-[#DFE3EB] p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              {/* سمت راست: توضیحات منتخب */}
              <div className="space-y-1">
                <div className="text-[13px] font-bold text-[#1D2433]">
                  منتخب: {selectedSupplier.shortName} · {tierConfig[activeTier].label}
                </div>
                <p className="text-[11px] text-[#687385]">
                  مذاکره مستقیم با تأمین‌کننده یا کمک دستیار هوشمند
                </p>
                <p className="text-[11px] text-[#687385]">
                  هزینه ارسال در پیش‌فاکتور محاسبه می‌شود.
                </p>
              </div>

              {/* سمت چپ: برآورد کل و ۲ دکمه اقدام */}
              <div className="w-full md:w-auto flex flex-col items-end space-y-2.5">
                <div className="flex items-baseline gap-1.5 text-[12px] text-[#687385]">
                  <span>برآورد کل:</span>
                  <span className="text-[18px] font-bold text-[#1D2433]">
                    {formattedTotal}
                  </span>
                  <span>تومان</span>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <Link
                    href="/chat"
                    className="flex-1 md:flex-initial h-[40px] px-7 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-semibold flex items-center justify-center transition-colors shadow-2xs"
                  >
                    گفت‌وگو و مذاکره
                  </Link>
                  <Link
                    href="/buyer/negotiations"
                    className="flex-1 md:flex-initial h-[40px] px-5 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[13px] font-semibold flex items-center justify-center transition-colors"
                  >
                    درخواست پیش‌فاکتور
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* -------- ستون سمت چپ: تصویر، حداقل سفارش و مشخصات کالا (۴ ستون از ۱۲) -------- */}
          <div className="lg:col-span-4 bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
            {/* عکس بزرگ اصلی (کلیک روی عکس یا دکمه بزرگ‌نمایی مودال را باز می‌کند) */}
            <div
              onClick={() => setIsLightboxOpen(true)}
              className="relative h-[220px] rounded-[10px] overflow-hidden bg-gray-100 group cursor-pointer"
            >
              <img
                src={galleryImages[activeImage]}
                alt="برنج طارم هاشمی درجه یک"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLightboxOpen(true);
                }}
                className="absolute bottom-3 left-3 w-8 h-8 rounded-[6px] bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#1D2433] shadow-xs hover:bg-white cursor-pointer"
                title="بزرگ‌نمایی تصویر"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* ۳ تصویر کوچک گالری (Thumbnails) */}
            <div className="flex items-center justify-start gap-2.5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-[60px] h-[46px] rounded-[8px] overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImage === idx
                      ? "border-[#D92D43] scale-105"
                      : "border-[#DFE3EB] opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`تصویر ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* باکس صورتی حداقل سفارش */}
            <div className="bg-[#FFF5F6] border border-[#F5D0D6] rounded-[10px] p-3.5 flex items-center justify-between">
              <div className="space-y-0.5 text-right">
                <div className="text-[12px] font-bold text-[#1D2433]">
                  حداقل سفارش
                </div>
                <div className="text-[11px] text-[#687385]">حداقل سفارش</div>
              </div>
              <div className="space-y-0.5 text-left">
                <div className="text-[15px] font-bold text-[#D92D43]">
                  ۵۰۰ کیلوگرم
                </div>
                <div className="text-[11px] text-[#687385]">
                  ۵۰ کیسه ۱۰ کیلوگرمی
                </div>
              </div>
            </div>

            {/* جدول مشخصات کالا */}
            <div className="pt-2 space-y-3">
              <h3 className="text-[14px] font-bold text-[#1D2433]">
                مشخصات کالا
              </h3>

              <div className="divide-y divide-[#F1F3F7] text-[12px]">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#687385]">نوع برنج</span>
                  <span className="font-bold text-[#1D2433]">
                    طارم هاشمی · درجه یک
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#687385]">مبدأ عرضه</span>
                  <span className="font-bold text-[#1D2433]">
                    مازندران، ایران
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#687385]">بسته‌بندی</span>
                  <span className="font-bold text-[#1D2433]">
                    کیسه ۱۰ کیلوگرمی
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#687385]">واحد مقایسه قیمت</span>
                  <span className="font-bold text-[#1D2433]">
                    تومان / کیلوگرم
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#F1F3F7] text-left">
                <span className="text-[11px] text-[#687385]">
                  امکان درخواست نمونه پیش از خرید عمده
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= ۴. نوار باریک فوتر پایین این صفحه ================= */}
        <div className="mt-8 pt-4 border-t border-[#DFE3EB] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#687385] gap-2">
          <span>
            قیمت و موجودی نهایی پس از تأیید تأمین‌کننده در پیش‌فاکتور ثبت می‌شود.
          </span>
          <span>مشاوره خرید: ۰۲۱-۹۱۰۸۲۰۰۰</span>
        </div>
      </main>
    </div>
  );
}