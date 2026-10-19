// app/supplier-register/page.tsx
"use client";

import { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
} from "lucide-react";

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

const CURRENT_STEP = 1;

const STEPS = [
  { id: 1, label: "اطلاعات کسب‌وکار", subLabel: "مرحله جاری" },
  { id: 2, label: "مجوزها و احراز هویت", subLabel: "در ادامه" },
  { id: 3, label: "موقعیت انبار", subLabel: "در ادامه" },
  { id: 4, label: "بازبینی و ارسال", subLabel: "در ادامه" },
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

type FormState = {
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
};

type Errors = Partial<Record<keyof FormState, string>>;
type SelectOption = { value: string; label: string };

const EMPTY_VALUES: FormState = {
  legalName: "",
  businessType: "",
  nationalId: "",
  econCode: "",
  chamberRegNo: "",
  activityField: "",
  repName: "",
  repRole: "",
  repMobile: "",
  landline: "",
};

const REQUIRED_FIELDS: (keyof FormState)[] = [
  "legalName",
  "businessType",
  "nationalId",
  "econCode",
  "chamberRegNo",
  "activityField",
  "repName",
  "repRole",
  "repMobile",
  "landline",
];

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

function FieldSelect({
  value,
  onChange,
  options,
  placeholder,
  error,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  error?: boolean;
  id?: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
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

const inputCls = (error?: string) =>
  `w-full h-[42px] px-3.5 rounded-[8px] border bg-white text-[13px] text-[#1D2433] font-medium placeholder-[#98A2B3] focus:outline-none transition-colors ${
    error
      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
      : "border-[#DFE3EB] focus:border-[#D92D43]"
  }`;

export default function SupplierRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fieldRefs = useRef<Partial<Record<keyof FormState, HTMLElement | null>>>({});

  const progress = useMemo(() => {
    const filled = REQUIRED_FIELDS.filter((key) => form[key].trim() !== "").length;
    return Math.round((filled / REQUIRED_FIELDS.length) * 100);
  }, [form]);

  const checklistStatus = useMemo(
    () => [
      {
        label: "نام حقوقی مطابق مدارک ثبتی",
        done: form.legalName.trim().length >= 3,
      },
      {
        label: "شناسه ملی کسب‌وکار: ۱۱ رقم",
        done: form.nationalId.length === 11,
      },
      {
        label: "کد اقتصادی: ۱۲ رقم",
        done: form.econCode.length === 12,
      },
      {
        label: "شماره همراه متعلق به نماینده کسب‌وکار",
        done: form.repMobile.length === 11 && form.repMobile.startsWith("09"),
      },
    ],
    [form]
  );

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleDigitField = (
    key: "nationalId" | "econCode" | "chamberRegNo" | "repMobile" | "landline",
    raw: string,
    max: number
  ) => {
    const digits = onlyDigits(raw).slice(0, max);
    setField(key, digits);
  };

  const focusFirstError = (errs: Errors) => {
    for (const key of REQUIRED_FIELDS) {
      if (errs[key]) {
        fieldRefs.current[key]?.focus();
        fieldRefs.current[key]?.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  };

  const validate = (): boolean => {
    const e: Errors = {};
    if (form.legalName.trim().length < 3)
      e.legalName = "نام حقوقی کسب‌وکار را کامل وارد کنید.";
    if (!form.businessType)
      e.businessType = "نوع کسب‌وکار را انتخاب کنید.";
    if (form.nationalId.length !== 11)
      e.nationalId = "شناسه ملی کسب‌وکار باید دقیقاً ۱۱ رقم باشد.";
    if (form.econCode.length !== 12)
      e.econCode = "کد اقتصادی باید دقیقاً ۱۲ رقم باشد.";
    if (form.chamberRegNo.length < 4)
      e.chamberRegNo = "شماره ثبت اتاق بازرگانی معتبر وارد کنید.";
    if (!form.activityField)
      e.activityField = "حوزه فعالیت را انتخاب کنید.";
    if (form.repName.trim().length < 3)
      e.repName = "نام و نام خانوادگی نماینده را وارد کنید.";
    if (form.repRole.trim().length < 2)
      e.repRole = "سمت نماینده را وارد کنید.";
    if (form.repMobile.length !== 11 || !form.repMobile.startsWith("09"))
      e.repMobile = "شماره همراه معتبر ۱۱ رقمی با ۰۹ وارد کنید.";
    if (form.landline.length !== 11 || !form.landline.startsWith("0"))
      e.landline = "تلفن ثابت باید ۱۱ رقم همراه با پیش‌شماره باشد.";

    setErrors(e);
    if (Object.keys(e).length > 0) {
      setTimeout(() => focusFirstError(e), 80);
      return false;
    }
    return true;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const prev = JSON.parse(sessionStorage.getItem("omdeh-supplier-reg") || "{}");
      sessionStorage.setItem(
        "omdeh-supplier-reg",
        JSON.stringify({ ...prev, step1: form })
      );
    } catch {}

    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/supplier-register/legal-status");
    }, 500);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col justify-between" dir="rtl">
      <header className="w-full bg-white border-b border-[#DFE3EB]">
        <div className="max-w-[1140px] mx-auto px-6 h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white shadow-2xs">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="12" cy="8" r="3.5" />
                  <circle cx="8.5" cy="15" r="3.5" />
                  <circle cx="15.5" cy="15" r="3.5" />
                </svg>
              </div>
              <span className="text-[18px] font-bold text-[#1D2433]">عمده‌راه</span>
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

      <main className="flex-1 w-full max-w-[1140px] mx-auto px-6 py-7 space-y-5">
        <div className="space-y-1 text-right">
          <h1 className="text-[22px] font-bold text-[#1D2433]">
            ثبت‌نام و احراز هویت تأمین‌کننده
          </h1>
          <p className="text-[12px] text-[#687385]">
            اطلاعات کسب‌وکار، مدارک و انبار خود را در چهار مرحله تکمیل کنید.
          </p>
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
                    <span className="flex-1 h-[1px] mx-5 bg-[#DFE3EB]" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <form
          id="supplier-step1-form"
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          <div className="lg:col-span-8 space-y-5">
            <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-5">
              <div className="space-y-1 text-right">
                <h2 className="text-[15px] font-bold text-[#1D2433]">
                  اطلاعات کسب‌وکار
                </h2>
                <p className="text-[11px] text-[#687385]">
                  فیلدهای این بخش برای تشکیل پرونده ضروری هستند.
                </p>
              </div>

              <div className="bg-[#FAFBFD] border border-[#F1F3F7] rounded-[10px] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#687385] font-medium">
                    پیشرفت تکمیل اطلاعات این مرحله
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="legalName" className="block text-[12px] font-bold text-[#1D2433]">
                    نام حقوقی کسب‌وکار
                  </label>
                  <input
                    id="legalName"
                    ref={(el) => { fieldRefs.current.legalName = el; }}
                    type="text"
                    value={form.legalName}
                    onChange={(e) => setField("legalName", e.target.value)}
                    placeholder="مثلاً بازرگانی دانه‌گستر"
                    className={inputCls(errors.legalName)}
                  />
                  {errors.legalName && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.legalName}</p>
                  )}
                </div>

                <div className="space-y-1.5" ref={(el) => { fieldRefs.current.businessType = el; }}>
                  <label className="block text-[12px] font-bold text-[#1D2433]">نوع کسب‌وکار</label>
                  <FieldSelect
                    value={form.businessType}
                    onChange={(v) => setField("businessType", v)}
                    options={BUSINESS_TYPE_OPTIONS}
                    placeholder="انتخاب نوع کسب‌وکار"
                    error={!!errors.businessType}
                  />
                  {errors.businessType && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.businessType}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="nationalId" className="block text-[12px] font-bold text-[#1D2433]">
                    شناسه ملی کسب‌وکار
                  </label>
                  <input
                    id="nationalId"
                    ref={(el) => { fieldRefs.current.nationalId = el; }}
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(form.nationalId)}
                    onChange={(e) => handleDigitField("nationalId", e.target.value, 11)}
                    placeholder="۱۱ رقم"
                    className={inputCls(errors.nationalId)}
                  />
                  {errors.nationalId ? (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.nationalId}</p>
                  ) : (
                    <p className="text-[10px] text-[#98A2B3]">۱۱ رقم بدون خط تیره</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="econCode" className="block text-[12px] font-bold text-[#1D2433]">
                    کد اقتصادی
                  </label>
                  <input
                    id="econCode"
                    ref={(el) => { fieldRefs.current.econCode = el; }}
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(form.econCode)}
                    onChange={(e) => handleDigitField("econCode", e.target.value, 12)}
                    placeholder="۱۲ رقم"
                    className={inputCls(errors.econCode)}
                  />
                  {errors.econCode ? (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.econCode}</p>
                  ) : (
                    <p className="text-[10px] text-[#98A2B3]">۱۲ رقم بدون خط تیره</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="chamberRegNo" className="block text-[12px] font-bold text-[#1D2433]">
                    شماره ثبت اتاق بازرگانی
                  </label>
                  <input
                    id="chamberRegNo"
                    ref={(el) => { fieldRefs.current.chamberRegNo = el; }}
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(form.chamberRegNo)}
                    onChange={(e) => handleDigitField("chamberRegNo", e.target.value, 10)}
                    placeholder="شماره ثبت"
                    className={inputCls(errors.chamberRegNo)}
                  />
                  {errors.chamberRegNo && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.chamberRegNo}</p>
                  )}
                </div>

                <div className="space-y-1.5" ref={(el) => { fieldRefs.current.activityField = el; }}>
                  <label className="block text-[12px] font-bold text-[#1D2433]">حوزه فعالیت</label>
                  <FieldSelect
                    value={form.activityField}
                    onChange={(v) => setField("activityField", v)}
                    options={ACTIVITY_FIELD_OPTIONS}
                    placeholder="انتخاب حوزه فعالیت"
                    error={!!errors.activityField}
                  />
                  {errors.activityField && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.activityField}</p>
                  )}
                </div>
              </div>
            </section>

            <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-5">
              <div className="space-y-1 text-right">
                <h2 className="text-[15px] font-bold text-[#1D2433]">اطلاعات نماینده و تماس</h2>
                <p className="text-[11px] text-[#687385]">
                  اطلاع‌رسانی نتیجه بررسی از طریق شماره همراه نماینده انجام می‌شود.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="repName" className="block text-[12px] font-bold text-[#1D2433]">
                    نام و نام خانوادگی نماینده
                  </label>
                  <input
                    id="repName"
                    ref={(el) => { fieldRefs.current.repName = el; }}
                    type="text"
                    value={form.repName}
                    onChange={(e) => setField("repName", e.target.value)}
                    placeholder="مثلاً حسین رضایی"
                    className={inputCls(errors.repName)}
                  />
                  {errors.repName && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.repName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="repRole" className="block text-[12px] font-bold text-[#1D2433]">
                    سمت نماینده
                  </label>
                  <input
                    id="repRole"
                    ref={(el) => { fieldRefs.current.repRole = el; }}
                    type="text"
                    value={form.repRole}
                    onChange={(e) => setField("repRole", e.target.value)}
                    placeholder="مثلاً مدیر فروش"
                    className={inputCls(errors.repRole)}
                  />
                  {errors.repRole && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.repRole}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="repMobile" className="block text-[12px] font-bold text-[#1D2433]">
                    شماره همراه نماینده
                  </label>
                  <input
                    id="repMobile"
                    ref={(el) => { fieldRefs.current.repMobile = el; }}
                    type="tel"
                    inputMode="numeric"
                    value={formatMobileDisplay(form.repMobile)}
                    onChange={(e) => handleDigitField("repMobile", e.target.value, 11)}
                    placeholder="۰۹۱۲-۳۴۵-۶۷۸۹"
                    className={inputCls(errors.repMobile)}
                  />
                  {errors.repMobile && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.repMobile}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="landline" className="block text-[12px] font-bold text-[#1D2433]">
                    تلفن ثابت کسب‌وکار
                  </label>
                  <input
                    id="landline"
                    ref={(el) => { fieldRefs.current.landline = el; }}
                    type="tel"
                    inputMode="numeric"
                    value={formatLandlineDisplay(form.landline)}
                    onChange={(e) => handleDigitField("landline", e.target.value, 11)}
                    placeholder="۰۲۱-۹۱۰۸۲۰۰۰"
                    className={inputCls(errors.landline)}
                  />
                  {errors.landline && (
                    <p className="text-[11px] text-[#D92D43] font-medium">{errors.landline}</p>
                  )}
                </div>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
              <div className="space-y-2 text-right">
                <h3 className="text-[14px] font-bold text-[#1D2433]">کسب‌وکار شما، دقیق و روشن</h3>
                <p className="text-[12px] text-[#687385] leading-6">
                  اطلاعات ثبتی را مطابق مجوز رسمی وارد کنید. این اطلاعات مبنای بررسی پرونده تأمین‌کننده است.
                </p>
              </div>

              <div className="border-t border-[#F1F3F7] pt-3.5 space-y-3">
                {checklistStatus.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px] transition-colors">
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                        item.done ? "text-[#169B62]" : "text-[#CBD5E1]"
                      }`}
                    />
                    <span className={item.done ? "text-[#475467] font-medium" : "text-[#98A2B3]"}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </form>
      </main>

      <footer className="w-full bg-white border-t border-[#DFE3EB] mt-6">
        <div className="max-w-[1140px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-right">
            <div className="text-[12px] font-bold text-[#1D2433]">مرحله ۱ از ۴</div>
            <div className="text-[11px] text-[#687385]">
              ارسال نهایی پس از بازبینی اطلاعات انجام می‌شود.
            </div>
          </div>

          <button
            type="submit"
            form="supplier-step1-form"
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
      </footer>
    </div>
  );
}