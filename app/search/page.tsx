"use client";

import { useState, useMemo } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Bookmark,
  Star,
  ArrowLeft,
  Check,
} from "lucide-react";

// داده‌های اولیه محصولات با مقادیر عددی برای فیلتر و مرتب‌سازی واقعی
const initialProducts = [
  {
    id: 1,
    title: "برنج طارم هاشمی درجه یک",
    supplier: "شالیکوبی خوشه طلایی · مازندران · بابل",
    province: "مازندران",
    rating: "۴.۹",
    ratingNum: 4.9,
    minOrder: "۵۰۰ کیلوگرم",
    minOrderNum: 500,
    price: "۱۲۸,۰۰۰ تا ۱۳۲,۰۰۰",
    minPriceNum: 128000,
    maxPriceNum: 132000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · ۲ روزه",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    title: "برنج صدری دم‌سیاه گیلان",
    supplier: "بازرگانی برنج شمال · گیلان · رشت",
    province: "گیلان",
    rating: "۴.۸",
    ratingNum: 4.8,
    minOrder: "۳۰۰ کیلوگرم",
    minOrderNum: 300,
    price: "۱۵۸,۰۰۰ تا ۱۶۸,۰۰۰",
    minPriceNum: 158000,
    maxPriceNum: 168000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · ۳ روزه",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    title: "برنج فجر سورت‌شده",
    supplier: "تعاونی شالیکاران خزر · مازندران · آمل",
    province: "مازندران",
    rating: "۴.۷",
    ratingNum: 4.7,
    minOrder: "۵۰۰ کیلوگرم",
    minOrderNum: 500,
    price: "۹۵,۰۰۰ تا ۱۰۲,۰۰۰",
    minPriceNum: 95000,
    maxPriceNum: 102000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · ۲ روزه",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    title: "برنج شیرودی ممتاز",
    supplier: "شالیکوبی دانه سفید · مازندران · تنکابن",
    province: "مازندران",
    rating: "۴.۶",
    ratingNum: 4.6,
    minOrder: "۲۰۰ کیلوگرم",
    minOrderNum: 200,
    price: "۸۸,۰۰۰ تا ۹۴,۰۰۰",
    minPriceNum: 88000,
    maxPriceNum: 94000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · ۱ روزه",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1613728913293-c99bb00ef39c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 5,
    title: "برنج طارم محلی معطر",
    supplier: "بازرگانی کشت سبز · گیلان · لاهیجان",
    province: "گیلان",
    rating: "۴.۸",
    ratingNum: 4.8,
    minOrder: "۱۰۰ کیلوگرم",
    minOrderNum: 100,
    price: "۱۴۰,۰۰۰ تا ۱۴۸,۰۰۰",
    minPriceNum: 140000,
    maxPriceNum: 148000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · ۲ روزه",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    title: "برنج نیم‌دانه هاشمی",
    supplier: "عمده‌فروشی دانه سبز · تهران · بازار مولوی",
    province: "تهران",
    rating: "۴.۷",
    ratingNum: 4.7,
    minOrder: "۱۰۰ کیلوگرم",
    minOrderNum: 100,
    price: "۸۰,۰۰۰ تا ۸۶,۰۰۰",
    minPriceNum: 80000,
    maxPriceNum: 86000,
    unit: "تومان / کیلوگرم",
    badge: "آماده ارسال · امروز",
    readyToShip: true,
    image:
      "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80",
  },
];

const allProvinces = [
  { name: "مازندران", count: "۲۲" },
  { name: "گیلان", count: "۱۶" },
  { name: "تهران", count: "۱۰" },
  { name: "گلستان", count: "۵" },
  { name: "فارس", count: "۳" },
];

export default function SearchPage() {
  // استیت‌های فیلترها
  const [minPriceInput, setMinPriceInput] = useState("80000");
  const [maxPriceInput, setMaxPriceInput] = useState("180000");
  const [appliedPrice, setAppliedPrice] = useState<{ min: number; max: number } | null>({
    min: 80000,
    max: 180000,
  });

  const [selectedMinOrder, setSelectedMinOrder] = useState<string>("500");
  const [selectedProvinces, setSelectedProvinces] = useState<string[]>([]);
  const [provinceSearch, setProvinceSearch] = useState("");
  const [showAllProvinces, setShowAllProvinces] = useState(false);
  const [onlyReadyToShip, setOnlyReadyToShip] = useState(true);

  // استیت‌های رابط کاربری (UI)
  const [bookmarkedIds, setBookmarkedIds] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState("relevant");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // استیت‌های باز و بسته شدن آکاردئون‌های فیلتر
  const [openSections, setOpenSections] = useState({
    price: true,
    minOrder: true,
    province: true,
  });

  const toggleSection = (sec: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [sec]: !prev[sec] }));
  };

  // تغییر وضعیت نشان (Bookmark)
  const toggleBookmark = (id: number) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // تغییر وضعیت انتخاب استان
  const toggleProvince = (provName: string) => {
    setSelectedProvinces((prev) =>
      prev.includes(provName)
        ? prev.filter((p) => p !== provName)
        : [...prev, provName]
    );
  };

  // اعمال بازه قیمت
  const handleApplyPrice = () => {
    const min = parseInt(minPriceInput.replace(/,/g, ""), 10) || 0;
    const max = parseInt(maxPriceInput.replace(/,/g, ""), 10) || 1000000;
    setAppliedPrice({ min, max });
  };

  // پاک کردن همه فیلترها
  const clearAllFilters = () => {
    setAppliedPrice(null);
    setMinPriceInput("");
    setMaxPriceInput("");
    setSelectedMinOrder("none");
    setSelectedProvinces([]);
    setOnlyReadyToShip(false);
  };

  // فیلتر و مرتب‌سازی محصولات
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        // فیلتر قیمت
        if (appliedPrice) {
          if (p.maxPriceNum < appliedPrice.min || p.minPriceNum > appliedPrice.max) {
            return false;
          }
        }
        // فیلتر حداقل سفارش
        if (selectedMinOrder !== "none") {
          const maxAllowedOrder = parseInt(selectedMinOrder, 10);
          if (p.minOrderNum > maxAllowedOrder) return false;
        }
        // فیلتر استان
        if (selectedProvinces.length > 0) {
          if (!selectedProvinces.includes(p.province)) return false;
        }
        // فیلتر آماده ارسال
        if (onlyReadyToShip && !p.readyToShip) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "cheapest") return a.minPriceNum - b.minPriceNum;
        if (sortBy === "expensive") return b.maxPriceNum - a.maxPriceNum;
        if (sortBy === "rating") return b.ratingNum - a.ratingNum;
        return a.id - b.id; // مرتبط‌ترین (پیش‌فرض)
      });
  }, [appliedPrice, selectedMinOrder, selectedProvinces, onlyReadyToShip, sortBy]);

  // فیلتر لیست استان‌ها در باکس جستجوی سایدبار
  const visibleProvinces = allProvinces
    .filter((p) => p.name.includes(provinceSearch))
    .slice(0, showAllProvinces ? allProvinces.length : 3);

  // تبدیل اعداد انگلیسی به فارسی برای نمایش در تگ‌ها
  const toPersianNum = (num: number | string) => {
    return Number(num).toLocaleString("fa-IR");
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]" dir="rtl">
      <Header />

      <main className="max-w-[1280px] mx-auto px-6 py-6 space-y-6">
        {/* ================= ۱. هدر صفحه جستجو و بردکرامب ================= */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[12px] text-[#687385]">
              <Link href="/" className="hover:text-[#D92D43] transition-colors">
                عمده‌راه
              </Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <Link href="/categories" className="hover:text-[#D92D43] transition-colors">
                کشاورزی و غذایی
              </Link>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="text-[#1D2433] font-medium">برنج</span>
            </div>
            <h1 className="text-[24px] font-bold text-[#1D2433]">
              نتایج جستجو برای «برنج»
            </h1>
          </div>

          <span className="text-[12px] text-[#687385]">
            ۴۸ کالای عمده از ۲۱ تأمین‌کننده
          </span>
        </div>

        {/* ================= ۲. گرید اصلی (نتایج در راست + فیلترها در چپ) ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* -------- ستون راست: لیست کالاها و فیلترهای فعال (۹ ستون از ۱۲) -------- */}
          <div className="lg:col-span-9 space-y-5">
            {/* نوار فیلترهای فعال و مرتب‌سازی */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] text-[#687385] ml-1">
                  فیلترهای فعال:
                </span>

                {appliedPrice && (
                  <span className="px-3 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F5D0D6] text-[#D92D43] text-[11px] font-bold flex items-center gap-1.5">
                    <span>
                      {toPersianNum(appliedPrice.min)} تا {toPersianNum(appliedPrice.max)} تومان
                    </span>
                    <button
                      onClick={() => setAppliedPrice(null)}
                      className="hover:bg-[#FFE4E8] rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {selectedMinOrder !== "none" && (
                  <span className="px-3 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F5D0D6] text-[#D92D43] text-[11px] font-bold flex items-center gap-1.5">
                    <span>
                      حداقل سفارش تا{" "}
                      {selectedMinOrder === "1000"
                        ? "۱ تن"
                        : `${toPersianNum(selectedMinOrder)} کیلوگرم`}
                    </span>
                    <button
                      onClick={() => setSelectedMinOrder("none")}
                      className="hover:bg-[#FFE4E8] rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {onlyReadyToShip && (
                  <span className="px-3 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F5D0D6] text-[#D92D43] text-[11px] font-bold flex items-center gap-1.5">
                    <span>آماده ارسال</span>
                    <button
                      onClick={() => setOnlyReadyToShip(false)}
                      className="hover:bg-[#FFE4E8] rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {selectedProvinces.map((prov) => (
                  <span
                    key={prov}
                    className="px-3 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F5D0D6] text-[#D92D43] text-[11px] font-bold flex items-center gap-1.5"
                  >
                    <span>استان: {prov}</span>
                    <button
                      onClick={() => toggleProvince(prov)}
                      className="hover:bg-[#FFE4E8] rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {(appliedPrice ||
                  selectedMinOrder !== "none" ||
                  onlyReadyToShip ||
                  selectedProvinces.length > 0) && (
                  <button
                    onClick={clearAllFilters}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#DFE3EB] text-[#687385] hover:text-[#D92D43] hover:border-[#D92D43] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    حذف همه
                  </button>
                )}
              </div>

              {/* دراپ‌داون مرتب‌سازی */}
              <div className="relative flex items-center gap-2 text-[12px]">
                <span className="text-[#687385]">مرتب‌سازی:</span>
                <button
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="h-[36px] px-3.5 rounded-[8px] bg-white border border-[#DFE3EB] text-[#1D2433] font-semibold flex items-center gap-2 cursor-pointer hover:border-[#1D2433] transition-colors"
                >
                  <span>
                    {sortBy === "relevant" && "مرتبط‌ترین"}
                    {sortBy === "cheapest" && "ارزان‌ترین"}
                    {sortBy === "expensive" && "گران‌ترین"}
                    {sortBy === "rating" && "بالاترین امتیاز"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#687385]" />
                </button>

                {isSortOpen && (
                  <div className="absolute left-0 top-full mt-1 w-40 bg-white rounded-[8px] border border-[#DFE3EB] shadow-lg py-1 z-20">
                    {[
                      { id: "relevant", label: "مرتبط‌ترین" },
                      { id: "cheapest", label: "ارزان‌ترین" },
                      { id: "expensive", label: "گران‌ترین" },
                      { id: "rating", label: "بالاترین امتیاز" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSortBy(opt.id);
                          setIsSortOpen(false);
                        }}
                        className={`w-full text-right px-3.5 py-2 text-[12px] hover:bg-[#F7F8FA] flex items-center justify-between cursor-pointer ${
                          sortBy === opt.id ? "text-[#D92D43] font-bold" : "text-[#1D2433]"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {sortBy === opt.id && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* گرید کارت‌های محصول (۳ ستونه) */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-12 text-center space-y-3">
                <p className="text-[15px] font-bold text-[#1D2433]">
                  کالایی با این مشخصات پیدا نشد!
                </p>
                <p className="text-[13px] text-[#687385]">
                  لطفاً فیلترها را تغییر دهید یا دکمه «حذف همه» را بزنید.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-2 px-4 py-2 rounded-[8px] bg-[#D92D43] text-white text-[12px] font-bold cursor-pointer"
                >
                  حذف همه فیلترها
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProducts.map((product) => {
                  const isBookmarked = bookmarkedIds.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      className="bg-white rounded-[12px] border border-[#DFE3EB] overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                    >
                      {/* تصویر و نشان‌ها */}
                      <div className="relative h-[170px] bg-gray-100">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-[6px] bg-white/95 backdrop-blur-xs text-[#D92D43] text-[10px] font-bold shadow-xs">
                          {product.badge}
                        </span>
                        <button
                          onClick={() => toggleBookmark(product.id)}
                          className={`absolute top-3 left-3 w-8 h-8 rounded-[8px] bg-white/95 backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
                            isBookmarked
                              ? "text-[#D92D43]"
                              : "text-[#687385] hover:text-[#D92D43]"
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${isBookmarked ? "fill-[#D92D43]" : ""}`}
                          />
                        </button>
                      </div>

                      {/* محتوای کارت */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5 text-right">
                          <Link
                            href="/product"
                            className="text-[15px] font-bold text-[#1D2433] hover:text-[#D92D43] line-clamp-1 transition-colors"
                          >
                            {product.title}
                          </Link>
                          <div className="flex items-center gap-1 text-[11px] text-[#687385]">
                            <span className="truncate">{product.supplier}</span>
                            <span>·</span>
                            <span className="flex items-center gap-0.5 text-[#1D2433] font-semibold shrink-0">
                              <Star className="w-3 h-3 fill-[#687385] text-[#687385]" />
                              {product.rating}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#687385]">
                            حداقل سفارش: {product.minOrder}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#F1F3F7] space-y-3">
                          <div className="flex items-baseline justify-start gap-1">
                            <span className="text-[15px] font-bold text-[#1D2433]">
                              {product.price}
                            </span>
                            <span className="text-[11px] text-[#687385]">
                              {product.unit}
                            </span>
                          </div>

                          <Link
                            href="/chat"
                            className="w-full h-[38px] rounded-[8px] bg-[#FAFBFD] border border-[#E5E7EB] hover:border-[#D92D43] hover:bg-[#FFF5F6] text-[#D92D43] text-[12px] font-bold flex items-center justify-center transition-colors"
                          >
                            استعلام سریع قیمت
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* صفحه‌بندی (Pagination) */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#687385]">
              <span>صفحه {toPersianNum(currentPage)} از ۸</span>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-[8px] font-bold flex items-center justify-center cursor-pointer transition-colors ${
                      currentPage === page
                        ? "bg-[#D92D43] text-white"
                        : "bg-white border border-[#DFE3EB] text-[#1D2433] hover:border-[#D92D43]"
                    }`}
                  >
                    {toPersianNum(page)}
                  </button>
                ))}
                <span className="px-1 text-[#687385]">...</span>
                <button
                  onClick={() => setCurrentPage(8)}
                  className={`w-8 h-8 rounded-[8px] font-bold flex items-center justify-center cursor-pointer transition-colors ${
                    currentPage === 8
                      ? "bg-[#D92D43] text-white"
                      : "bg-white border border-[#DFE3EB] text-[#1D2433] hover:border-[#D92D43]"
                  }`}
                >
                  ۸
                </button>
                <button
                  onClick={() => setCurrentPage((p) => (p < 8 ? p + 1 : 8))}
                  className="h-8 px-3 rounded-[8px] bg-white border border-[#DFE3EB] text-[#D92D43] hover:border-[#D92D43] font-bold flex items-center gap-1 cursor-pointer mr-1 transition-colors"
                >
                  <span>صفحه بعد</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <span>نمایش ۱ تا {toPersianNum(filteredProducts.length)} از ۴۸ کالا</span>
            </div>

            <p className="text-[11px] text-[#98A2B3] text-right pt-1">
              قیمت‌ها بر اساس حجم سفارش تغییر می‌کنند؛ قیمت و موجودی نهایی با
              تأیید تأمین‌کننده معتبر است.
            </p>
          </div>

          {/* -------- ستون چپ: سایدبار فیلترها (۳ ستون از ۱۲) -------- */}
          <aside className="lg:col-span-3 bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-5">
            {/* هدر فیلترها */}
            <div className="flex items-center justify-between pb-4 border-b border-[#F1F3F7]">
              <h3 className="text-[16px] font-bold text-[#1D2433]">فیلترها</h3>
              <button
                onClick={clearAllFilters}
                className="px-3 py-1 rounded-full bg-[#FFF0F2] text-[#D92D43] text-[11px] font-bold hover:bg-[#FFE4E8] transition-colors cursor-pointer"
              >
                پاک کردن
              </button>
            </div>

            {/* ۱. فیلتر قیمت هر کیلوگرم */}
            <div className="space-y-3 pb-5 border-b border-[#F1F3F7]">
              <button
                onClick={() => toggleSection("price")}
                className="w-full flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-bold text-[#1D2433]">
                  قیمت هر کیلوگرم
                </span>
                {openSections.price ? (
                  <ChevronUp className="w-4 h-4 text-[#687385]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#687385]" />
                )}
              </button>

              {openSections.price && (
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] text-[#98A2B3]">
                    بازه قیمت عمده · تومان
                  </p>

                  {/* نوار اسلایدر دوطرفه */}
                  <div className="relative h-1.5 bg-[#F1F3F7] rounded-full my-5 flex items-center">
                    <div className="absolute right-[10%] left-[15%] h-full bg-[#D92D43] rounded-full"></div>
                    <div className="absolute right-[10%] w-4 h-4 bg-white border-[2.5px] border-[#D92D43] rounded-full shadow-xs cursor-pointer"></div>
                    <div className="absolute left-[15%] w-4 h-4 bg-white border-[2.5px] border-[#D92D43] rounded-full shadow-xs cursor-pointer"></div>
                  </div>

                  {/* باکس‌های ورودی قیمت (در راست: از ۸۰,۰۰۰ / در چپ: تا ۱۸۰,۰۰۰) */}
                  <div className="grid grid-cols-2 gap-2 text-[12px]">
                    <div className="h-[36px] px-2.5 rounded-[8px] border border-[#DFE3EB] bg-white flex items-center justify-center gap-1 focus-within:border-[#D92D43]">
                      <span className="text-[#687385] text-[11px]">از</span>
                      <input
                        type="text"
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        className="w-full text-center font-bold text-[#1D2433] focus:outline-none bg-transparent"
                      />
                    </div>
                    <div className="h-[36px] px-2.5 rounded-[8px] border border-[#DFE3EB] bg-white flex items-center justify-center gap-1 focus-within:border-[#D92D43]">
                      <span className="text-[#687385] text-[11px]">تا</span>
                      <input
                        type="text"
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        className="w-full text-center font-bold text-[#1D2433] focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleApplyPrice}
                    className="w-full h-[36px] rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] text-[#D92D43] text-[12px] font-bold hover:bg-[#FFE4E8] transition-colors cursor-pointer mt-1"
                  >
                    اعمال بازه قیمت
                  </button>
                </div>
              )}
            </div>

            {/* ۲. فیلتر حداقل سفارش */}
            <div className="space-y-3 pb-5 border-b border-[#F1F3F7]">
              <button
                onClick={() => toggleSection("minOrder")}
                className="w-full flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-bold text-[#1D2433]">
                  حداقل سفارش
                </span>
                {openSections.minOrder ? (
                  <ChevronUp className="w-4 h-4 text-[#687385]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#687385]" />
                )}
              </button>

              {openSections.minOrder && (
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] text-[#98A2B3]">
                    کالاهایی با حداقل سفارش تا
                  </p>

                  {/* دکمه‌های رادیویی در سمت چپ و متن در سمت راست */}
                  <div className="space-y-2.5 pt-1 text-[12px]">
                    {[
                      { id: "100", label: "۱۰۰ کیلوگرم" },
                      { id: "500", label: "۵۰۰ کیلوگرم" },
                      { id: "1000", label: "۱ تن" },
                      { id: "none", label: "بدون محدودیت" },
                    ].map((item) => {
                      const isSelected = selectedMinOrder === item.id;
                      return (
                        <label
                          key={item.id}
                          onClick={() => setSelectedMinOrder(item.id)}
                          className="flex items-center justify-between cursor-pointer select-none py-0.5"
                        >
                          <span
                            className={
                              isSelected
                                ? "font-bold text-[#1D2433]"
                                : "text-[#687385]"
                            }
                          >
                            {item.label}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors ${
                              isSelected
                                ? "border-[#D92D43] bg-[#D92D43]"
                                : "border-[#DFE3EB] bg-white"
                            }`}
                          >
                            {isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* ۳. فیلتر استان تأمین‌کننده */}
            <div className="space-y-3 pb-5 border-b border-[#F1F3F7]">
              <button
                onClick={() => toggleSection("province")}
                className="w-full flex items-center justify-between cursor-pointer"
              >
                <span className="text-[13px] font-bold text-[#1D2433]">
                  استان تأمین‌کننده
                </span>
                {openSections.province ? (
                  <ChevronUp className="w-4 h-4 text-[#687385]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#687385]" />
                )}
              </button>

              {openSections.province && (
                <div className="space-y-3 pt-1">
                  <div className="relative">
                    <input
                      type="text"
                      value={provinceSearch}
                      onChange={(e) => setProvinceSearch(e.target.value)}
                      placeholder="جستجوی استان"
                      className="w-full h-[36px] pr-8 pl-3 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none focus:border-[#D92D43]"
                    />
                    <Search className="w-3.5 h-3.5 text-[#98A2B3] absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* نام استان در راست، چک‌باکس و تعداد در چپ مطابق فیگما */}
                  <div className="space-y-2.5 pt-1 text-[12px]">
                    {visibleProvinces.map((prov, idx) => {
                      const isChecked = selectedProvinces.includes(prov.name);
                      return (
                        <label
                          key={idx}
                          onClick={() => toggleProvince(prov.name)}
                          className="flex items-center justify-between cursor-pointer text-[#687385] hover:text-[#1D2433] select-none py-0.5"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
                                isChecked
                                  ? "bg-[#D92D43] border-[#D92D43] text-white"
                                  : "border-[#DFE3EB] bg-white"
                              }`}
                            >
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </span>
                            <span
                              className={
                                isChecked ? "font-bold text-[#1D2433]" : ""
                              }
                            >
                              {prov.name}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#98A2B3]">
                            {prov.count}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setShowAllProvinces(!showAllProvinces)}
                    className="text-[11px] font-bold text-[#D92D43] hover:underline cursor-pointer pt-1 block"
                  >
                    {showAllProvinces ? "مشاهده کمتر" : "مشاهده همه استان‌ها"}
                  </button>
                </div>
              )}
            </div>

            {/* ۴. سوئیچ فقط آماده ارسال */}
            <div className="flex items-center justify-between pt-1">
              <div className="space-y-1">
                <span className="text-[13px] font-bold text-[#1D2433] block">
                  فقط آماده ارسال
                </span>
                <span className="text-[10px] text-[#98A2B3] block">
                  موجودی تأییدشده در انبار تأمین‌کننده
                </span>
              </div>

              <button
                type="button"
                onClick={() => setOnlyReadyToShip(!onlyReadyToShip)}
                className={`w-10 h-5.5 rounded-full transition-colors p-0.5 cursor-pointer flex items-center shrink-0 ${
                  onlyReadyToShip
                    ? "bg-[#D92D43] justify-start"
                    : "bg-[#DFE3EB] justify-end"
                }`}
              >
                <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs"></span>
              </button>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}