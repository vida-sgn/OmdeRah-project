"use client";

import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  X,
  CheckCircle2,
  ArrowLeft,
  Bookmark,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  MessageSquare,
  BarChart3,
  Headphones,
  Wheat,
  Laptop,
  Package,
  Factory,
  Building2,
  Box,
  Shirt,
  LayoutGrid,
  Sprout,
  Layers,
  PackageOpen,
} from "lucide-react";

export default function HomePage() {
  // استیت برای دسته‌بندی فعال (پیش‌فرض ۰ یعنی کشاورزی و غذایی مطابق فیگما)
  const [activeCategoryIdx, setActiveCategoryIdx] = useState<number>(0);

  // استیت برای تگ جستجوی فعال و متن داخل باکس سرچ
  const [activeTag, setActiveTag] = useState<string>("برنج ایرانی");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // استیت برای بوکمارک کردن کارت‌های محصول
  const [savedProductIds, setSavedProductIds] = useState<number[]>([]);

  const toggleSaveProduct = (id: number) => {
    setSavedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const categories = [
    { title: "کشاورزی و غذایی", count: "۲۳,۰۰۰ کالا", icon: Wheat },
    { title: "کالای الکترونیک", count: "۱۸,۵۰۰ کالا", icon: Laptop },
    { title: "مواد اولیه", count: "۱۲,۴۰۰ کالا", icon: Package },
    { title: "ماشین‌آلات صنعتی", count: "۵,۱۰۰ کالا", icon: Factory },
    { title: "ساختمان و مصالح", count: "۷,۸۰۰ کالا", icon: Building2 },
    { title: "بسته‌بندی", count: "۴,۶۰۰ کالا", icon: Box },
    { title: "پوشاک و نساجی", count: "۹,۲۰۰ کالا", icon: Shirt },
    { title: "سایر دسته‌ها", count: "۴,۳۰۰ کالا", icon: LayoutGrid },
  ];

  const popularTags = [
    "برنج ایرانی",
    "پسته صادراتی",
    "لپ‌تاپ عمده",
    "گرانول پلی‌اتیلن",
  ];

  const products = [
    {
      id: 1,
      title: "برنج طارم هاشمی درجه یک",
      supplier: "شالیکوبی خوشه طلایی · مازندران",
      minOrder: "۵۰۰ کیلوگرم",
      price: "۱۲۸,۰۰۰",
      unit: "تومان / کیلوگرم",
      badge: "پرفروش",
      badgeColor: "bg-[#FFF4ED] text-[#D9822B] border-[#F9DBAF]",
      image:
        "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 2,
      title: "پسته اکبری صادراتی",
      supplier: "خشکبار سبز کرمان · کرمان",
      minOrder: "۱۰۰ کیلوگرم",
      price: "۸۴۰,۰۰۰",
      unit: "تومان / کیلوگرم",
      badge: "کیفیت صادراتی",
      badgeColor: "bg-[#FFF4ED] text-[#D9822B] border-[#F9DBAF]",
      image:
        "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 3,
      title: "لپ‌تاپ لنوو ThinkBook 15",
      supplier: "تجارت دیجیتال آریا · تهران",
      minOrder: "۱۰ دستگاه",
      price: "۳۲,۵۰۰,۰۰۰",
      unit: "تومان / دستگاه",
      badge: "قیمت همکاری",
      badgeColor: "bg-[#EFF4FF] text-[#2E6BE6] border-[#B2CCFF]",
      image:
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 4,
      title: "گرانول پلی‌اتیلن بادی HDPE",
      supplier: "پترو پلیمر پارس · تهران",
      minOrder: "۱ تن",
      price: "۶۸,۰۰۰",
      unit: "تومان / کیلوگرم",
      badge: "آماده ارسال",
      badgeColor: "bg-[#ECFDF3] text-[#169B62] border-[#ABEFC6]",
      image:
        "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const suppliers = [
    {
      id: 1,
      name: "خشکبار سبز کرمان",
      desc: "پسته، مغزها و خشکبار صادراتی · کرمان",
      responseTime: "پاسخ‌گویی معمولاً در کمتر از ۲ ساعت",
      experience: "۹ سال سابقه فعالیت",
      productsCount: "۶۴ کالا",
      rating: "۴.۸",
      image:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 2,
      name: "تجارت دیجیتال آریا",
      desc: "تأمین عمده لپ‌تاپ و تجهیزات دیجیتال · تهران",
      responseTime: "پاسخ‌گویی معمولاً در کمتر از ۳ ساعت",
      experience: "۵ سال سابقه فعالیت",
      productsCount: "۱۲۰ کالا",
      rating: "۴.۹",
      image:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: 3,
      name: "پترو پلیمر پارس",
      desc: "مواد اولیه و گرانول‌های پلیمری · تهران",
      responseTime: "پاسخ‌گویی معمولاً در کمتر از ۴ ساعت",
      experience: "۷ سال سابقه فعالیت",
      productsCount: "۸۶ کالا",
      rating: "۴.۸",
      image:
        "https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=600&q=80",
    },
  ];

  const buyRequests = [
    {
      id: 1,
      title: "خرید عمده برنج طارم ایرانی",
      category: "کشاورزی و غذایی · خریدار تأییدشده",
      amount: "۵ تن",
      city: "مشهد",
      time: "۳۰ دقیقه پیش",
      offers: "۱۲ پیشنهاد",
      status: "خرید فوری",
      isUrgent: true,
      icon: Wheat,
    },
    {
      id: 2,
      title: "خرید ورق فولادی گالوانیزه",
      category: "مواد اولیه · خریدار تأییدشده",
      amount: "۲۰ تن",
      city: "تهران",
      time: "۱ ساعت پیش",
      offers: "۸ پیشنهاد",
      status: "در حال دریافت پیشنهاد",
      isUrgent: false,
      icon: Layers,
    },
    {
      id: 3,
      title: "خرید کارتن پنج‌لایه صادراتی",
      category: "بسته‌بندی · خریدار تأییدشده",
      amount: "۱۰,۰۰۰ عدد",
      city: "اصفهان",
      time: "۳ ساعت پیش",
      offers: "۶ پیشنهاد",
      status: "در حال دریافت پیشنهاد",
      isUrgent: false,
      icon: PackageOpen,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <Header />

      <main className="w-full">
        {/* ================= ۱. بخش HERO (جستجوی اصلی) ================= */}
        <section className="bg-gradient-to-b from-[#FFF5F6] via-white to-white border-b border-[#DFE3EB] py-14 px-6">
          <div className="max-w-[820px] mx-auto text-center space-y-5">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#D92D43]">
              <span className="w-6 h-[1px] bg-[#F5B7B1]"></span>
              <span>ارتباط مستقیم، فرصت‌های بزرگ‌تر</span>
              <span className="w-6 h-[1px] bg-[#F5B7B1]"></span>
            </div>

            <h1 className="text-[32px] md:text-[36px] font-bold text-[#1D2433] leading-tight">
              خرید عمده، <span className="text-[#D92D43]">یک جستجو</span> تا
              تأمین‌کننده
            </h1>

            <p className="text-[14px] text-[#687385]">
              کالای مورد نیاز کسب‌وکارتان را پیدا کنید؛ قیمت بگیرید و بی‌واسطه
              معامله کنید.
            </p>

            {/* باکس جستجوی بزرگ */}
            <div className="bg-white p-2 rounded-[12px] border border-[#DFE3EB] shadow-sm flex flex-col sm:flex-row items-center gap-2 max-w-[720px] mx-auto mt-6 focus-within:border-[#D92D43] transition-colors">
              <div className="flex-1 flex items-center px-3 w-full">
                <Search className="w-5 h-5 text-[#687385] ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="نام کالا، دسته‌بندی یا تأمین‌کننده را جستجو کنید..."
                  className="w-full text-[13px] text-[#1D2433] placeholder-[#687385] focus:outline-none py-2"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-[#687385] hover:text-[#1D2433] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="h-6 w-[1px] bg-[#DFE3EB] hidden sm:block"></div>

              <button className="flex items-center justify-between gap-3 px-3.5 py-2 text-[13px] text-[#1D2433] bg-[#F7F8FA] rounded-[8px] border border-[#DFE3EB] shrink-0 cursor-pointer hover:border-[#98A2B3] transition-colors">
                <span>همه دسته‌ها</span>
                <ChevronDown className="w-4 h-4 text-[#687385]" />
              </button>

              <Link
                href="/search"
                className="w-full sm:w-auto h-[42px] px-6 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>جستجو</span>
              </Link>
            </div>

            {/* تگ‌های جستجوی پرطرفدار (تعاملی) */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[12px]">
              <span className="text-[#687385]">جستجوهای پرطرفدار:</span>
              {popularTags.map((tag) => {
                const isSelected = activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => {
                      if (isSelected) {
                        setActiveTag("");
                        setSearchQuery("");
                      } else {
                        setActiveTag(tag);
                        setSearchQuery(tag);
                      }
                    }}
                    className={`px-3 py-1 rounded-full border text-[12px] flex items-center gap-1.5 cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] font-medium"
                        : "bg-white border-[#DFE3EB] text-[#687385] hover:border-[#1D2433]"
                    }`}
                  >
                    <span>{tag}</span>
                    {isSelected && <X className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>

            {/* آمارهای زیر باکس جستجو */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-[12px] text-[#687385]">
              <div className="flex items-center gap-1.5">
                <Box className="w-4 h-4 text-[#169B62]" />
                <span>بیش از ۱۲۰,۰۰۰ کالای عمده</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#169B62]" />
                <span>بیش از ۸,۵۰۰ تأمین‌کننده</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#D92D43]" />
                <span>پوشش سراسر ایران</span>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-[1280px] mx-auto px-6 space-y-14 py-12">
          {/* ================= ۲. بازار کسب‌وکار شما (دسته‌بندی‌ها) ================= */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-[20px] font-bold text-[#1D2433]">
                  بازار کسب‌وکار شما
                </h2>
                <p className="text-[13px] text-[#687385] mt-1">
                  از محصولات کشاورزی تا مواد اولیه؛ همه در یک بازار
                </p>
              </div>
              <Link
                href="/search"
                className="text-[13px] font-semibold text-[#D92D43] flex items-center gap-1 hover:underline"
              >
                <span>همه دسته‌بندی‌ها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {categories.map((cat, idx) => {
                const Icon = cat.icon;
                const isActive = activeCategoryIdx === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setActiveCategoryIdx(idx)}
                    className={`rounded-[12px] p-4 flex flex-col items-center justify-center text-center gap-2 border cursor-pointer transition-all ${
                      isActive
                        ? "bg-[#FFF5F6] border-[#D92D43] shadow-2xs"
                        : "bg-white border-[#DFE3EB] hover:border-[#D92D43]"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-[8px] flex items-center justify-center transition-colors ${
                        isActive ? "bg-[#FFE4E8]" : "bg-[#F7F8FA]"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          isActive ? "text-[#D92D43]" : "text-[#687385]"
                        }`}
                      />
                    </div>
                    <span className="text-[12px] font-bold text-[#1D2433] mt-1">
                      {cat.title}
                    </span>
                    <span className="text-[11px] text-[#687385]">
                      {cat.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================= ۳. پیشنهادهای منتخب عمده ================= */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-[20px] font-bold text-[#1D2433]">
                  پیشنهادهای منتخب عمده
                </h2>
                <p className="text-[13px] text-[#687385] mt-1">
                  قیمت‌های رقابتی، فروشندگان معتبر و موجودی آماده تأمین
                </p>
              </div>
              <Link
                href="/search"
                className="text-[13px] font-semibold text-[#D92D43] flex items-center gap-1 hover:underline"
              >
                <span>مشاهده همه کالاها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {products.map((product) => {
                const isSaved = savedProductIds.includes(product.id);
                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-[12px] border border-[#DFE3EB] overflow-hidden flex flex-col hover:shadow-md transition-shadow group"
                  >
                    <div className="relative h-[180px] bg-gray-100 overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-[6px] text-[11px] font-semibold border ${product.badgeColor}`}
                      >
                        {product.badge}
                      </span>
                      <button
                        onClick={() => toggleSaveProduct(product.id)}
                        className={`absolute top-3 left-3 w-8 h-8 rounded-[8px] bg-white/90 backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer ${
                          isSaved
                            ? "text-[#D92D43]"
                            : "text-[#687385] hover:text-[#D92D43]"
                        }`}
                        title="ذخیره کالا"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isSaved ? "fill-[#D92D43]" : ""}`}
                        />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <Link
                          href="/product"
                          className="text-[15px] font-bold text-[#1D2433] hover:text-[#D92D43] line-clamp-1 transition-colors"
                        >
                          {product.title}
                        </Link>
                        <p className="text-[12px] text-[#687385]">
                          {product.supplier}
                        </p>
                        <p className="text-[12px] text-[#687385]">
                          حداقل سفارش:{" "}
                          <span className="font-medium text-[#1D2433]">
                            {product.minOrder}
                          </span>
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F1F3F7] space-y-3">
                        <div className="flex items-baseline justify-start gap-1">
                          <span className="text-[11px] text-[#687385]">از</span>
                          <span className="text-[18px] font-bold text-[#1D2433]">
                            {product.price}
                          </span>
                          <span className="text-[11px] text-[#687385]">
                            {product.unit}
                          </span>
                        </div>

                        <Link
                          href="/product"
                          className="w-full h-[38px] rounded-[8px] border border-[#DFE3EB] hover:border-[#D92D43] hover:bg-[#FFF5F6] text-[#D92D43] text-[13px] font-semibold flex items-center justify-center transition-all"
                        >
                          استعلام قیمت و موجودی
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================= ۴. با خیال راحت، از معتبرها خرید کنید ================= */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-[20px] font-bold text-[#1D2433]">
                  با خیال راحت، از معتبرها خرید کنید
                </h2>
                <p className="text-[13px] text-[#687385] mt-1">
                  تأمین‌کنندگانی با هویت تأییدشده و سابقه روشن در تجارت عمده
                </p>
              </div>
              <Link
                href="/suppliers"
                className="text-[13px] font-semibold text-[#D92D43] flex items-center gap-1 hover:underline"
              >
                <span>همه تأمین‌کنندگان</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5" dir="rtl">
              {suppliers.map((sup) => (
                <div
                  key={sup.id}
                  className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col"
                >
                  {/* Image Banner */}
                  <div className="h-[120px] bg-gray-100">
                    <img
                      src={sup.image}
                      alt={sup.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      {/* Header & Icon */}
                      <div className="flex items-start gap-3">
                        {/* آیکون در RTL وقتی اول نوشته شود، سمت راست قرار می‌گیرد */}
                        <div className="w-11 h-11 rounded-xl bg-[#F7F8FA] flex items-center justify-center text-[#687385] shrink-0">
                          <Sprout className="w-5 h-5" />
                        </div>

                        <div className="space-y-2 text-right">
                          <h3 className="text-[16px] font-bold text-[#1D2433]">
                            {sup.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 bg-[#F0FDF4] text-[#169B62] px-2 py-1 rounded-md text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            هویت تأییدشده
                          </span>
                        </div>
                      </div>

                      {/* Descriptions */}
                      <div className="space-y-1.5 pt-1 text-right">
                        <p className="text-[13px] text-[#687385] leading-relaxed">
                          {sup.desc}
                        </p>
                        <p className="text-[13px] text-[#687385]">
                          {sup.responseTime}
                        </p>
                      </div>
                    </div>

                    {/* Footer Stats & Button */}
                    <div className="space-y-4 pt-4 border-t border-[#F1F3F7]">
                      <div className="flex items-center justify-between text-[12px] text-[#687385]">
                        <span>{sup.experience}</span>
                        <span>{sup.productsCount}</span>
                        <span className="flex items-center flex-row-reverse gap-1 font-semibold text-[#1D2433]">
                          {sup.rating}
                          <Star className="w-3.5 h-3.5 fill-[#1D2433] text-[#1D2433]" />
                        </span>
                      </div>

                      <button className="w-full h-[40px] rounded-[10px] bg-[#F9FAFB] text-[#D92D43] text-[13px] font-bold transition-colors hover:bg-gray-100 cursor-pointer">
                        مشاهده فروشگاه
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ================= ۵. تقاضای واقعی، فرصت‌های تازه ================= */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-[20px] font-bold text-[#1D2433]">
                  تقاضای واقعی، فرصت‌های تازه
                </h2>
                <p className="text-[13px] text-[#687385] mt-1">
                  درخواست‌های خرید فعال را ببینید و به مشتری بعدی‌تان پیشنهاد
                  بدهید
                </p>
              </div>
              <Link
                href="/requests"
                className="text-[13px] font-semibold text-[#D92D43] flex items-center gap-1 hover:underline"
              >
                <span>همه درخواست‌ها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5" dir="rtl">
              {buyRequests.map((req) => {
                const ReqIcon = req.icon;
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-[#DFE3EB] p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-4">
                      {/* Header: Icon & Badge */}
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center shrink-0">
                          <ReqIcon className="w-5 h-5" />
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                            req.isUrgent
                              ? "bg-[#FFF4ED] text-[#B45309]"
                              : "bg-[#F0FDF4] text-[#169B62]"
                          }`}
                        >
                          {req.isUrgent ? (
                            <Clock className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {req.status}
                        </span>
                      </div>

                      {/* Title & Category */}
                      <div className="space-y-1.5 pt-1">
                        <h3 className="text-[15px] font-bold text-[#1D2433]">
                          {req.title}
                        </h3>
                        <p className="text-[12px] text-[#687385]">
                          {req.category}
                        </p>
                      </div>

                      {/* Amount & Location */}
                      <div className="flex items-center justify-between text-[13px] pt-2">
                        <span className="font-bold text-[#1D2433]">
                          مقدار: {req.amount}
                        </span>
                        <span className="text-[12px] text-[#687385] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {req.city}
                        </span>
                      </div>
                    </div>

                    {/* Footer: Time, Offers, Button */}
                    <div className="space-y-3.5 pt-4 mt-4 border-t border-[#F1F3F7]">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[#687385]">{req.time}</span>
                        <span className="text-[#169B62] font-medium">
                          {req.offers}
                        </span>
                      </div>

                      <Link
                        href="/chat"
                        className="w-full h-[38px] rounded-[8px] bg-[#F9FAFB] border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>ارسال پیشنهاد قیمت</span>
                        <ArrowLeft className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ================= ۶. ویژگی‌های ارزشی ================= */}
          <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#D92D43]" />
              </div>
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                تأمین‌کنندگان تأییدشده
              </h4>
              <p className="text-[12px] text-[#687385]">
                هویت و اطلاعات کسب‌وکار فروشندگان بررسی می‌شود.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-[#D92D43]" />
              </div>
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                ارتباط مستقیم و بی‌واسطه
              </h4>
              <p className="text-[12px] text-[#687385]">
                با خود تولیدکننده یا عمده‌فروش مذاکره کنید؛ بدون هزینه واسطه.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-[#D92D43]" />
              </div>
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                مقایسه شفاف پیشنهادها
              </h4>
              <p className="text-[12px] text-[#687385]">
                قیمت، کیفیت و شرایط تأمین را کنار هم بررسی کنید.
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-[8px] bg-[#FFF0F2] flex items-center justify-center">
                <Headphones className="w-4 h-4 text-[#D92D43]" />
              </div>
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                پشتیبانی در مسیر خرید
              </h4>
              <p className="text-[12px] text-[#687385]">
                از اولین استعلام تا انتخاب تأمین‌کننده، همراه شما هستیم.
              </p>
            </div>
          </section>

          {/* ================= ۷. بنر CTA پایین صفحه ================= */}
          <section className="relative rounded-[16px] overflow-hidden bg-[#1D2433] text-white min-h-[210px] grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 p-8 md:p-10 flex flex-col justify-center space-y-3 z-10 bg-[#1D2433]">
              <span className="text-[12px] text-gray-300">
                برای خرید بعدی کسب‌وکارتان
              </span>
              <h3 className="text-[22px] md:text-[25px] font-bold">
                شما درخواست کنید؛ بازار پیشنهاد می‌دهد.
              </h3>
              <p className="text-[13px] text-gray-300 leading-6 max-w-lg">
                نیازتان را یک‌بار ثبت کنید و از چند تأمین‌کننده معتبر قیمت
                بگیرید. رایگان، سریع و بدون واسطه.
              </p>
              <div className="pt-2 flex items-center gap-4">
                <Link
                  href="/buyer/dashboard"
                  className="h-[40px] px-5 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-semibold flex items-center justify-center transition-colors"
                >
                  ثبت رایگان درخواست خرید
                </Link>
                <span className="text-[12px] text-gray-300">
                  ثبت در کمتر از ۲ دقیقه
                </span>
              </div>
            </div>

            <div className="md:col-span-5 relative min-h-[180px]">
              <img
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80"
                alt="انبار عمده‌راه"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1D2433] via-[#1D2433]/30 to-transparent"></div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
