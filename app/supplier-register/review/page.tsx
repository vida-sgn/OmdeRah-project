// app/supplier-register/review/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Clock,
  Contact,
  Copy,
  FileText,
  Info,
  MapPin,
  PackageCheck,
  Phone,
  Send,
} from "lucide-react";

/* ==================== MiniMapView (SSR-safe) ==================== */

const MiniMapView = dynamic(() => import("../../../components/MiniMapView"), {
  ssr: false,
  loading: () => (
    <div className="h-[180px] rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] flex items-center justify-center">
      <span className="text-[11px] text-[#687385]">در حال بارگذاری نقشه...</span>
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

const generateTrackingCode = (): string =>
  `OMD-1405-${Math.floor(100000 + Math.random() * 900000)}`;

const formatMobileDisplay = (digits: string): string => {
  if (!digits) return "";
  const p = toPersianDigits(digits);
  if (p.length <= 4) return p;
  if (p.length <= 7) return `${p.slice(0, 4)}-${p.slice(4)}`;
  return `${p.slice(0, 4)}-${p.slice(4, 7)}-${p.slice(7, 11)}`;
};

const formatLandlineDisplay = (digits: string): string => {
  if (!digits) return "";
  const p = toPersianDigits(digits);
  if (p.length <= 3) return p;
  return `${p.slice(0, 3)}-${p.slice(3, 11)}`;
};

/* ==================== Static Data ==================== */

const CURRENT_STEP = 4;

const STEPS = [
  { id: 1, label: "اطلاعات کسب‌وکار", subLabel: "تکمیل‌شده" },
  { id: 2, label: "مجوزها و احراز هویت", subLabel: "تکمیل‌شده" },
  { id: 3, label: "موقعیت انبار", subLabel: "تکمیل‌شده" },
  { id: 4, label: "بازبینی و ارسال", subLabel: "مرحله جاری" },
];

const BUSINESS_TYPE_OPTIONS = [
  { value: "شرکت با مسئولیت محدود", label: "شرکت با مسئولیت محدود" },
  { value: "شرکت سهامی خاص", label: "شرکت سهامی خاص" },
  { value: "شرکت تعاونی", label: "شرکت تعاونی" },
  { value: "کسب‌وکار حقیقی (پروانه کسب)", label: "کسب‌وکار حقیقی (پروانه کسب)" },
];

const ACTIVITY_FIELD_OPTIONS = [
  { value: "عمده‌فروشی مواد غذایی و برنج", label: "عمده‌فروشی مواد غذایی و برنج" },
  { value: "خشکبار، حبوبات و غلات", label: "خشکبار، حبوبات و غلات" },
  { value: "مواد اولیه و محصولات پلیمری", label: "مواد اولیه و محصولات پلیمری" },
  { value: "کالای دیجیتال و الکترونیک", label: "کالای دیجیتال و الکترونیک" },
  { value: "بسته‌بندی و ملزومات صنعتی", label: "بسته‌بندی و ملزومات صنعتی" },
];

const PROVINCE_OPTIONS = [
  "تهران",
  "البرز",
  "اصفهان",
  "خراسان رضوی",
  "فارس",
  "آذربایجان شرقی",
  "مازندران",
  "گیلان",
  "خوزستان",
  "کرمان",
  "یزد",
  "قم",
  "سمنان",
  "اردبیل",
].map((p) => ({ value: p, label: p }));

const NEXT_STEPS = [
  {
    icon: Clock,
    title: "بررسی مدارک",
    desc: "کارشناسان ما ظرف ۲۴ ساعت کاری مدارک را بررسی می‌کنند.",
  },
  {
    icon: Phone,
    title: "تماس تأییدیه",
    desc: "برای نهایی‌کردن احراز هویت، با نماینده‌ی قانونی تماس می‌گیریم.",
  },
  {
    icon: PackageCheck,
    title: "فعال‌سازی فروشگاه",
    desc: "پس از تأیید، فروشگاه عمده شما فعال می‌شود و پیامک می‌گیرید.",
  },
];

/* ==================== Types ==================== */

type FormState = {
  /* مرحله ۱ */
  legalName: string;
  businessType: string;
  nationalId: string;
  econCode: string;
  chamberRegNo: string;
  activityField: string;
  repName: string;
  repRole: string;
  repMobile: string;
  landline: string;
  /* مرحله ۲ */
  ownerName: string;
  ownerNationalId: string;
  licenseFileName: string;
  licenseFileSub: string;
  idCardFileName: string;
  idCardFileSub: string;
  /* مرحله ۳ */
  province: string;
  city: string;
  address: string;
  warehouseName: string;
  postalCode: string;
  warehouseLat: number | null;
  warehouseLng: number | null;
};

type Errors = Partial<Record<keyof FormState | "accepted", string>>;

/* مقادیر پیش‌فرض مطابق فیگما (در صورت وجود دیتا در sessionStorage با دیتای مشتری جایگزین می‌شود) */
const DEFAULT_REVIEW_FORM: FormState = {
  legalName: "بازرگانی دانه‌گستر نمونه",
  businessType: "شرکت با مسئولیت محدود",
  nationalId: "00000000000",
  econCode: "000000000000",
  chamberRegNo: "000000",
  activityField: "عمده‌فروشی مواد غذایی و برنج",
  repName: "نماینده نمونه",
  repRole: "مدیر فروش",
  repMobile: "09000000000",
  landline: "02100000000",
  ownerName: "نماینده نمونه",
  ownerNationalId: "0000000000",
  licenseFileName: "مجوز فعالیت - نمونه",
  licenseFileSub: "۱ صفحه · ۲٫۴ مگابایت",
  idCardFileName: "کارت ملی نماینده - نمونه",
  idCardFileSub: "روی کارت و پشت کارت · ۲ صفحه · ۱٫۸ مگابایت",
  province: "تهران",
  city: "ری",
  address: "شهرک صنعتی شمس‌آباد، بلوار صنعت، خیابان بهارستان، پلاک ۱۲",
  warehouseName: "انبار اصلی دانه‌گستر نمونه",
  postalCode: "0000000000",
  warehouseLat: 35.3542,
  warehouseLng: 51.2841,
};

const inputCls = (error?: string) =>
  `w-full h-[40px] px-3.5 rounded-[8px] border bg-white text-[12px] text-[#1D2433] font-medium placeholder-[#98A2B3] focus:outline-none transition-colors ${
    error
      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
      : "border-[#DFE3EB] focus:border-[#D92D43]"
  }`;

function FieldSelect({
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-[40px] pr-3.5 pl-8 rounded-[8px] border bg-white text-[12px] focus:outline-none transition-colors cursor-pointer appearance-none ${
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
      <ChevronDown className="w-4 h-4 text-[#687385] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}

/* ==================== Page ==================== */

export default function ReviewPage() {
  const [form, setForm] = useState<FormState>(DEFAULT_REVIEW_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [accepted, setAccepted] = useState(true);

  // استیت‌های باز بودن حالت ویرایش درجا برای هر کارت
  const [editingStep1, setEditingStep1] = useState(false);
  const [editingStep2, setEditingStep2] = useState(false);
  const [editingStep3, setEditingStep3] = useState(false);
  const [showMapPreview, setShowMapPreview] = useState(false);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [copied, setCopied] = useState(false);

  /* ---------- خواندن داده‌های ذخیره‌شده از sessionStorage در صورت وجود ---------- */
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("omdeh-supplier-reg");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.step1 || parsed.step2 || parsed.step3) {
          setForm((prev) => ({
            ...prev,
            ...(parsed.step1 || {}),
            ...(parsed.step2 || {}),
            ...(parsed.step3 || {}),
          }));
        } else {
          setForm((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {}
  }, []);

  /* ---------- هندلرها ---------- */

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleDigitField = (key: keyof FormState, raw: string, max: number) => {
    const digits = onlyDigits(raw).slice(0, max);
    setField(key, digits);
  };

  /* ---------- محاسبه زنده درصد نوار پیشرفت ---------- */
  const progress = useMemo(() => {
    const checks = [
      form.legalName.trim().length >= 3,
      !!form.businessType,
      form.nationalId.length === 11,
      form.econCode.length === 12,
      form.chamberRegNo.length >= 4,
      !!form.activityField,
      form.repName.trim().length >= 3,
      form.repRole.trim().length >= 2,
      form.repMobile.length === 11,
      form.landline.length === 11,
      form.ownerNationalId.length === 10,
      !!form.licenseFileName,
      !!form.idCardFileName,
      !!form.province,
      form.city.trim().length >= 2,
      form.address.trim().length >= 10,
      form.warehouseName.trim().length >= 2,
      form.postalCode.length === 10,
      accepted,
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [form, accepted]);

  /* ---------- چک‌لیست ستون چپ (مطابق متن‌های عکس فیگما) ---------- */
  const checklistItems = useMemo(
    () => [
      {
        text: "اطلاعات و مدارک با هم مطابقت داشته باشند.",
        done:
          form.legalName.trim().length >= 3 &&
          form.nationalId.length === 11 &&
          !!form.licenseFileName &&
          !!form.idCardFileName,
      },
      {
        text: "نشانی و مشخصات انبار درست باشد.",
        done:
          !!form.province &&
          form.city.trim().length >= 2 &&
          form.address.trim().length >= 10,
      },
      {
        text: "ارسال پرونده به معنای تأیید هویت نیست.",
        done: true,
      },
      {
        text: "نتیجه بررسی به نماینده اطلاع داده می‌شود.",
        done: form.repMobile.length === 11 && accepted,
      },
    ],
    [form, accepted]
  );

  /* ---------- ولیدیشن نهایی ---------- */
  const validate = (): boolean => {
    const e: Errors = {};
    if (form.legalName.trim().length < 3)
      e.legalName = "نام حقوقی کسب‌وکار الزامی است.";
    if (form.nationalId.length !== 11)
      e.nationalId = "شناسه ملی باید ۱۱ رقم باشد.";
    if (form.econCode.length !== 12)
      e.econCode = "کد اقتصادی باید ۱۲ رقم باشد.";
    if (form.repName.trim().length < 3)
      e.repName = "نام نماینده الزامی است.";
    if (form.repMobile.length !== 11)
      e.repMobile = "شماره همراه ۱۱ رقمی الزامی است.";
    if (form.address.trim().length < 10)
      e.address = "نشانی کامل انبار الزامی است.";
    if (form.postalCode.length !== 10)
      e.postalCode = "کد پستی ۱۰ رقمی الزامی است.";
    if (!accepted)
      e.accepted = "تأیید صحت اطلاعات و پذیرش قوانین الزامی است.";

    setErrors(e);

    if (
      e.legalName ||
      e.nationalId ||
      e.econCode ||
      e.repName ||
      e.repMobile
    ) {
      setEditingStep1(true);
    }
    if (e.address || e.postalCode) {
      setEditingStep3(true);
    }

    return Object.keys(e).length === 0;
  };

  const handleSubmit = (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    if (!validate()) return;
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setShowConfirmModal(false);
      setTrackingCode(generateTrackingCode());
      setSubmitted(true);
      try {
        sessionStorage.removeItem("omdeh-supplier-reg");
      } catch {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 900);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      className="min-h-screen w-full bg-[#F7F8FA] flex flex-col justify-between"
      dir="rtl"
    >
      {/* ================= ۱. هدر سفید بالای صفحه (مطابق فیگما) ================= */}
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

      {/* ================= ۲. محتوای اصلی ================= */}
      <main className="flex-1 w-full max-w-[1140px] mx-auto px-6 py-7 space-y-5">
        {/* عنوان و بج نمونه نمایشی */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1 text-right">
            <h1 className="text-[22px] font-bold text-[#1D2433]">
              ثبت‌نام و احراز هویت تأمین‌کننده
            </h1>
            <p className="text-[12px] text-[#687385]">
              اطلاعات کسب‌وکار، مدارک و انبار خود را در چهار مرحله تکمیل کنید.
            </p>
          </div>

          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-white border border-[#DFE3EB] text-[#687385] text-[11px] font-medium">
            نمونه نمایشی
          </span>
        </div>

        {/* ================= استپر ۴ مرحله‌ای (۱، ۲ و ۳ تیک‌خورده تیره، ۴ قرمز فعال) ================= */}
        <div className="bg-white rounded-[12px] border border-[#DFE3EB] px-6 py-4 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[640px]">
            {STEPS.map((step, index) => {
              const isActive = !submitted && step.id === CURRENT_STEP;
              const isDone = submitted || step.id < CURRENT_STEP;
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
                        {submitted ? "تکمیل‌شده" : step.subLabel}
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

        {submitted ? (
          /* ================= صفحه موفقیت پس از ارسال ================= */
          <section className="bg-white rounded-[16px] border border-[#DFE3EB] p-8 sm:p-10 shadow-2xs max-w-[560px] mx-auto text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#ECFDF3] border border-[#ABEFC6] flex items-center justify-center">
              <Check className="w-8 h-8 text-[#169B62]" strokeWidth={2.5} />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-[18px] font-bold text-[#1D2433]">
                پرونده شما برای احراز هویت ارسال شد
              </h2>
              <p className="text-[12px] text-[#687385] leading-6">
                اطلاعات و مدارک شما ثبت شد؛ نتیجه بررسی ظرف ۲۴ ساعت کاری به شماره همراه نماینده پیامک می‌شود.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 p-4 rounded-[10px] bg-[#F7F8FA] border border-[#DFE3EB]">
              <div className="text-right space-y-1">
                <p className="text-[11px] text-[#687385]">کد پیگیری درخواست</p>
                <p
                  className="text-[15px] font-bold text-[#1D2433] tracking-wider"
                  dir="ltr"
                >
                  {toPersianDigits(trackingCode)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className={`h-[36px] px-3.5 rounded-[8px] border bg-white text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  copied
                    ? "border-[#ABEFC6] text-[#169B62]"
                    : "border-[#DFE3EB] text-[#687385] hover:text-[#D92D43] hover:border-[#D92D43]"
                }`}
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copied ? "کپی شد" : "کپی"}</span>
              </button>
            </div>

            <div className="text-right space-y-3.5 pt-1">
              {NEXT_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-[10px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#687385] shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 pt-0.5">
                      <p className="text-[12px] font-bold text-[#1D2433]">
                        {step.title}
                      </p>
                      <p className="text-[11px] text-[#687385] leading-5">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <Link
                href="/"
                className="w-full sm:flex-1 h-[42px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-bold flex items-center justify-center transition-colors"
              >
                بازگشت به بازار
              </Link>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="w-full sm:flex-1 h-[42px] rounded-[8px] border border-[#DFE3EB] bg-white text-[#1D2433] hover:border-[#D92D43] text-[13px] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                مشاهده مجدد پرونده
              </button>
            </div>
          </section>
        ) : (
          /* ================= گرید دو ستونه بازبینی و ارسال (مطابق فیگما) ================= */
          <form
            id="supplier-step4-form"
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* -------- ستون سمت راست: کارت‌های خلاصه و ویرایش (۸ ستون از ۱۲) -------- */}
            <div className="lg:col-span-8 space-y-4">
              {/* نوار پیشرفت تکمیل پرونده */}
              <div className="bg-white rounded-[12px] border border-[#DFE3EB] px-5 py-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#687385] font-medium">
                    آمادگی پرونده جهت ارسال نهایی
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

              {/* ================= کارت ۱: اطلاعات کسب‌وکار و نماینده ================= */}
              <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    اطلاعات کسب‌وکار و نماینده
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingStep1(!editingStep1)}
                      className="h-[30px] px-3.5 rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {editingStep1 ? "ثبت تغییرات" : "ویرایش"}
                    </button>
                  </div>
                </div>

                {!editingStep1 ? (
                  /* نمای خلاصه ۲ ستونه دقیقاً مطابق عکس فیگما */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-[#F1F3F7] text-right">
                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">نام حقوقی</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.legalName || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">نوع کسب‌وکار</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.businessType || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">
                        شناسه ملی کسب‌وکار
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {toPersianDigits(form.nationalId) || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">کد اقتصادی</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {toPersianDigits(form.econCode) || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">
                        ثبت اتاق بازرگانی تهران
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {toPersianDigits(form.chamberRegNo) || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">حوزه فعالیت</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.activityField || "—"}
                      </div>
                    </div>

                    <div className="pt-3 pb-1 space-y-1 border-b-0">
                      <div className="text-[11px] text-[#98A2B3]">
                        نماینده / سمت / کد ملی
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.repName} · {form.repRole} ·{" "}
                        {toPersianDigits(form.ownerNationalId)}
                      </div>
                    </div>

                    <div className="pt-3 pb-1 space-y-1 border-b-0">
                      <div className="text-[11px] text-[#98A2B3]">
                        شماره همراه / تلفن ثابت
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {formatMobileDisplay(form.repMobile)} /{" "}
                        {formatLandlineDisplay(form.landline)}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* حالت ویرایش درجا (Interactive Inline Editing) */
                  <div className="pt-2 border-t border-[#F1F3F7] space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نام حقوقی کسب‌وکار
                        </label>
                        <input
                          type="text"
                          value={form.legalName}
                          onChange={(e) => setField("legalName", e.target.value)}
                          className={inputCls(errors.legalName)}
                        />
                        {errors.legalName && (
                          <p className="text-[10px] text-[#D92D43]">
                            {errors.legalName}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نوع کسب‌وکار
                        </label>
                        <FieldSelect
                          value={form.businessType}
                          onChange={(v) => setField("businessType", v)}
                          options={BUSINESS_TYPE_OPTIONS}
                          placeholder="انتخاب نوع کسب‌وکار"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          شناسه ملی (۱۱ رقم)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(form.nationalId)}
                          onChange={(e) =>
                            handleDigitField("nationalId", e.target.value, 11)
                          }
                          className={inputCls(errors.nationalId)}
                        />
                        {errors.nationalId && (
                          <p className="text-[10px] text-[#D92D43]">
                            {errors.nationalId}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          کد اقتصادی (۱۲ رقم)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(form.econCode)}
                          onChange={(e) =>
                            handleDigitField("econCode", e.target.value, 12)
                          }
                          className={inputCls(errors.econCode)}
                        />
                        {errors.econCode && (
                          <p className="text-[10px] text-[#D92D43]">
                            {errors.econCode}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          شماره ثبت اتاق بازرگانی
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(form.chamberRegNo)}
                          onChange={(e) =>
                            handleDigitField("chamberRegNo", e.target.value, 10)
                          }
                          className={inputCls(errors.chamberRegNo)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          حوزه فعالیت
                        </label>
                        <FieldSelect
                          value={form.activityField}
                          onChange={(v) => setField("activityField", v)}
                          options={ACTIVITY_FIELD_OPTIONS}
                          placeholder="انتخاب حوزه فعالیت"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نام و نام خانوادگی نماینده
                        </label>
                        <input
                          type="text"
                          value={form.repName}
                          onChange={(e) => setField("repName", e.target.value)}
                          className={inputCls(errors.repName)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          سمت نماینده
                        </label>
                        <input
                          type="text"
                          value={form.repRole}
                          onChange={(e) => setField("repRole", e.target.value)}
                          className={inputCls(errors.repRole)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          شماره همراه نماینده
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={formatMobileDisplay(form.repMobile)}
                          onChange={(e) =>
                            handleDigitField("repMobile", e.target.value, 11)
                          }
                          className={inputCls(errors.repMobile)}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          تلفن ثابت کسب‌وکار
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={formatLandlineDisplay(form.landline)}
                          onChange={(e) =>
                            handleDigitField("landline", e.target.value, 11)
                          }
                          className={inputCls(errors.landline)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register"
                        className="text-[11px] text-[#D92D43] font-semibold hover:underline"
                      >
                        رفتن به صفحه مرحله ۱ ←
                      </Link>
                    </div>
                  </div>
                )}
              </section>

              {/* ================= کارت ۲: مدارک پیوست‌شده ================= */}
              <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    مدارک پیوست‌شده
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditingStep2(!editingStep2)}
                    className="h-[30px] px-3.5 rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    {editingStep2 ? "ثبت تغییرات" : "ویرایش"}
                  </button>
                </div>

                <div className="divide-y divide-[#F1F3F7]">
                  {/* ردیف ۱: مجوز فعالیت */}
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] flex items-center justify-center text-[#475467] shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="text-right space-y-0.5 min-w-0">
                        <div className="text-[12px] font-bold text-[#1D2433] truncate">
                          {form.licenseFileName}
                        </div>
                        <div className="text-[10px] text-[#98A2B3] truncate">
                          {form.licenseFileSub}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold shrink-0">
                      آماده ارسال
                    </span>
                  </div>

                  {/* ردیف ۲: کارت ملی نماینده */}
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] flex items-center justify-center text-[#475467] shrink-0">
                        <Contact className="w-4 h-4" />
                      </div>
                      <div className="text-right space-y-0.5 min-w-0">
                        <div className="text-[12px] font-bold text-[#1D2433] truncate">
                          {form.idCardFileName}
                        </div>
                        <div className="text-[10px] text-[#98A2B3] truncate">
                          {form.idCardFileSub}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold shrink-0">
                      آماده ارسال
                    </span>
                  </div>
                </div>

                {editingStep2 && (
                  <div className="pt-3 border-t border-[#F1F3F7] space-y-3 text-right">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نام صاحب مدرک
                        </label>
                        <input
                          type="text"
                          value={form.ownerName}
                          onChange={(e) => setField("ownerName", e.target.value)}
                          className={inputCls()}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          کد ملی نماینده (۱۰ رقم)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(form.ownerNationalId)}
                          onChange={(e) =>
                            handleDigitField("ownerNationalId", e.target.value, 10)
                          }
                          className={inputCls()}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register/legal-status"
                        className="text-[11px] text-[#D92D43] font-semibold hover:underline"
                      >
                        تغییر فایل‌های بارگذاری‌شده در مرحله ۲ ←
                      </Link>
                    </div>
                  </div>
                )}
              </section>

              {/* ================= کارت ۳: انبار اصلی و مبدأ ارسال ================= */}
              <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-bold text-[#1D2433]">
                    انبار اصلی و مبدأ ارسال
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMapPreview(!showMapPreview)}
                      className="h-[30px] px-3 rounded-[6px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#475467] text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-[#D92D43]" />
                      <span>{showMapPreview ? "بستن نقشه" : "نمایش روی نقشه"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingStep3(!editingStep3)}
                      className="h-[30px] px-3.5 rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      {editingStep3 ? "ثبت تغییرات" : "ویرایش"}
                    </button>
                  </div>
                </div>

                {showMapPreview &&
                  form.warehouseLat !== null &&
                  form.warehouseLng !== null && (
                    <div className="pt-1">
                      <MiniMapView
                        lat={form.warehouseLat}
                        lng={form.warehouseLng}
                      />
                    </div>
                  )}

                {!editingStep3 ? (
                  /* نمای خلاصه دقیقاً مطابق عکس فیگما */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 text-right">
                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">نام انبار</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.warehouseName || "—"}
                      </div>
                    </div>

                    <div className="py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">
                        استان / شهرستان
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.province} / {form.city}
                      </div>
                    </div>

                    <div className="sm:col-span-2 py-3 space-y-1 border-b border-[#F1F3F7]">
                      <div className="text-[11px] text-[#98A2B3]">نشانی کامل</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {form.address || "—"}
                      </div>
                    </div>

                    <div className="pt-3 pb-1 space-y-1">
                      <div className="text-[11px] text-[#98A2B3]">کد پستی</div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        {toPersianDigits(form.postalCode) || "—"}
                      </div>
                    </div>

                    <div className="pt-3 pb-1 space-y-1">
                      <div className="text-[11px] text-[#98A2B3]">
                        مختصات برای محاسبه ارسال
                      </div>
                      <div className="text-[13px] font-bold text-[#1D2433]">
                        عرض:{" "}
                        {form.warehouseLat !== null
                          ? toPersianDigits(
                              form.warehouseLat.toFixed(4).replace(".", "٫")
                            )
                          : "—"}{" "}
                        · طول:{" "}
                        {form.warehouseLng !== null
                          ? toPersianDigits(
                              form.warehouseLng.toFixed(4).replace(".", "٫")
                            )
                          : "—"}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ویرایش درجای مشخصات انبار */
                  <div className="pt-2 border-t border-[#F1F3F7] space-y-4 text-right">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نام انبار
                        </label>
                        <input
                          type="text"
                          value={form.warehouseName}
                          onChange={(e) =>
                            setField("warehouseName", e.target.value)
                          }
                          className={inputCls()}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          استان
                        </label>
                        <FieldSelect
                          value={form.province}
                          onChange={(v) => setField("province", v)}
                          options={PROVINCE_OPTIONS}
                          placeholder="انتخاب استان"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          شهر / شهرستان
                        </label>
                        <input
                          type="text"
                          value={form.city}
                          onChange={(e) => setField("city", e.target.value)}
                          className={inputCls()}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          کد پستی (۱۰ رقم)
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={toPersianDigits(form.postalCode)}
                          onChange={(e) =>
                            handleDigitField("postalCode", e.target.value, 10)
                          }
                          className={inputCls(errors.postalCode)}
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] font-bold text-[#1D2433]">
                          نشانی کامل انبار
                        </label>
                        <input
                          type="text"
                          value={form.address}
                          onChange={(e) => setField("address", e.target.value)}
                          className={inputCls(errors.address)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register/address"
                        className="text-[11px] text-[#D92D43] font-semibold hover:underline"
                      >
                        تغییر موقعیت پین روی نقشه در مرحله ۳ ←
                      </Link>
                    </div>
                  </div>
                )}
              </section>

              {/* ================= کارت ۴: چک‌باکس تأیید صحت اطلاعات و قوانین ================= */}
              <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-5">
                <label
                  onClick={() => {
                    setAccepted(!accepted);
                    setErrors((prev) => ({ ...prev, accepted: undefined }));
                  }}
                  className="flex items-start gap-3 cursor-pointer select-none text-right"
                >
                  <span
                    className={`w-4.5 h-4.5 rounded-[5px] border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      accepted
                        ? "bg-[#D92D43] border-[#D92D43] text-white"
                        : errors.accepted
                        ? "border-[#D92D43] bg-white"
                        : "border-[#DFE3EB] bg-white"
                    }`}
                  >
                    {accepted && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>

                  <div className="space-y-1">
                    <p className="text-[12px] font-bold text-[#1D2433]">
                      صحت اطلاعات واردشده را تأیید می‌کنم و با قوانین تأمین‌کنندگان و حریم خصوصی عمده‌راه موافقم.
                    </p>
                    <p className="text-[11px] text-[#687385]">
                      اجازه بررسی مدارک برای احراز هویت کسب‌وکار را می‌دهم. این پرونده صرفاً نمونه نمایشی است.
                    </p>
                    {errors.accepted && (
                      <p className="text-[11px] text-[#D92D43] font-medium pt-1">
                        {errors.accepted}
                      </p>
                    )}
                  </div>
                </label>
              </section>
            </div>

            {/* -------- ستون سمت چپ: راهنمای پیش از ارسال (۴ ستون از ۱۲) -------- */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
                <div className="space-y-2 text-right">
                  <h3 className="text-[14px] font-bold text-[#1D2433]">
                    پیش از ارسال بررسی کنید
                  </h3>
                  <p className="text-[12px] text-[#687385] leading-6">
                    پرونده بازرگانی دانه‌گستر نمونه آماده ارسال است. لطفاً اطلاعات و مدارک را یک‌بار دیگر مرور کنید.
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

              <div className="px-2 py-1 space-y-1 text-right">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1D2433]">
                  <Info className="w-4 h-4 text-[#687385]" />
                  <span>اطلاعات این فرم نمونه است</span>
                </div>
                <p className="text-[11px] text-[#687385] leading-5 pr-5">
                  نام‌ها، شناسه‌ها و مدارک صرفاً نمایشی هستند و به هویت واقعی اشاره ندارند.
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>

      {/* ================= مودال تأیید نهایی ارسال ================= */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowConfirmModal(false);
          }}
        >
          <div
            className="w-full max-w-[400px] bg-white rounded-[16px] border border-[#DFE3EB] shadow-xl p-6 space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF0F2] flex items-center justify-center text-[#D92D43]">
              <Send className="w-5 h-5 -scale-x-100" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-[16px] font-bold text-[#1D2433]">
                ارسال نهایی برای احراز هویت
              </h3>
              <p className="text-[12px] text-[#687385] leading-6">
                آیا از صحت اطلاعات و مدارک ثبت‌شده اطمینان دارید؟ پس از ارسال، پرونده در صف بررسی قرار می‌گیرد.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 h-[40px] rounded-[8px] border border-[#DFE3EB] bg-white text-[#687385] hover:text-[#1D2433] text-[12px] font-bold transition-colors cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={isSubmitting}
                className="flex-1 h-[40px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                {isSubmitting ? "در حال ارسال..." : "تأیید و ارسال"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ۳. فوتر سفید پایین صفحه (مرحله ۴ از ۴ + قبلی و ارسال برای احراز هویت) ================= */}
      <footer className="w-full bg-white border-t border-[#DFE3EB] mt-6">
        <div className="max-w-[1140px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-right">
            <div className="text-[12px] font-bold text-[#1D2433]">
              مرحله ۴ از ۴
            </div>
            <div className="text-[11px] text-[#687385]">
              {submitted
                ? "پرونده برای بررسی کارشناسان ارسال شده است."
                : "پرونده هنوز برای بررسی ارسال نشده است."}
            </div>
          </div>

          {!submitted && (
            <div className="flex items-center gap-2.5">
              <Link
                href="/supplier-register/address"
                className="h-[42px] px-6 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[13px] font-bold flex items-center justify-center transition-colors"
              >
                قبلی
              </Link>

              <button
                type="submit"
                form="supplier-step4-form"
                disabled={isSubmitting}
                className="h-[42px] px-7 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white text-[13px] font-bold flex items-center justify-center transition-colors cursor-pointer"
              >
                {isSubmitting ? "در حال بررسی..." : "ارسال برای احراز هویت"}
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}