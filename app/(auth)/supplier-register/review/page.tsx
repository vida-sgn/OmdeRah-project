// app/(auth)/supplier-register/review/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import ChecklistCard from "@/components/register/ChecklistCard";
import InfoNote from "@/components/register/InfoNote";
import RegisterShell from "@/components/register/RegisterShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import ProgressBar from "@/components/ui/ProgressBar";
import Select from "@/components/ui/Select";
import {
  clampDigits,
  formatCoordinate,
  formatLandline,
  formatMobile,
  isValidPostalCode,
  toPersianDigits,
} from "@/lib/format";
import {
  ApiError,
  authFetch,
  resolveRegistrationId,
  sellerErrorMessage,
  SUPPLIER_REGISTRATION_STORAGE_KEY,
  type ApiRegistrationStep1Input,
  type ApiRegistrationStep3Input,
  type ApiSupplierRegistration,
} from "@/lib/api";
import {
  Check,
  Clock,
  Contact,
  Copy,
  FileText,
  MapPin,
  PackageCheck,
  Phone,
  Send,
} from "lucide-react";

const MiniMapView = dynamic(() => import("@/components/MiniMapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[180px] items-center justify-center rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA]">
      <span className="text-[11px] text-[#687385]">در حال بارگذاری نقشه...</span>
    </div>
  ),
});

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

const DEFAULT_FORM: FormState = {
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
  postalCode: "1234567890",
  warehouseLat: 35.3542,
  warehouseLng: 51.2841,
};

const BUSINESS_TYPES = [
  "شرکت با مسئولیت محدود",
  "شرکت سهامی خاص",
  "شرکت تعاونی",
  "کسب‌وکار حقیقی (پروانه کسب)",
].map((value) => ({ value, label: value }));

const ACTIVITY_FIELDS = [
  "عمده‌فروشی مواد غذایی و برنج",
  "خشکبار، حبوبات و غلات",
  "مواد اولیه و محصولات پلیمری",
  "کالای دیجیتال و الکترونیک",
  "بسته‌بندی و ملزومات صنعتی",
].map((value) => ({ value, label: value }));

const PROVINCES = [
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
].map((value) => ({ value, label: value }));

const NEXT_STEPS = [
  {
    icon: Clock,
    title: "بررسی مدارک",
    description: "کارشناسان ما ظرف ۲۴ ساعت کاری مدارک را بررسی می‌کنند.",
  },
  {
    icon: Phone,
    title: "تماس تأییدیه",
    description: "برای نهایی‌کردن احراز هویت، با نماینده‌ی قانونی تماس می‌گیریم.",
  },
  {
    icon: PackageCheck,
    title: "فعال‌سازی فروشگاه",
    description: "پس از تأیید، فروشگاه عمده شما فعال می‌شود و پیامک می‌گیرید.",
  },
];

const generateTrackingCode = (): string =>
  `OMD-1405-${Math.floor(100000 + Math.random() * 900000)}`;

/** بدنه PATCH مرحله ۱ از مقادیر نمایش‌داده‌شده در بازبینی */
const step1BodyOf = (form: FormState): ApiRegistrationStep1Input => ({
  legal_name: form.legalName.trim(),
  business_type: form.businessType,
  national_id: form.nationalId,
  economic_code: form.econCode,
  chamber_reg_no: form.chamberRegNo,
  activity_field: form.activityField,
  representative_name: form.repName.trim(),
  representative_role: form.repRole.trim(),
  representative_mobile: form.repMobile,
  landline: form.landline,
});

/** بدنه PATCH مرحله ۳ از مقادیر نمایش‌داده‌شده در بازبینی */
const step3BodyOf = (form: FormState): ApiRegistrationStep3Input => ({
  province: form.province,
  city: form.city.trim(),
  address: form.address.trim(),
  warehouse_name: form.warehouseName.trim(),
  postal_code: form.postalCode,
  warehouse_lat: form.warehouseLat,
  warehouse_lng: form.warehouseLng,
});

/** یک ردیف برچسب/مقدار در کارت‌های بازبینی */
function ReviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1 border-b border-[#F1F3F7] py-3 text-right">
      <dt className="text-[11px] text-[#98A2B3]">{label}</dt>
      <dd className="text-[13px] font-bold text-[#1D2433]">{value || "—"}</dd>
    </div>
  );
}

/** کارت بخش بازبینی با دکمه ویرایش درجا */
function ReviewCard({
  title,
  editing,
  onToggleEditing,
  extraActions,
  children,
}: {
  title: string;
  editing: boolean;
  onToggleEditing: () => void;
  extraActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card as="section" padding="lg" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold text-[#1D2433]">{title}</h2>
        <div className="flex items-center gap-2">
          {extraActions}
          <Button variant="outline-brand" size="xs" onClick={onToggleEditing}>
            {editing ? "ثبت تغییرات" : "ویرایش"}
          </Button>
        </div>
      </div>
      {children}
    </Card>
  );
}

export default function ReviewPage() {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [accepted, setAccepted] = useState(true);
  const [editingStep1, setEditingStep1] = useState(false);
  const [editingStep2, setEditingStep2] = useState(false);
  const [editingStep3, setEditingStep3] = useState(false);
  const [showMapPreview, setShowMapPreview] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [trackingCode, setTrackingCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [apiError, setApiError] = useState("");
  // آیا داده سه مرحله در این نشست ذخیره شده است؟ فقط در این حالت ویرایش‌های بازبینی روی پرونده نوشته می‌شوند
  const [hasWizardDraft, setHasWizardDraft] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SUPPLIER_REGISTRATION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const stored =
        parsed.step1 || parsed.step2 || parsed.step3
          ? { ...parsed.step1, ...parsed.step2, ...parsed.step3 }
          : parsed;
      // خواندن یک‌باره داده ذخیره‌شده در مرورگر بعد از mount؛ در سرور sessionStorage وجود ندارد
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasWizardDraft(Boolean(parsed.step1 || parsed.step2 || parsed.step3));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((previous) => ({ ...previous, ...stored }));
    } catch {
      // داده ذخیره‌شده معتبر نیست؛ مقادیر نمونه نمایش داده می‌شود
    }
  }, []);

  const setField = (key: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleDigitField = (key: keyof FormState, raw: string, maxLength: number) => {
    setField(key, clampDigits(raw, maxLength));
  };

  const progress = useMemo(() => {
    const checks = [
      form.legalName.trim().length >= 3,
      Boolean(form.businessType),
      form.nationalId.length === 11,
      form.econCode.length === 12,
      form.chamberRegNo.length >= 4,
      Boolean(form.activityField),
      form.repName.trim().length >= 3,
      form.repRole.trim().length >= 2,
      form.repMobile.length === 11,
      form.landline.length === 11,
      form.ownerNationalId.length === 10,
      Boolean(form.licenseFileName),
      Boolean(form.idCardFileName),
      Boolean(form.province),
      form.city.trim().length >= 2,
      form.address.trim().length >= 10,
      form.warehouseName.trim().length >= 2,
      form.postalCode.length === 10,
      accepted,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form, accepted]);

  const checklist = useMemo(
    () => [
      {
        text: "اطلاعات و مدارک با هم مطابقت داشته باشند.",
        done:
          form.legalName.trim().length >= 3 &&
          form.nationalId.length === 11 &&
          Boolean(form.licenseFileName) &&
          Boolean(form.idCardFileName),
      },
      {
        text: "نشانی و مشخصات انبار درست باشد.",
        done:
          Boolean(form.province) &&
          form.city.trim().length >= 2 &&
          form.address.trim().length >= 10,
      },
      { text: "ارسال پرونده به معنای تأیید هویت نیست.", done: true },
      {
        text: "نتیجه بررسی به نماینده اطلاع داده می‌شود.",
        done: form.repMobile.length === 11 && accepted,
      },
    ],
    [form, accepted]
  );

  const businessFields = [
    { label: "نام حقوقی", value: form.legalName },
    { label: "نوع کسب‌وکار", value: form.businessType },
    { label: "شناسه ملی کسب‌وکار", value: toPersianDigits(form.nationalId) },
    { label: "کد اقتصادی", value: toPersianDigits(form.econCode) },
    { label: "ثبت اتاق بازرگانی تهران", value: toPersianDigits(form.chamberRegNo) },
    { label: "حوزه فعالیت", value: form.activityField },
    {
      label: "نماینده / سمت / کد ملی",
      value: `${form.repName} · ${form.repRole} · ${toPersianDigits(form.ownerNationalId)}`,
    },
    {
      label: "شماره همراه / تلفن ثابت",
      value: `${formatMobile(form.repMobile)} / ${formatLandline(form.landline)}`,
    },
  ];

  const coordinateText =
    form.warehouseLat !== null && form.warehouseLng !== null
      ? `عرض: ${formatCoordinate(form.warehouseLat)} · طول: ${formatCoordinate(form.warehouseLng)}`
      : "—";

  const validate = (): boolean => {
    const nextErrors: Errors = {};

    if (form.legalName.trim().length < 3) nextErrors.legalName = "نام حقوقی کسب‌وکار الزامی است.";
    if (form.nationalId.length !== 11) nextErrors.nationalId = "شناسه ملی باید ۱۱ رقم باشد.";
    if (form.econCode.length !== 12) nextErrors.econCode = "کد اقتصادی باید ۱۲ رقم باشد.";
    if (form.repName.trim().length < 3) nextErrors.repName = "نام نماینده الزامی است.";
    if (form.repMobile.length !== 11) nextErrors.repMobile = "شماره همراه ۱۱ رقمی الزامی است.";
    if (form.address.trim().length < 10) nextErrors.address = "نشانی کامل انبار الزامی است.";
    if (!isValidPostalCode(form.postalCode)) nextErrors.postalCode = "کد پستی ۱۰ رقمی الزامی است.";
    if (!accepted) nextErrors.accepted = "تأیید صحت اطلاعات و پذیرش قوانین الزامی است.";

    setErrors(nextErrors);

    if (nextErrors.legalName || nextErrors.nationalId || nextErrors.econCode || nextErrors.repName || nextErrors.repMobile) {
      setEditingStep1(true);
    }
    if (nextErrors.address || nextErrors.postalCode) {
      setEditingStep3(true);
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      const registrationId = await resolveRegistrationId();
      if (registrationId === null) {
        setShowConfirmModal(false);
        setApiError("پرونده تأمین‌کننده پیدا نشد؛ از مرحله اول شروع کنید.");
        return;
      }

      // ویرایش‌های همین صفحه روی پرونده پیش‌نویس نوشته می‌شوند، سپس ارسال نهایی
      if (hasWizardDraft) {
        await authFetch<ApiSupplierRegistration>(
          `/api/supplier-registrations/${registrationId}/step1`,
          { method: "PATCH", body: step1BodyOf(form) }
        );
        await authFetch<ApiSupplierRegistration>(
          `/api/supplier-registrations/${registrationId}/step2`,
          {
            method: "PATCH",
            body: { owner_name: form.ownerName.trim(), owner_national_code: form.ownerNationalId },
          }
        );
        await authFetch<ApiSupplierRegistration>(
          `/api/supplier-registrations/${registrationId}/step3`,
          { method: "PATCH", body: step3BodyOf(form) }
        );
      }

      await authFetch<ApiSupplierRegistration>(
        `/api/supplier-registrations/${registrationId}/submit`,
        { method: "POST" }
      );

      setShowConfirmModal(false);
      setTrackingCode(generateTrackingCode());
      setSubmitted(true);
      try {
        sessionStorage.removeItem(SUPPLIER_REGISTRATION_STORAGE_KEY);
      } catch {
        // حذف داده موقت اختیاری است
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setShowConfirmModal(false);

      if (error instanceof ApiError && error.status === 422) {
        setApiError(
          error.missing.length > 0
            ? `پرونده کامل نیست؛ این موارد را تکمیل کنید: ${error.missing.join("، ")}`
            : "پرونده کامل نیست؛ اطلاعات و مدارک هر سه مرحله را تکمیل کنید."
        );
      } else {
        setApiError(sellerErrorMessage(error, "ارسال پرونده ممکن نشد؛ دوباره تلاش کنید."));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // دسترسی به کلیپ‌بورد در محیط‌های بدون HTTPS ممکن نیست
    }
  };

  return (
    <RegisterShell
      step={4}
      badge="نمونه نمایشی"
      formId="supplier-step4-form"
      nextLabel="ارسال برای احراز هویت"
      prevHref={submitted ? undefined : "/supplier-register/address"}
      isSubmitting={isSubmitting}
      hideNext={submitted}
      allStepsCompleted={submitted}
      footerHint={
        submitted
          ? "پرونده برای بررسی کارشناسان ارسال شده است."
          : "پرونده هنوز برای بررسی ارسال نشده است."
      }
    >
      {submitted ? (
        <Card radius="xl" padding="lg" className="mx-auto max-w-[560px] space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#ABEFC6] bg-[#ECFDF3]">
            <Check className="h-8 w-8 text-[#169B62]" strokeWidth={2.5} />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-[18px] font-bold text-[#1D2433]">
              پرونده شما برای احراز هویت ارسال شد
            </h2>
            <p className="text-[12px] leading-6 text-[#687385]">
              اطلاعات و مدارک شما ثبت شد؛ نتیجه بررسی ظرف ۲۴ ساعت کاری به شماره همراه نماینده پیامک
              می‌شود.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] p-4">
            <div className="space-y-1 text-right">
              <p className="text-[11px] text-[#687385]">کد پیگیری درخواست</p>
              <p dir="ltr" className="text-[15px] font-bold tracking-wider text-[#1D2433]">
                {toPersianDigits(trackingCode)}
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              rightIcon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              className={copied ? "border-[#ABEFC6] text-[#169B62]" : ""}
            >
              {copied ? "کپی شد" : "کپی"}
            </Button>
          </div>

          <div className="space-y-3.5 pt-1 text-right">
            {NEXT_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] text-[#687385]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="space-y-0.5 pt-0.5">
                    <p className="text-[12px] font-bold text-[#1D2433]">{step.title}</p>
                    <p className="text-[11px] leading-5 text-[#687385]">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row">
            <Button variant="primary" size="lg" href="/" className="w-full sm:flex-1">
              بازگشت به بازار
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setSubmitted(false)}
              className="w-full sm:flex-1"
            >
              مشاهده مجدد پرونده
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <form
            id="supplier-step4-form"
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-8">
              {apiError && (
                <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
                  {apiError}
                </p>
              )}

              <Card padding="none" className="px-5 py-3.5">
                <ProgressBar
                  value={progress}
                  label="آمادگی پرونده جهت ارسال نهایی"
                  valueLabel={`${toPersianDigits(progress)}٪`}
                />
              </Card>

              <ReviewCard
                title="اطلاعات کسب‌وکار و نماینده"
                editing={editingStep1}
                onToggleEditing={() => setEditingStep1((value) => !value)}
              >
                {!editingStep1 ? (
                  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    {businessFields.map((field) => (
                      <ReviewField key={field.label} label={field.label} value={field.value} />
                    ))}
                  </dl>
                ) : (
                  <div className="space-y-4 border-t border-[#F1F3F7] pt-2">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        id="review-legalName"
                        label="نام حقوقی کسب‌وکار"
                        value={form.legalName}
                        onChange={(event) => setField("legalName", event.target.value)}
                        error={errors.legalName}
                      />
                      <Select
                        id="review-businessType"
                        label="نوع کسب‌وکار"
                        value={form.businessType}
                        onValueChange={(value) => setField("businessType", value)}
                        options={BUSINESS_TYPES}
                        placeholder="انتخاب نوع کسب‌وکار"
                      />
                      <Input
                        id="review-nationalId"
                        label="شناسه ملی (۱۱ رقم)"
                        inputMode="numeric"
                        value={toPersianDigits(form.nationalId)}
                        onChange={(event) => handleDigitField("nationalId", event.target.value, 11)}
                        error={errors.nationalId}
                      />
                      <Input
                        id="review-econCode"
                        label="کد اقتصادی (۱۲ رقم)"
                        inputMode="numeric"
                        value={toPersianDigits(form.econCode)}
                        onChange={(event) => handleDigitField("econCode", event.target.value, 12)}
                        error={errors.econCode}
                      />
                      <Input
                        id="review-chamberRegNo"
                        label="شماره ثبت اتاق بازرگانی"
                        inputMode="numeric"
                        value={toPersianDigits(form.chamberRegNo)}
                        onChange={(event) =>
                          handleDigitField("chamberRegNo", event.target.value, 10)
                        }
                      />
                      <Select
                        id="review-activityField"
                        label="حوزه فعالیت"
                        value={form.activityField}
                        onValueChange={(value) => setField("activityField", value)}
                        options={ACTIVITY_FIELDS}
                        placeholder="انتخاب حوزه فعالیت"
                      />
                      <Input
                        id="review-repName"
                        label="نام و نام خانوادگی نماینده"
                        value={form.repName}
                        onChange={(event) => setField("repName", event.target.value)}
                        error={errors.repName}
                      />
                      <Input
                        id="review-repRole"
                        label="سمت نماینده"
                        value={form.repRole}
                        onChange={(event) => setField("repRole", event.target.value)}
                      />
                      <Input
                        id="review-repMobile"
                        label="شماره همراه نماینده"
                        type="tel"
                        inputMode="numeric"
                        value={formatMobile(form.repMobile)}
                        onChange={(event) => handleDigitField("repMobile", event.target.value, 11)}
                        error={errors.repMobile}
                      />
                      <Input
                        id="review-landline"
                        label="تلفن ثابت کسب‌وکار"
                        type="tel"
                        inputMode="numeric"
                        value={formatLandline(form.landline)}
                        onChange={(event) => handleDigitField("landline", event.target.value, 11)}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register"
                        className="text-[11px] font-semibold text-[#D92D43] hover:underline"
                      >
                        رفتن به صفحه مرحله ۱ ←
                      </Link>
                    </div>
                  </div>
                )}
              </ReviewCard>

              <ReviewCard
                title="مدارک پیوست‌شده"
                editing={editingStep2}
                onToggleEditing={() => setEditingStep2((value) => !value)}
              >
                <div className="divide-y divide-[#F1F3F7]">
                  {[
                    {
                      icon: FileText,
                      title: form.licenseFileName,
                      subtitle: form.licenseFileSub,
                    },
                    {
                      icon: Contact,
                      title: form.idCardFileName,
                      subtitle: form.idCardFileSub,
                    },
                  ].map((document) => {
                    const Icon = document.icon;
                    return (
                      <div
                        key={document.title}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-[#FAFBFD] text-[#475467]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 space-y-0.5 text-right">
                            <div className="truncate text-[12px] font-bold text-[#1D2433]">
                              {document.title}
                            </div>
                            <div className="truncate text-[10px] text-[#98A2B3]">
                              {document.subtitle}
                            </div>
                          </div>
                        </div>

                        <Badge variant="success" size="sm">
                          آماده ارسال
                        </Badge>
                      </div>
                    );
                  })}
                </div>

                {editingStep2 && (
                  <div className="space-y-3 border-t border-[#F1F3F7] pt-3 text-right">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        id="review-ownerName"
                        label="نام صاحب مدرک"
                        value={form.ownerName}
                        onChange={(event) => setField("ownerName", event.target.value)}
                      />
                      <Input
                        id="review-ownerNationalId"
                        label="کد ملی نماینده (۱۰ رقم)"
                        inputMode="numeric"
                        value={toPersianDigits(form.ownerNationalId)}
                        onChange={(event) =>
                          handleDigitField("ownerNationalId", event.target.value, 10)
                        }
                      />
                    </div>
                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register/legal-status"
                        className="text-[11px] font-semibold text-[#D92D43] hover:underline"
                      >
                        تغییر فایل‌های بارگذاری‌شده در مرحله ۲ ←
                      </Link>
                    </div>
                  </div>
                )}
              </ReviewCard>

              <ReviewCard
                title="انبار اصلی و مبدأ ارسال"
                editing={editingStep3}
                onToggleEditing={() => setEditingStep3((value) => !value)}
                extraActions={
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => setShowMapPreview((value) => !value)}
                    leftIcon={<MapPin className="h-3 w-3 text-[#D92D43]" />}
                  >
                    {showMapPreview ? "بستن نقشه" : "نمایش روی نقشه"}
                  </Button>
                }
              >
                {showMapPreview &&
                  form.warehouseLat !== null &&
                  form.warehouseLng !== null && (
                    <div className="pt-1">
                      <MiniMapView lat={form.warehouseLat} lng={form.warehouseLng} />
                    </div>
                  )}

                {!editingStep3 ? (
                  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    <ReviewField label="نام انبار" value={form.warehouseName} />
                    <ReviewField
                      label="استان / شهرستان"
                      value={`${form.province} / ${form.city}`}
                    />
                    <div className="sm:col-span-2">
                      <ReviewField label="نشانی کامل" value={form.address} />
                    </div>
                    <ReviewField label="کد پستی" value={toPersianDigits(form.postalCode)} />
                    <ReviewField label="مختصات برای محاسبه ارسال" value={coordinateText} />
                  </dl>
                ) : (
                  <div className="space-y-4 border-t border-[#F1F3F7] pt-2 text-right">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Input
                        id="review-warehouseName"
                        label="نام انبار"
                        value={form.warehouseName}
                        onChange={(event) => setField("warehouseName", event.target.value)}
                      />
                      <Select
                        id="review-province"
                        label="استان"
                        value={form.province}
                        onValueChange={(value) => setField("province", value)}
                        options={PROVINCES}
                        placeholder="انتخاب استان"
                      />
                      <Input
                        id="review-city"
                        label="شهر / شهرستان"
                        value={form.city}
                        onChange={(event) => setField("city", event.target.value)}
                      />
                      <Input
                        id="review-postalCode"
                        label="کد پستی (۱۰ رقم)"
                        inputMode="numeric"
                        value={toPersianDigits(form.postalCode)}
                        onChange={(event) =>
                          handleDigitField("postalCode", event.target.value, 10)
                        }
                        error={errors.postalCode}
                      />
                      <Input
                        id="review-address"
                        label="نشانی کامل انبار"
                        containerClassName="sm:col-span-2"
                        value={form.address}
                        onChange={(event) => setField("address", event.target.value)}
                        error={errors.address}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Link
                        href="/supplier-register/address"
                        className="text-[11px] font-semibold text-[#D92D43] hover:underline"
                      >
                        تغییر موقعیت پین روی نقشه در مرحله ۳ ←
                      </Link>
                    </div>
                  </div>
                )}
              </ReviewCard>

              <Card padding="md">
                <label className="flex cursor-pointer select-none items-start gap-3 text-right">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(event) => {
                      setAccepted(event.target.checked);
                      setErrors((previous) => ({ ...previous, accepted: undefined }));
                    }}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                      accepted
                        ? "border-[#D92D43] bg-[#D92D43] text-white"
                        : errors.accepted
                          ? "border-[#D92D43] bg-white"
                          : "border-[#DFE3EB] bg-white"
                    }`}
                  >
                    {accepted && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>

                  <span className="space-y-1">
                    <span className="block text-[12px] font-bold text-[#1D2433]">
                      صحت اطلاعات واردشده را تأیید می‌کنم و با قوانین تأمین‌کنندگان و حریم خصوصی
                      عمده‌راه موافقم.
                    </span>
                    <span className="block text-[11px] text-[#687385]">
                      اجازه بررسی مدارک برای احراز هویت کسب‌وکار را می‌دهم. این پرونده صرفاً نمونه
                      نمایشی است.
                    </span>
                    {errors.accepted && (
                      <span className="block pt-1 text-[11px] font-medium text-[#D92D43]">
                        {errors.accepted}
                      </span>
                    )}
                  </span>
                </label>
              </Card>
            </div>

            <aside className="space-y-4 lg:col-span-4">
              <ChecklistCard
                title="پیش از ارسال بررسی کنید"
                description="پرونده بازرگانی دانه‌گستر نمونه آماده ارسال است. لطفاً اطلاعات و مدارک را یک‌بار دیگر مرور کنید."
                items={checklist}
              />

              <InfoNote title="اطلاعات این فرم نمونه است">
                نام‌ها، شناسه‌ها و مدارک صرفاً نمایشی هستند و به هویت واقعی اشاره ندارند.
              </InfoNote>
            </aside>
          </form>

          <Modal
            open={showConfirmModal}
            onClose={() => setShowConfirmModal(false)}
            size="sm"
            ariaLabel="ارسال نهایی برای احراز هویت"
          >
            <div className="space-y-5 p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0F2] text-[#D92D43]">
                <Send className="h-5 w-5 -scale-x-100" />
              </span>

              <div className="space-y-1.5">
                <h3 className="text-[16px] font-bold text-[#1D2433]">ارسال نهایی برای احراز هویت</h3>
                <p className="text-[12px] leading-6 text-[#687385]">
                  آیا از صحت اطلاعات و مدارک ثبت‌شده اطمینان دارید؟ پس از ارسال، پرونده در صف بررسی
                  قرار می‌گیرد.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  className="flex-1"
                  onClick={() => setShowConfirmModal(false)}
                >
                  انصراف
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-1"
                  isLoading={isSubmitting}
                  loadingText="در حال ارسال..."
                  onClick={handleConfirmSubmit}
                >
                  تأیید و ارسال
                </Button>
              </div>
            </div>
          </Modal>
        </>
      )}
    </RegisterShell>
  );
}
