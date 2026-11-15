// app/(auth)/supplier-register/legal-status/page.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ChecklistCard from "@/components/register/ChecklistCard";
import DocumentUpload, {
  describeDocument,
  validateDocument,
  type UploadedDoc,
} from "@/components/register/DocumentUpload";
import InfoNote from "@/components/register/InfoNote";
import RegisterSection from "@/components/register/RegisterSection";
import RegisterShell from "@/components/register/RegisterShell";
import Input from "@/components/ui/Input";
import ProgressBar from "@/components/ui/ProgressBar";
import { clampDigits, isValidNationalCode, toPersianDigits } from "@/lib/format";
import {
  authFetch,
  authUpload,
  resolveRegistrationId,
  sellerErrorMessage,
  SUPPLIER_REGISTRATION_STORAGE_KEY,
  type ApiRegistrationDocType,
  type ApiRegistrationDocument,
  type ApiSupplierRegistration,
} from "@/lib/api";

/** بارگذاری یک مدرک؛ هر فراخوانی یک فایل و جایگاه آن را می‌فرستد */
const uploadDocument = async (
  registrationId: number,
  file: File,
  docType: ApiRegistrationDocType
): Promise<ApiRegistrationDocument> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("doc_type", docType);

  return authUpload<ApiRegistrationDocument>(
    `/api/supplier-registrations/${registrationId}/documents`,
    formData
  );
};

export default function LegalStatusPage() {
  const router = useRouter();
  const [licenseDoc, setLicenseDoc] = useState<UploadedDoc | null>(null);
  const [idCardDoc, setIdCardDoc] = useState<UploadedDoc | null>(null);
  // فایل خام برای بارگذاری multipart؛ UploadedDoc فقط برای نمایش است
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [ownerName, setOwnerName] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [errors, setErrors] = useState<{
    license?: string;
    idcard?: string;
    name?: string;
    nationalCode?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const progress = useMemo(() => {
    const steps = [
      Boolean(licenseDoc),
      Boolean(idCardDoc),
      ownerName.trim().length >= 3,
      nationalCode.length === 10,
    ];
    return Math.round((steps.filter(Boolean).length / steps.length) * 100);
  }, [licenseDoc, idCardDoc, ownerName, nationalCode]);

  const checklist = useMemo(
    () => [
      { text: "تمام گوشه‌های مدرک در تصویر باشد.", done: Boolean(licenseDoc && idCardDoc) },
      { text: "تصاویر واضح و بدون بازتاب نور باشند.", done: Boolean(licenseDoc && idCardDoc) },
      { text: "مجوز معتبر و متعلق به کسب‌وکار باشد.", done: Boolean(licenseDoc) },
      {
        text: "اطلاعات صاحب مدرک دقیقاً مطابق کارت ملی باشد.",
        done: isValidNationalCode(nationalCode) && ownerName.trim().length >= 3,
      },
    ],
    [licenseDoc, idCardDoc, ownerName, nationalCode]
  );

  const handleSelectFile = (slot: "license" | "idcard", file: File) => {
    const error = validateDocument(file);
    if (error) {
      setErrors((previous) => ({ ...previous, [slot]: error }));
      return;
    }

    setErrors((previous) => ({ ...previous, [slot]: undefined }));
    const doc = describeDocument(file);

    if (slot === "license") {
      setLicenseDoc(doc);
      setLicenseFile(file);
    } else {
      setIdCardDoc(doc);
      setIdCardFile(file);
    }
  };

  const handleClearFile = (slot: "license" | "idcard") => {
    if (slot === "license") {
      setLicenseDoc(null);
      setLicenseFile(null);
    } else {
      setIdCardDoc(null);
      setIdCardFile(null);
    }
    setErrors((previous) => ({ ...previous, [slot]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors: typeof errors = {};
    if (!licenseDoc) nextErrors.license = "بارگذاری مجوز رسمی کسب‌وکار الزامی است.";
    if (!idCardDoc) nextErrors.idcard = "بارگذاری تصویر کارت ملی نماینده الزامی است.";
    if (ownerName.trim().length < 3) nextErrors.name = "نام نماینده را کامل وارد کنید.";
    if (!isValidNationalCode(nationalCode))
      nextErrors.nationalCode = "کد ملی ۱۰ رقمی معتبر وارد کنید.";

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

      // PATCH کل مرحله ۲ را جایگزین می‌کند؛ فایل‌ها جداگانه بارگذاری می‌شوند
      await authFetch<ApiSupplierRegistration>(
        `/api/supplier-registrations/${registrationId}/step2`,
        {
          method: "PATCH",
          body: { owner_name: ownerName.trim(), owner_national_code: nationalCode },
        }
      );

      if (licenseFile) await uploadDocument(registrationId, licenseFile, "business_license");
      if (idCardFile) await uploadDocument(registrationId, idCardFile, "national_id_card");

      try {
        const previous = JSON.parse(
          sessionStorage.getItem(SUPPLIER_REGISTRATION_STORAGE_KEY) || "{}"
        );
        sessionStorage.setItem(
          SUPPLIER_REGISTRATION_STORAGE_KEY,
          JSON.stringify({
            ...previous,
            registrationId,
            step2: {
              ownerName,
              ownerNationalId: nationalCode,
              licenseFileName: licenseDoc?.title ?? "",
              licenseFileSub: licenseDoc?.subtitle ?? "",
              idCardFileName: idCardDoc?.title ?? "",
              idCardFileSub: idCardDoc?.subtitle ?? "",
            },
          })
        );
      } catch {
        // ادامه جریان بدون ذخیره‌سازی موقت
      }

      router.push("/supplier-register/address");
    } catch (error) {
      setApiError(
        sellerErrorMessage(error, "ذخیره مدارک و اطلاعات نماینده ممکن نشد؛ دوباره تلاش کنید.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RegisterShell
      step={2}
      formId="supplier-step2-form"
      prevHref="/supplier-register"
      isSubmitting={isSubmitting}
    >
      <form
        id="supplier-step2-form"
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
            title="مجوزها و احراز هویت"
            description="مدارک خود را جهت تطبیق و بررسی بارگذاری کنید."
          >
            <ProgressBar
              value={progress}
              label="پیشرفت تکمیل مدارک و اطلاعات این مرحله"
              valueLabel={`${toPersianDigits(progress)}٪`}
              className="rounded-[10px] border border-[#F1F3F7] bg-[#FAFBFD] p-3"
            />

            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
              <DocumentUpload
                title="مجوز رسمی کسب‌وکار"
                helperText="پروانه کسب یا مجوز فعالیت معتبر را بارگذاری کنید."
                doc={licenseDoc}
                iconType="license"
                error={errors.license}
                onSelectFile={(file) => handleSelectFile("license", file)}
                onClear={() => handleClearFile("license")}
              />

              <DocumentUpload
                title="کارت ملی نماینده"
                helperText="روی کارت و پشت کارت را در یک فایل قرار دهید."
                doc={idCardDoc}
                iconType="idcard"
                error={errors.idcard}
                onSelectFile={(file) => handleSelectFile("idcard", file)}
                onClear={() => handleClearFile("idcard")}
              />
            </div>
          </RegisterSection>

          <RegisterSection title="مشخصات صاحب مدرک">
            <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
              <Input
                id="ownerName"
                label="نام نماینده مطابق کارت ملی"
                requiredMark
                value={ownerName}
                onChange={(event) => {
                  setOwnerName(event.target.value);
                  setErrors((previous) => ({ ...previous, name: undefined }));
                }}
                placeholder="مثلاً حسین رضایی"
                error={errors.name}
              />

              <Input
                id="nationalCode"
                label="کد ملی نماینده"
                requiredMark
                inputMode="numeric"
                value={toPersianDigits(nationalCode)}
                onChange={(event) => {
                  setNationalCode(clampDigits(event.target.value, 10));
                  setErrors((previous) => ({ ...previous, nationalCode: undefined }));
                }}
                placeholder="کد ملی ۱۰ رقمی"
                error={errors.nationalCode}
                hint="۱۰ رقم بدون خط تیره"
              />
            </div>
          </RegisterSection>

          <InfoNote tone="privacy" title="مدارک شما عمومی نمی‌شوند">
            مدارک فقط برای بررسی هویت در اختیار تیم مجاز عمده‌راه قرار می‌گیرند و در صفحه فروشگاه
            نمایش داده نمی‌شوند.
          </InfoNote>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <ChecklistCard
            title="مدارک خوانا، بررسی دقیق‌تر"
            description="مجوز رسمی کسب‌وکار و تصاویر کارت ملی نماینده را اضافه کنید. انتخاب فایل به معنای تأیید هویت نیست."
            items={checklist}
          />
        </aside>
      </form>
    </RegisterShell>
  );
}
