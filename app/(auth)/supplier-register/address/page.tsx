// app/(auth)/supplier-register/address/page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import ChecklistCard from "@/components/register/ChecklistCard";
import InfoNote from "@/components/register/InfoNote";
import RegisterSection from "@/components/register/RegisterSection";
import RegisterShell from "@/components/register/RegisterShell";
import Input from "@/components/ui/Input";
import ProgressBar from "@/components/ui/ProgressBar";
import Select from "@/components/ui/Select";
import { clampDigits, formatCoordinate, isValidPostalCode, toPersianDigits } from "@/lib/format";
import type { MapPosition } from "@/components/MapPicker";
import {
  authFetch,
  resolveRegistrationId,
  sellerErrorMessage,
  SUPPLIER_REGISTRATION_STORAGE_KEY,
  type ApiRegistrationStep3Input,
  type ApiSupplierRegistration,
} from "@/lib/api";

const MapPicker = dynamic(() => import("@/components/MapPicker"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[260px] items-center justify-center rounded-[12px] border border-[#DFE3EB] bg-[#F7F8FA]">
      <span className="text-[12px] text-[#687385]">در حال بارگذاری نقشه...</span>
    </div>
  ),
});

const PROVINCES = [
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
].map((province) => ({ value: province, label: province }));

const CITIES: Record<string, string[]> = {
  تهران: ["ری", "تهران", "اسلام‌شهر", "شهریار", "ورامین", "پاکدشت", "قدس"],
  البرز: ["کرج", "فردیس", "ساوجبلاغ", "نظرآباد"],
  اصفهان: ["اصفهان", "کاشان", "خمینی‌شهر", "نجف‌آباد"],
  مازندران: ["بابل", "ساری", "آمل", "قائم‌شهر", "تنکابن"],
  گیلان: ["رشت", "لاهیجان", "بندر انزلی", "لنگرود"],
};

const DEFAULT_CITIES = ["ری", "مرکز شهرستان", "منطقه صنعتی", "حومه"];

const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

export default function AddressPage() {
  const router = useRouter();
  const [position, setPosition] = useState<MapPosition | null>(null);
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
  const [apiError, setApiError] = useState("");

  const progress = useMemo(() => {
    const steps = [
      Boolean(position),
      Boolean(form.province),
      form.city.trim().length >= 2,
      form.address.trim().length >= 10,
      form.warehouseName.trim().length >= 2,
      form.postalCode.length === 10,
    ];
    return Math.round((steps.filter(Boolean).length / steps.length) * 100);
  }, [position, form]);

  const checklist = useMemo(
    () => [
      { text: "پین را روی ورودی بارگیری قرار دهید.", done: Boolean(position) },
      {
        text: "نشانی با موقعیت روی نقشه یکسان باشد.",
        done:
          Boolean(form.province) && form.city.trim().length >= 2 && form.address.trim().length >= 10,
      },
      { text: "این انبار مبدأ پیش‌فرض ارسال است.", done: form.warehouseName.trim().length >= 2 },
      {
        text: "هزینه حمل با مقصد و حجم سفارش محاسبه می‌شود.",
        done: form.postalCode.length === 10,
      },
    ],
    [position, form]
  );

  const setField = (key: keyof typeof form, value: string) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
      ...(key === "province" ? { city: "" } : {}),
    }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const cityOptions = form.province
    ? toOptions(CITIES[form.province] ?? DEFAULT_CITIES)
    : [];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: typeof errors = {};
    if (!position) nextErrors.map = "تعیین موقعیت انبار روی نقشه الزامی است.";
    if (!form.province) nextErrors.province = "استان را انتخاب کنید.";
    if (form.city.trim().length < 2) nextErrors.city = "شهر / شهرستان را انتخاب کنید.";
    if (form.address.trim().length < 10)
      nextErrors.address = "نشانی کامل انبار را وارد کنید. (حداقل ۱۰ کاراکتر)";
    if (form.warehouseName.trim().length < 2) nextErrors.warehouseName = "نام انبار را وارد کنید.";
    if (!isValidPostalCode(form.postalCode))
      nextErrors.postalCode = "کد پستی ۱۰ رقمی معتبر وارد کنید.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      const registrationId = await resolveRegistrationId();
      if (registrationId === null) {
        setApiError("پرونده تأمین‌کننده پیدا نشد؛ از مرحله اول شروع کنید.");
        return;
      }

      const body: ApiRegistrationStep3Input = {
        province: form.province,
        city: form.city.trim(),
        address: form.address.trim(),
        warehouse_name: form.warehouseName.trim(),
        postal_code: form.postalCode,
        warehouse_lat: position?.lat ?? null,
        warehouse_lng: position?.lng ?? null,
      };
      await authFetch<ApiSupplierRegistration>(
        `/api/supplier-registrations/${registrationId}/step3`,
        { method: "PATCH", body }
      );

      try {
        const previous = JSON.parse(
          sessionStorage.getItem(SUPPLIER_REGISTRATION_STORAGE_KEY) || "{}"
        );
        sessionStorage.setItem(
          SUPPLIER_REGISTRATION_STORAGE_KEY,
          JSON.stringify({
            ...previous,
            registrationId,
            step3: {
              ...form,
              warehouseLat: position?.lat ?? null,
              warehouseLng: position?.lng ?? null,
            },
          })
        );
      } catch {
        // ادامه جریان بدون ذخیره‌سازی موقت
      }

      router.push("/supplier-register/review");
    } catch (error) {
      setApiError(sellerErrorMessage(error, "ذخیره موقعیت و نشانی انبار ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RegisterShell
      step={3}
      badge="نمونه نمایشی"
      formId="supplier-step3-form"
      prevHref="/supplier-register/legal-status"
      isSubmitting={isSubmitting}
    >
      <form
        id="supplier-step3-form"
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
            title="موقعیت انبار اصلی"
            description="نشانی را روی نقشه جستجو کنید و پین را روی محل دقیق انبار قرار دهید."
          >
            <ProgressBar
              value={progress}
              label="پیشرفت تکمیل موقعیت و نشانی انبار"
              valueLabel={`${toPersianDigits(progress)}٪`}
              className="rounded-[10px] border border-[#F1F3F7] bg-[#FAFBFD] p-3"
            />

            <div className="space-y-1.5 text-right">
              <MapPicker
                position={position}
                onPositionChange={(nextPosition) => {
                  setPosition(nextPosition);
                  setErrors((previous) => ({ ...previous, map: undefined }));
                }}
                onAddressFound={setSuggestedAddress}
              />
              {errors.map && <p className="text-[11px] font-medium text-[#D92D43]">{errors.map}</p>}
            </div>

            <div className="grid grid-cols-1 items-start gap-5 pt-1 sm:grid-cols-2">
              <Select
                id="province"
                label="استان"
                requiredMark
                value={form.province}
                onValueChange={(value) => setField("province", value)}
                options={PROVINCES}
                placeholder="انتخاب کنید"
                error={errors.province}
              />

              <Select
                id="city"
                label="شهر / شهرستان"
                requiredMark
                value={form.city}
                onValueChange={(value) => setField("city", value)}
                options={cityOptions}
                placeholder={form.province ? "انتخاب کنید" : "ابتدا استان را انتخاب کنید"}
                error={errors.city}
                disabled={!form.province}
              />
            </div>

            <Input
              id="address"
              label="نشانی کامل انبار"
              requiredMark
              value={form.address}
              onChange={(event) => setField("address", event.target.value)}
              placeholder="مثلاً شهرک صنعتی شمس‌آباد، بلوار صنعت، خیابان بهارستان، پلاک ۱۲"
              error={errors.address}
              leftElement={
                suggestedAddress ? (
                  <button
                    type="button"
                    onClick={() => setField("address", suggestedAddress)}
                    className="whitespace-nowrap text-[10px] font-semibold text-[#D92D43] hover:underline cursor-pointer"
                  >
                    آدرس نقشه
                  </button>
                ) : undefined
              }
            />

            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
              <Input
                id="warehouseName"
                label="نام انبار"
                requiredMark
                value={form.warehouseName}
                onChange={(event) => setField("warehouseName", event.target.value)}
                placeholder="مثلاً انبار اصلی دانه‌گستر نمونه"
                error={errors.warehouseName}
              />

              <Input
                id="postalCode"
                label="کد پستی انبار"
                requiredMark
                inputMode="numeric"
                value={toPersianDigits(form.postalCode)}
                onChange={(event) => setField("postalCode", clampDigits(event.target.value, 10))}
                placeholder="کد پستی ۱۰ رقمی"
                error={errors.postalCode}
                hint="۱۰ رقم بدون خط تیره"
              />
            </div>

            <div className="flex h-[40px] items-center gap-6 rounded-[8px] border border-[#DFE3EB] bg-[#FAFBFD] px-3.5 text-[11px] text-[#687385]">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#D92D43]" />
                <span>
                  عرض جغرافیایی:{" "}
                  <strong className="font-bold text-[#1D2433]">
                    {position ? formatCoordinate(position.lat) : "—"}
                  </strong>
                </span>
              </span>
              <span>
                طول جغرافیایی:{" "}
                <strong className="font-bold text-[#1D2433]">
                  {position ? formatCoordinate(position.lng) : "—"}
                </strong>
              </span>
            </div>

            <p className="text-right text-[10px] text-[#98A2B3]">
              مختصات نمایشی · مبنای محاسبه خودکار هزینه ارسال پس از ثبت انبار
            </p>
          </RegisterSection>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <ChecklistCard
            title="مبدأ ارسال سفارش‌ها"
            description="نقطه انبار اصلی را انتخاب کنید تا مسافت و هزینه حمل سفارش‌ها بر اساس مبدأ درست محاسبه شود."
            items={checklist}
          />

          <InfoNote title="اطلاعات این فرم نمونه است">
            نام‌ها، شناسه‌ها و مدارک صرفاً نمایشی هستند و به هویت واقعی اشاره ندارند.
          </InfoNote>
        </aside>
      </form>
    </RegisterShell>
  );
}
