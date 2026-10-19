// app/supplier-register/address/page.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Info,
  MapPin,
  Search,
  Check,
} from "lucide-react";
import type { MapPosition } from "../../../components/MapPicker";

// لیفلت با SSR سازگار نیست — فقط کلاینت
const MapPicker = dynamic(() => import("../../../components/MapPicker"), {
  ssr: false,
  loading: () => (
    <div className="h-[260px] rounded-[12px] border border-[#DFE3EB] bg-[#F7F8FA] flex items-center justify-center">
      <span className="text-[12px] text-[#687385]">
        در حال بارگذاری نقشه...
      </span>
    </div>
  ),
});

/* ==================== Helpers ==================== */

const toPersianDigits = (str: string | number): string =>
  String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const toEnglishDigits = (str: string): string =>
  str
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const onlyDigits = (str: string): string =>
  toEnglishDigits(str).replace(/\D/g, "");

/* ==================== Static Data ==================== */

const CURRENT_STEP = 3;

const STEPS = [
  { id: 1, label: "اطلاعات کسب‌وکار", subLabel: "تکمیل‌شده" },
  { id: 2, label: "مجوزها و احراز هویت", subLabel: "تکمیل‌شده" },
  { id: 3, label: "موقعیت انبار", subLabel: "مرحله جاری" },
  { id: 4, label: "بازبینی و ارسال", subLabel: "در ادامه" },
];

const PROVINCE_OPTIONS = [
  "تهران",
  "البرز",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "آذربایجان غربی",
  "مازندران",
  "گیلان",
  "خوزستان",
  "کرمان",
  "یزد",
  "قم",
  "سمنان",
  "اردبیل",
  "بوشهر",
  "همدان",
  "کردستان",
  "کرمانشاه",
  "لرستان",
  "زنجان",
  "قزوین",
  "گلستان",
  "سیستان و بلوچستان",
  "چهارمحال و بختیاری",
  "کهگیلویه و بویراحمد",
  "ایلام",
  "خراسان جنوبی",
  "خراسان شمالی",
  "هرمزگان",
  "مرکزی",
].map((p) => ({ value: p, label: p }));

const CITY_OPTIONS: Record<string, { value: string; label: string }[]> = {
  تهران: ["ری", "تهران", "اسلام‌شهر", "شهریار", "ورامین", "پاکدشت", "قدس"].map(
    (c) => ({ value: c, label: c })
  ),
  البرز: ["کرج", "فردیس", "ساوجبلاغ", "نظرآباد"].map((c) => ({
    value: c,
    label: c,
  })),
  اصفهان: ["اصفهان", "کاشان", "خمینی‌شهر", "نجف‌آباد"].map((c) => ({
    value: c,
    label: c,
  })),
  مازندران: ["بابل", "ساری", "آمل", "قائم‌شهر", "تنکابن"].map((c) => ({
    value: c,
    label: c,
  })),
  گیلان: ["رشت", "لاهیجان", "بندر انزلی", "لنگرود"].map((c) => ({
    value: c,
    label: c,
  })),
};

const DEFAULT_CITIES = ["ری", "مرکز شهرستان", "منطقه صنعتی", "حومه"].map(
  (c) => ({
    value: c,
    label: c,
  })
);

/* ==================== Styles ==================== */

const inputCls = (error?: string) =>
  `w-full h-[42px] px-3.5 rounded-[8px] border bg-white text-[13px] text-[#1D2433] font-medium placeholder-[#98A2B3] focus:outline-none transition-colors ${
    error
      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
      : "border-[#DFE3EB] focus:border-[#D92D43]"
  }`;

/* ==================== Reusable Select ==================== */

function FieldSelect({
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-[42px] pr-3.5 pl-9 rounded-[8px] border bg-white text-[13px] focus:outline-none transition-colors cursor-pointer appearance-none ${
          value ? "text-[#1D2433] font-medium" : "text-[#98A2B3]"
        } ${
          error
            ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
            : "border-[#DFE3EB] focus:border-[#D92D43]"
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="text-[#1D2433]">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 text-[#687385] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}

/* ==================== Page ==================== */

export default function AddressPage() {
  // همه فیلدها در ابتدا خالی هستند تا مشتری خودش پر کند (مشابه مرحله دوم)
  const [position, setPosition] = useState<MapPosition | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestedAddress, setSuggestedAddress] = useState("");

  const [form, setForm] = useState({
    province: "",
    city: "",
    address: "",
    warehouseName: "",
    postalCode: "",
  });

  const [errors, setErrors] = useState<{
    map?: string;
    province?: string;
    city?: string;
    address?: string;
    warehouseName?: string;
    postalCode?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  /* ---------- محاسبه زنده درصد نوار پیشرفت ---------- */
  const progress = useMemo(() => {
    let completed = 0;
    if (position) completed += 1;
    if (form.province) completed += 1;
    if (form.city.trim().length >= 2) completed += 1;
    if (form.address.trim().length >= 10) completed += 1;
    if (form.warehouseName.trim().length >= 2) completed += 1;
    if (form.postalCode.length === 10) completed += 1;
    return Math.round((completed / 6) * 100);
  }, [position, form]);

  /* ---------- چک‌لیست ستون چپ (به صورت زنده تیک می‌خورد) ---------- */
  const checklistItems = useMemo(
    () => [
      {
        text: "پین را روی ورودی بارگیری قرار دهید.",
        done: !!position,
      },
      {
        text: "نشانی با موقعیت روی نقشه یکسان باشد.",
        done:
          !!form.province &&
          form.city.trim().length >= 2 &&
          form.address.trim().length >= 10,
      },
      {
        text: "این انبار مبدأ پیش‌فرض ارسال است.",
        done: form.warehouseName.trim().length >= 2,
      },
      {
        text: "هزینه حمل با مقصد و حجم سفارش محاسبه می‌شود.",
        done: form.postalCode.length === 10,
      },
    ],
    [position, form]
  );

  /* ---------- هندلرها ---------- */

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "province" ? { city: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setSubmitSuccess(false);
  };

  const handlePostalCodeChange = (raw: string) => {
    const digits = onlyDigits(raw).slice(0, 10);
    setField("postalCode", digits);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const e: typeof errors = {};
    if (!position) e.map = "تعیین موقعیت انبار روی نقشه الزامی است.";
    if (!form.province) e.province = "استان را انتخاب کنید.";
    if (form.city.trim().length < 2) e.city = "شهر / شهرستان را انتخاب کنید.";
    if (form.address.trim().length < 10)
      e.address = "نشانی کامل انبار را وارد کنید. (حداقل ۱۰ کاراکتر)";
    if (form.warehouseName.trim().length < 2)
      e.warehouseName = "نام انبار را وارد کنید.";
    if (
      !/^\d{10}\$/.test(form.postalCode) ||
      /^(\d)\1{9}\$/.test(form.postalCode)
    )
      e.postalCode = "کد پستی ۱۰ رقمی معتبر وارد کنید.";

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
    }, 800);
  };

  const cityList = form.province
    ? CITY_OPTIONS[form.province] || DEFAULT_CITIES
    : [];

  return (
    <div
      className="min-h-screen w-full bg-[#F7F8FA] flex flex-col justify-between"
      dir="rtl"
    >
      {/* هدر */}
      <header className="w-full bg-white border-b border-[#DFE3EB]">
        <div className="max-w-[1140px] mx-auto px-6 h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white shadow-2xs">
                <svg
                  width="18"
                  height="18"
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
              <span className="text-[18px] font-bold text-[#1D2433]">
                عمده‌راه
              </span>
            </Link>
            <span className="h-4 w-[1px] bg-[#DFE3EB]" />
            <span className="text-[12px] text-[#687385] font-medium">
              ثبت‌نام تأمین‌کننده
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block text-[11px] text-[#687385]">
              پشتیبانی: ۰۲۱-۹۱۰۸۲۰۰۰
            </span>
            <Link
              href="/"
              className="h-[34px] px-3.5 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[12px] font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>بازگشت به بازار</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* محتوا */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-6 py-7 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1 text-right">
            <h1 className="text-[22px] font-bold text-[#1D2433]">
              ثبت‌نام و احراز هویت تأمین‌کننده
            </h1>
            <p className="text-[12px] text-[#687385]">
              اطلاعات کسب‌وکار، مدارک و انبار خود را در چهار مرحله تکمیل کنید.
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-white border border-[#DFE3EB] text-[11px] text-[#687385] font-medium shrink-0">
            نمونه نمایشی
          </span>
        </div>

        {/* استپر */}
        <div className="bg-white rounded-[12px] border border-[#DFE3EB] px-6 py-4 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[640px]">
            {STEPS.map((step, index) => {
              const isActive = step.id === CURRENT_STEP;
              const isDone = step.id < CURRENT_STEP;
              return (
                <div
                  key={step.id}
                  className={`flex items-center ${
                    index < STEPS.length - 1 ? "flex-1" : "shrink-0"
                  }`}
                >
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${
                        isActive
                          ? "bg-[#D92D43] text-white"
                          : isDone
                          ? "bg-[#344054] text-white"
                          : "bg-[#F7F8FA] border border-[#DFE3EB] text-[#687385]"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        toPersianDigits(step.id)
                      )}
                    </span>

                    <div className="text-right leading-tight space-y-0.5">
                      <div
                        className={`text-[12px] font-bold whitespace-nowrap ${
                          isActive
                            ? "text-[#D92D43]"
                            : isDone
                            ? "text-[#1D2433]"
                            : "text-[#687385]"
                        }`}
                      >
                        {step.label}
                      </div>
                      <div className="text-[10px] text-[#98A2B3]">
                        {step.subLabel}
                      </div>
                    </div>
                  </div>

                  {index < STEPS.length - 1 && (
                    <span
                      className={`flex-1 h-[1px] mx-5 ${
                        isDone ? "bg-[#344054]" : "bg-[#DFE3EB]"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <form
          id="supplier-step3-form"
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* فرم (۸ ستون) */}
          <div className="lg:col-span-8 space-y-5">
            <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-5">
              <div className="space-y-1 text-right">
                <h2 className="text-[15px] font-bold text-[#1D2433]">
                  موقعیت انبار اصلی
                </h2>
                <p className="text-[11px] text-[#687385]">
                  نشانی را جستجو کنید و پین را روی محل دقیق انبار قرار دهید.
                </p>
              </div>

              {/* نوار پیشرفت زنده */}
              <div className="bg-[#FAFBFD] border border-[#F1F3F7] rounded-[10px] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#687385] font-medium">
                    پیشرفت تکمیل موقعیت و نشانی انبار
                  </span>
                  <span className="font-bold text-[#D92D43]">
                    {toPersianDigits(progress)}٪
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#DFE3EB] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#D92D43] rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* نوار جستجوی بالای نقشه */}
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="مثلاً تهران، شهرک صنعتی شمس‌آباد"
                  className={inputCls() + " pr-9"}
                />
                <Search className="w-4 h-4 text-[#687385] absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              {/* نقشه */}
              <div className="space-y-1.5 text-right">
                <MapPicker
                  position={position}
                  onPositionChange={(pos) => {
                    setPosition(pos);
                    setErrors((prev) => ({ ...prev, map: undefined }));
                    setSubmitSuccess(false);
                  }}
                  onAddressFound={(addr) => {
                    setSuggestedAddress(addr);
                    if (!searchQuery && addr) setSearchQuery(addr);
                  }}
                />
                {errors.map && (
                  <p className="text-[11px] text-[#D92D43] font-medium">
                    {errors.map}
                  </p>
                )}
              </div>

              {/* استان + شهر / شهرستان */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start pt-1">
                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    استان <span className="text-[#D92D43]">*</span>
                  </label>
                  <FieldSelect
                    value={form.province}
                    onChange={(v) => setField("province", v)}
                    options={PROVINCE_OPTIONS}
                    placeholder="انتخاب کنید"
                    error={!!errors.province}
                  />
                  {errors.province && (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.province}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    شهر / شهرستان <span className="text-[#D92D43]">*</span>
                  </label>
                  {cityList.length > 0 ? (
                    <FieldSelect
                      value={form.city}
                      onChange={(v) => setField("city", v)}
                      options={cityList}
                      placeholder="انتخاب کنید"
                      error={!!errors.city}
                    />
                  ) : (
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setField("city", e.target.value)}
                      placeholder="مثلاً ری"
                      className={inputCls(errors.city)}
                    />
                  )}
                  {errors.city && (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.city}
                    </p>
                  )}
                </div>
              </div>

              {/* نشانی کامل انبار */}
              <div className="space-y-1.5 text-right">
                <div className="flex items-center justify-between">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    نشانی کامل انبار <span className="text-[#D92D43]">*</span>
                  </label>
                  {suggestedAddress && (
                    <button
                      type="button"
                      onClick={() => setField("address", suggestedAddress)}
                      className="text-[11px] text-[#D92D43] font-semibold hover:underline cursor-pointer"
                    >
                      درج آدرس تشخیص‌داده‌شده از نقشه
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setField("address", e.target.value)}
                  placeholder="مثلاً شهرک صنعتی شمس‌آباد، بلوار صنعت، خیابان بهارستان، پلاک ۱۲"
                  className={inputCls(errors.address)}
                />
                {errors.address && (
                  <p className="text-[11px] text-[#D92D43] font-medium">
                    {errors.address}
                  </p>
                )}
              </div>

              {/* نام انبار + کد پستی انبار */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    نام انبار <span className="text-[#D92D43]">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.warehouseName}
                    onChange={(e) => setField("warehouseName", e.target.value)}
                    placeholder="مثلاً انبار اصلی دانه‌گستر نمونه"
                    className={inputCls(errors.warehouseName)}
                  />
                  {errors.warehouseName && (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.warehouseName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    کد پستی انبار <span className="text-[#D92D43]">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(form.postalCode)}
                    onChange={(e) => handlePostalCodeChange(e.target.value)}
                    placeholder="کد پستی ۱۰ رقمی"
                    className={inputCls(errors.postalCode)}
                  />
                  {errors.postalCode ? (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.postalCode}
                    </p>
                  ) : (
                    <p className="text-[10px] text-[#98A2B3]">
                      ۱۰ رقم بدون خط تیره
                    </p>
                  )}
                </div>
              </div>

              {/* نوار مختصات جغرافیایی */}
              <div className="h-[40px] px-3.5 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] flex items-center justify-start gap-6 text-[11px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D92D43] shrink-0" />
                  <span>
                    عرض جغرافیایی:{" "}
                    <strong className="font-bold text-[#1D2433]">
                      {position
                        ? toPersianDigits(position.lat.toFixed(4))
                        : "—"}
                    </strong>
                  </span>
                </div>

                <span>
                  طول جغرافیایی:{" "}
                  <strong className="font-bold text-[#1D2433]">
                    {position ? toPersianDigits(position.lng.toFixed(4)) : "—"}
                  </strong>
                </span>
              </div>

              <p className="text-[10px] text-[#98A2B3] text-right">
                مختصات نمایشی · مبنای محاسبه خودکار هزینه ارسال پس از ثبت انبار
              </p>

              {submitSuccess && (
                <div className="p-3.5 rounded-[8px] bg-[#ECFDF3] border border-[#ABEFC6] flex items-center gap-2 text-[12px] text-[#169B62] font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    موقعیت و مشخصات انبار با موفقیت تأیید و ثبت شد!
                  </span>
                </div>
              )}
            </section>
          </div>

          {/* راهنما (۴ ستون) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
              <div className="space-y-2 text-right">
                <h3 className="text-[14px] font-bold text-[#1D2433]">
                  مبدأ ارسال سفارش‌ها
                </h3>
                <p className="text-[12px] text-[#687385] leading-6">
                  نقطه انبار اصلی را انتخاب کنید تا مسافت و هزینه حمل سفارش‌ها بر
                  اساس مبدأ درست محاسبه شود.
                </p>
              </div>

              <div className="border-t border-[#F1F3F7] pt-3.5 space-y-3">
                {checklistItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-[11px] text-right"
                  >
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 transition-colors ${
                        item.done ? "text-[#169B62]" : "text-[#CBD5E1]"
                      }`}
                    />
                    <span
                      className={`leading-5 ${
                        item.done
                          ? "text-[#475467] font-medium"
                          : "text-[#98A2B3]"
                      }`}
                    >
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-2 pt-1 flex items-start gap-2 text-right">
              <Info className="w-4 h-4 text-[#687385] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-[12px] font-bold text-[#1D2433]">
                  اطلاعات این فرم نمونه است
                </h4>
                <p className="text-[11px] text-[#687385] leading-5">
                  نام‌ها، شناسه‌ها و مدارک صرفاً نمایشی هستند و به هویت واقعی
                  اشاره ندارند.
                </p>
              </div>
            </div>
          </aside>
        </form>
      </main>

      {/* فوتر */}
      <footer className="w-full bg-white border-t border-[#DFE3EB] mt-6">
        <div className="max-w-[1140px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-right">
            <div className="text-[12px] font-bold text-[#1D2433]">
              مرحله ۳ از ۴
            </div>
            <div className="text-[11px] text-[#687385]">
              ارسال نهایی پس از بازبینی اطلاعات انجام می‌شود.
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/supplier-register/legal-status"
              className="h-[42px] px-6 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[13px] font-bold flex items-center justify-center transition-colors"
            >
              قبلی
            </Link>

            <button
              type="submit"
              form="supplier-step3-form"
              disabled={isSubmitting}
              className="h-[42px] px-8 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white text-[13px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <span>در حال بررسی...</span>
              ) : (
                <>
                  <span>ادامه</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}