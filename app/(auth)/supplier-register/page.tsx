// app/(auth)/supplier-register/page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import RegisterSection from "@/components/register/RegisterSection";
import ChecklistCard from "@/components/register/ChecklistCard";
import RegisterShell from "@/components/register/RegisterShell";
import Input from "@/components/ui/Input";
import ProgressBar from "@/components/ui/ProgressBar";
import Select from "@/components/ui/Select";
import { clampDigits, formatLandline, formatMobile, toPersianDigits } from "@/lib/format";
import {
  authFetch,
  sellerErrorMessage,
  SUPPLIER_REGISTRATION_STORAGE_KEY,
  type ApiRegistrationStep1Input,
  type ApiSupplierRegistration,
} from "@/lib/api";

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

const EMPTY_FORM: FormState = {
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

export default function SupplierRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const progress = useMemo(() => {
    const filled = REQUIRED_FIELDS.filter((key) => form[key].trim() !== "").length;
    return Math.round((filled / REQUIRED_FIELDS.length) * 100);
  }, [form]);

  const checklist = useMemo(
    () => [
      { text: "نام حقوقی مطابق مدارک ثبتی", done: form.legalName.trim().length >= 3 },
      { text: "شناسه ملی کسب‌وکار: ۱۱ رقم", done: form.nationalId.length === 11 },
      { text: "کد اقتصادی: ۱۲ رقم", done: form.econCode.length === 12 },
      {
        text: "شماره همراه متعلق به نماینده کسب‌وکار",
        done: form.repMobile.length === 11 && form.repMobile.startsWith("09"),
      },
    ],
    [form]
  );

  const setField = (key: keyof FormState, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const handleDigitField = (
    key: "nationalId" | "econCode" | "chamberRegNo" | "repMobile" | "landline",
    value: string,
    maxLength: number
  ) => {
    setField(key, clampDigits(value, maxLength));
  };

  const validate = (): boolean => {
    const nextErrors: Errors = {};

    if (form.legalName.trim().length < 3)
      nextErrors.legalName = "نام حقوقی کسب‌وکار را کامل وارد کنید.";
    if (!form.businessType) nextErrors.businessType = "نوع کسب‌وکار را انتخاب کنید.";
    if (form.nationalId.length !== 11)
      nextErrors.nationalId = "شناسه ملی کسب‌وکار باید دقیقاً ۱۱ رقم باشد.";
    if (form.econCode.length !== 12) nextErrors.econCode = "کد اقتصادی باید دقیقاً ۱۲ رقم باشد.";
    if (form.chamberRegNo.length < 4)
      nextErrors.chamberRegNo = "شماره ثبت اتاق بازرگانی معتبر وارد کنید.";
    if (!form.activityField) nextErrors.activityField = "حوزه فعالیت را انتخاب کنید.";
    if (form.repName.trim().length < 3)
      nextErrors.repName = "نام و نام خانوادگی نماینده را وارد کنید.";
    if (form.repRole.trim().length < 2) nextErrors.repRole = "سمت نماینده را وارد کنید.";
    if (form.repMobile.length !== 11 || !form.repMobile.startsWith("09"))
      nextErrors.repMobile = "شماره همراه معتبر ۱۱ رقمی با ۰۹ وارد کنید.";
    if (form.landline.length !== 11 || !form.landline.startsWith("0"))
      nextErrors.landline = "تلفن ثابت باید ۱۱ رقم همراه با پیش‌شماره باشد.";

    setErrors(nextErrors);

    const firstError = REQUIRED_FIELDS.find((key) => nextErrors[key]);
    if (firstError) {
      window.setTimeout(() => document.getElementById(firstError)?.focus(), 80);
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    const body: ApiRegistrationStep1Input = {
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
    };

    setIsSubmitting(true);
    setApiError("");

    try {
      // POST پرونده را می‌سازد؛ اگر از قبل وجود داشته باشد نسخه ذخیره‌شده را برمی‌گرداند،
      // پس PATCH مقدارهای همین مرحله را روی آن می‌نویسد.
      const registration = await authFetch<ApiSupplierRegistration>("/api/supplier-registrations", {
        method: "POST",
        body,
      });
      await authFetch<ApiSupplierRegistration>(
        `/api/supplier-registrations/${registration.id}/step1`,
        { method: "PATCH", body }
      );

      try {
        const previous = JSON.parse(
          sessionStorage.getItem(SUPPLIER_REGISTRATION_STORAGE_KEY) || "{}"
        );
        sessionStorage.setItem(
          SUPPLIER_REGISTRATION_STORAGE_KEY,
          JSON.stringify({ ...previous, registrationId: registration.id, step1: form })
        );
      } catch {
        // ذخیره‌سازی موقت در محیط‌های محدود ممکن نیست؛ جریان فرم ادامه می‌یابد
      }

      router.push("/supplier-register/legal-status");
    } catch (error) {
      setApiError(sellerErrorMessage(error, "ذخیره اطلاعات کسب‌وکار ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RegisterShell
      step={1}
      formId="supplier-step1-form"
      nextLabel="ادامه"
      isSubmitting={isSubmitting}
    >
      <form
        id="supplier-step1-form"
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-8">
          {apiError && (
            <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
              {apiError}
            </p>
          )}

          <RegisterSection
            title="اطلاعات کسب‌وکار"
            description="فیلدهای این بخش برای تشکیل پرونده ضروری هستند."
          >
            <ProgressBar
              value={progress}
              label="پیشرفت تکمیل اطلاعات این مرحله"
              valueLabel={`${toPersianDigits(progress)}٪`}
              className="rounded-[10px] border border-[#F1F3F7] bg-[#FAFBFD] p-3"
            />

            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <Input
                id="legalName"
                label="نام حقوقی کسب‌وکار"
                requiredMark
                value={form.legalName}
                onChange={(event) => setField("legalName", event.target.value)}
                placeholder="مثلاً بازرگانی دانه‌گستر"
                error={errors.legalName}
              />

              <Select
                id="businessType"
                label="نوع کسب‌وکار"
                requiredMark
                value={form.businessType}
                onValueChange={(value) => setField("businessType", value)}
                options={BUSINESS_TYPES}
                placeholder="انتخاب نوع کسب‌وکار"
                error={errors.businessType}
              />

              <Input
                id="nationalId"
                label="شناسه ملی کسب‌وکار"
                requiredMark
                inputMode="numeric"
                value={toPersianDigits(form.nationalId)}
                onChange={(event) => handleDigitField("nationalId", event.target.value, 11)}
                placeholder="۱۱ رقم"
                error={errors.nationalId}
                hint="۱۱ رقم بدون خط تیره"
              />

              <Input
                id="econCode"
                label="کد اقتصادی"
                requiredMark
                inputMode="numeric"
                value={toPersianDigits(form.econCode)}
                onChange={(event) => handleDigitField("econCode", event.target.value, 12)}
                placeholder="۱۲ رقم"
                error={errors.econCode}
                hint="۱۲ رقم بدون خط تیره"
              />

              <Input
                id="chamberRegNo"
                label="شماره ثبت اتاق بازرگانی"
                requiredMark
                inputMode="numeric"
                value={toPersianDigits(form.chamberRegNo)}
                onChange={(event) => handleDigitField("chamberRegNo", event.target.value, 10)}
                placeholder="شماره ثبت"
                error={errors.chamberRegNo}
              />

              <Select
                id="activityField"
                label="حوزه فعالیت"
                requiredMark
                value={form.activityField}
                onValueChange={(value) => setField("activityField", value)}
                options={ACTIVITY_FIELDS}
                placeholder="انتخاب حوزه فعالیت"
                error={errors.activityField}
              />
            </div>
          </RegisterSection>

          <RegisterSection
            title="اطلاعات نماینده و تماس"
            description="اطلاع‌رسانی نتیجه بررسی از طریق شماره همراه نماینده انجام می‌شود."
          >
            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <Input
                id="repName"
                label="نام و نام خانوادگی نماینده"
                requiredMark
                value={form.repName}
                onChange={(event) => setField("repName", event.target.value)}
                placeholder="مثلاً حسین رضایی"
                error={errors.repName}
              />

              <Input
                id="repRole"
                label="سمت نماینده"
                requiredMark
                value={form.repRole}
                onChange={(event) => setField("repRole", event.target.value)}
                placeholder="مثلاً مدیر فروش"
                error={errors.repRole}
              />

              <Input
                id="repMobile"
                label="شماره همراه نماینده"
                requiredMark
                type="tel"
                inputMode="numeric"
                value={formatMobile(form.repMobile)}
                onChange={(event) => handleDigitField("repMobile", event.target.value, 11)}
                placeholder="۰۹۱۲-۳۴۵-۶۷۸۹"
                error={errors.repMobile}
                hint="۱۱ رقم با پیش‌شماره ۰۹"
              />

              <Input
                id="landline"
                label="تلفن ثابت کسب‌وکار"
                requiredMark
                type="tel"
                inputMode="numeric"
                value={formatLandline(form.landline)}
                onChange={(event) => handleDigitField("landline", event.target.value, 11)}
                placeholder="۰۲۱-۹۱۰۸۲۰۰۰"
                error={errors.landline}
                hint="۱۱ رقم همراه با پیش‌شماره"
              />
            </div>
          </RegisterSection>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <ChecklistCard
            title="کسب‌وکار شما، دقیق و روشن"
            description="اطلاعات ثبتی را مطابق مجوز رسمی وارد کنید. این اطلاعات مبنای بررسی پرونده تأمین‌کننده است."
            items={checklist}
          />
        </aside>
      </form>
    </RegisterShell>
  );
}
