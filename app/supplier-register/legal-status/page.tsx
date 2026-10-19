// app/supplier-register/legal-status/page.tsx
"use client";

import { useRef, useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileImage,
  FileText,
  Headphones,
  Info,
  ShieldCheck,
  Trash2,
  Upload,
  Check,
  Lock,
  Contact,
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

const isValidNationalCode = (code: string): boolean => {
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;
  const checksum = Number(code[9]);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(code[i]) * (10 - i);
  const remainder = sum % 11;
  return remainder < 2 ? checksum === remainder : checksum === 11 - remainder;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024)
    return `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1)).replace(".", "٫")} مگابایت`;
};

/* ==================== Static Data ==================== */

const CURRENT_STEP = 2;

const STEPS = [
  { id: 1, label: "اطلاعات کسب‌وکار", subLabel: "تکمیل‌شده" },
  { id: 2, label: "مجوزها و احراز هویت", subLabel: "مرحله جاری" },
  { id: 3, label: "موقعیت انبار", subLabel: "در ادامه" },
  { id: 4, label: "بازبینی و ارسال", subLabel: "در ادامه" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // ۱۰ مگابایت

const validateFile = (file: File): string | null => {
  const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  const isPdf = file.type === "application/pdf";
  if (!isImage && !isPdf) return "فرمت فایل مجاز نیست؛ فقط تصویر یا پی‌دی‌اف.";
  if (file.size > MAX_FILE_SIZE) return "حجم فایل بیش از ۱۰ مگابایت است.";
  return null;
};

type UploadedDoc = {
  title: string;
  subtitle: string;
};

const inputCls = (error?: string) =>
  `w-full h-[42px] px-3.5 rounded-[8px] border bg-white text-[13px] text-[#1D2433] font-medium placeholder-[#98A2B3] focus:outline-none transition-colors ${
    error
      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
      : "border-[#DFE3EB] focus:border-[#D92D43]"
  }`;

/* ==================== باکس آپلود فایل ==================== */

function FigmaUploadColumn({
  title,
  helperText,
  doc,
  iconType,
  error,
  onSelectFile,
  onClear,
}: {
  title: string;
  helperText: string;
  doc: UploadedDoc | null;
  iconType: "license" | "idcard";
  error?: string;
  onSelectFile: (file: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="space-y-2.5 text-right">
      <label className="block text-[12px] font-bold text-[#1D2433]">
        {title} <span className="text-[#D92D43]">*</span>
      </label>

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped) onSelectFile(dropped);
        }}
        className={`cursor-pointer rounded-[12px] border border-dashed p-6 flex flex-col items-center justify-center text-center gap-2 transition-all ${
          error || isDragging
            ? "border-[#D92D43] bg-[#FFF5F6]"
            : "border-[#CBD5E1] bg-[#FAFBFD] hover:border-[#D92D43]"
        }`}
      >
        <div className="w-9 h-9 rounded-[8px] bg-white border border-[#DFE3EB] flex items-center justify-center text-[#D92D43] shadow-2xs">
          <Upload className="w-4 h-4" />
        </div>

        <div className="space-y-1 pt-0.5">
          <p className="text-[12px] font-bold text-[#1D2433]">
            فایل را اینجا بکشید و رها کنید
          </p>
          <p className="text-[11px] text-[#687385]">
            یا از دستگاه خود انتخاب کنید
          </p>
        </div>

        <button
          type="button"
          className="mt-1 h-[32px] px-4 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
        >
          انتخاب فایل
        </button>

        <p className="text-[10px] text-[#98A2B3] pt-0.5">
          تصویر یا پی‌دی‌اف · حداکثر ۱۰ مگابایت
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="hidden"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) onSelectFile(selected);
          e.target.value = "";
        }}
      />

      {error ? (
        <p className="text-[11px] text-[#D92D43] font-medium">{error}</p>
      ) : (
        <p className="text-[11px] text-[#687385]">{helperText}</p>
      )}

      {/* اگر فایلی توسط مشتری آپلود شد، نمایش داده شود */}
      {doc && (
        <div className="space-y-2 pt-0.5">
          <div className="rounded-[10px] border border-[#DFE3EB] bg-white px-3.5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-center text-[#475467] shrink-0">
                {iconType === "license" ? (
                  <FileText className="w-4 h-4" />
                ) : (
                  <Contact className="w-4 h-4" />
                )}
              </div>
              <div className="space-y-0.5 text-right min-w-0">
                <p className="text-[12px] font-bold text-[#1D2433] truncate">
                  {doc.title}
                </p>
                <p className="text-[10px] text-[#687385] truncate">
                  {doc.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClear}
              className="w-7 h-7 rounded-[6px] text-[#687385] hover:text-[#D92D43] hover:bg-[#FFF0F2] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              title="حذف فایل"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex justify-end">
            <span className="px-2.5 py-1 rounded-full bg-[#F2F4F7] text-[#475467] text-[10px] font-semibold">
              فایل انتخاب‌شده
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== Page ==================== */

export default function LegalStatusPage() {
  // همه فیلدها و فایل‌ها در ابتدا کاملاً خالی (null / "") هستند تا مشتری خودش پر کند
  const [licenseDoc, setLicenseDoc] = useState<UploadedDoc | null>(null);
  const [idCardDoc, setIdCardDoc] = useState<UploadedDoc | null>(null);

  const [ownerName, setOwnerName] = useState("");
  const [nationalId, setNationalId] = useState("");

  const [errors, setErrors] = useState<{
    license?: string;
    idcard?: string;
    name?: string;
    nationalId?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  /* ---------- محاسبه زنده درصد نوار پیشرفت ---------- */
  const progress = useMemo(() => {
    let completed = 0;
    if (licenseDoc) completed += 1;
    if (idCardDoc) completed += 1;
    if (ownerName.trim().length >= 3) completed += 1;
    if (nationalId.length === 10) completed += 1;
    return Math.round((completed / 4) * 100);
  }, [licenseDoc, idCardDoc, ownerName, nationalId]);

  /* ---------- چک‌لیست ستون چپ (به صورت زنده تیک می‌خورد) ---------- */
  const checklistItems = useMemo(
    () => [
      {
        text: "تمام گوشه‌های مدرک در تصویر باشد.",
        done: !!licenseDoc && !!idCardDoc,
      },
      {
        text: "تصاویر واضح و بدون بازتاب نور باشند.",
        done: !!licenseDoc && !!idCardDoc,
      },
      {
        text: "مجوز معتبر و متعلق به کسب‌وکار باشد.",
        done: !!licenseDoc,
      },
      {
        text: "اطلاعات صاحب مدرک دقیقاً مطابق کارت ملی باشد.",
        done: ownerName.trim().length >= 3 && nationalId.length === 10,
      },
    ],
    [licenseDoc, idCardDoc, ownerName, nationalId]
  );

  const handleSelectFile = (slot: "license" | "idcard", file: File) => {
    const err = validateFile(file);
    if (err) {
      setErrors((prev) => ({ ...prev, [slot]: err }));
      return;
    }
    setErrors((prev) => ({ ...prev, [slot]: undefined }));
    setSubmitSuccess(false);

    const newDoc: UploadedDoc = {
      title: file.name,
      subtitle: `۱ صفحه · ${formatFileSize(file.size)} · بارگذاری‌شده`,
    };

    if (slot === "license") setLicenseDoc(newDoc);
    else setIdCardDoc(newDoc);
  };

  const handleClearFile = (slot: "license" | "idcard") => {
    if (slot === "license") setLicenseDoc(null);
    else setIdCardDoc(null);
    setErrors((prev) => ({ ...prev, [slot]: undefined }));
    setSubmitSuccess(false);
  };

  const handleNationalIdChange = (raw: string) => {
    setNationalId(onlyDigits(raw).slice(0, 10));
    setErrors((prev) => ({ ...prev, nationalId: undefined }));
    setSubmitSuccess(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const e: typeof errors = {};
    if (!licenseDoc) e.license = "بارگذاری مجوز رسمی کسب‌وکار الزامی است.";
    if (!idCardDoc) e.idcard = "بارگذاری تصویر کارت ملی نماینده الزامی است.";
    if (ownerName.trim().length < 3)
      e.name = "نام نماینده را کامل وارد کنید.";
    if (!isValidNationalCode(nationalId))
      e.nationalId = "کد ملی ۱۰ رقمی معتبر وارد کنید.";

    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
    }, 800);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col justify-between" dir="rtl">
      {/* هدر */}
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

      {/* محتوا */}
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
          id="supplier-step2-form"
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* فرم */}
          <div className="lg:col-span-8 space-y-5">
            <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-5">
              <div className="space-y-1 text-right">
                <h2 className="text-[15px] font-bold text-[#1D2433]">
                  مجوزها و احراز هویت
                </h2>
                <p className="text-[11px] text-[#687385]">
                  مدارک خود را جهت تطبیق و بررسی بارگذاری کنید.
                </p>
              </div>

              {/* نوار پیشرفت */}
              <div className="bg-[#FAFBFD] border border-[#F1F3F7] rounded-[10px] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#687385] font-medium">
                    پیشرفت تکمیل مدارک و اطلاعات این مرحله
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                <FigmaUploadColumn
                  title="مجوز رسمی کسب‌وکار"
                  helperText="پروانه کسب یا مجوز فعالیت معتبر را بارگذاری کنید."
                  doc={licenseDoc}
                  iconType="license"
                  error={errors.license}
                  onSelectFile={(f) => handleSelectFile("license", f)}
                  onClear={() => handleClearFile("license")}
                />

                <FigmaUploadColumn
                  title="کارت ملی نماینده"
                  helperText="روی کارت و پشت کارت را در یک فایل قرار دهید."
                  doc={idCardDoc}
                  iconType="idcard"
                  error={errors.idcard}
                  onSelectFile={(f) => handleSelectFile("idcard", f)}
                  onClear={() => handleClearFile("idcard")}
                />
              </div>
            </section>

            <section className="bg-white rounded-[12px] border border-[#DFE3EB] p-6 space-y-4">
              <h2 className="text-[15px] font-bold text-[#1D2433] text-right">
                مشخصات صاحب مدرک
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-start">
                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    نام نماینده مطابق کارت ملی <span className="text-[#D92D43]">*</span>
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => {
                      setOwnerName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: undefined }));
                      setSubmitSuccess(false);
                    }}
                    placeholder="مثلاً حسین رضایی"
                    className={inputCls(errors.name)}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-right">
                  <label className="block text-[12px] font-bold text-[#1D2433]">
                    کد ملی نماینده <span className="text-[#D92D43]">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={toPersianDigits(nationalId)}
                    onChange={(e) => handleNationalIdChange(e.target.value)}
                    placeholder="کد ملی ۱۰ رقمی"
                    className={inputCls(errors.nationalId)}
                  />
                  {errors.nationalId ? (
                    <p className="text-[11px] text-[#D92D43] font-medium">
                      {errors.nationalId}
                    </p>
                  ) : (
                    <p className="text-[10px] text-[#98A2B3]">
                      ۱۰ رقم بدون خط تیره
                    </p>
                  )}
                </div>
              </div>

              {submitSuccess && (
                <div className="p-3.5 rounded-[8px] bg-[#ECFDF3] border border-[#ABEFC6] flex items-center gap-2 text-[12px] text-[#169B62] font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>مدارک و مشخصات مرحله دوم با موفقیت تأیید و ثبت شد!</span>
                </div>
              )}
            </section>

            <div className="px-1 py-1 space-y-1 text-right">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1D2433]">
                <Lock className="w-3.5 h-3.5 text-[#687385]" />
                <span>مدارک شما عمومی نمی‌شوند</span>
              </div>
              <p className="text-[11px] text-[#687385] leading-5 pr-5">
                مدارک فقط برای بررسی هویت در اختیار تیم مجاز عمده‌راه قرار می‌گیرند و در صفحه فروشگاه نمایش داده نمی‌شوند.
              </p>
            </div>
          </div>

          {/* راهنما */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-5 space-y-4">
              <div className="space-y-2 text-right">
                <h3 className="text-[14px] font-bold text-[#1D2433]">
                  مدارک خوانا، بررسی دقیق‌تر
                </h3>
                <p className="text-[12px] text-[#687385] leading-6">
                  مجوز رسمی کسب‌وکار و تصاویر کارت ملی نماینده را اضافه کنید. انتخاب فایل به معنای تأیید هویت نیست.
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
          </aside>
        </form>
      </main>

      {/* فوتر */}
      <footer className="w-full bg-white border-t border-[#DFE3EB] mt-6">
        <div className="max-w-[1140px] mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="space-y-0.5 text-right">
            <div className="text-[12px] font-bold text-[#1D2433]">
              مرحله ۲ از ۴
            </div>
            <div className="text-[11px] text-[#687385]">
              ارسال نهایی پس از بازبینی اطلاعات انجام می‌شود.
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/supplier-register"
              className="h-[42px] px-6 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#1D2433] text-[13px] font-bold flex items-center justify-center transition-colors"
            >
              قبلی
            </Link>

            <button
              type="submit"
              form="supplier-step2-form"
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