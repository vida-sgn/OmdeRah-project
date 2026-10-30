// components/register/RegisterShell.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/ui/Logo";
import SupplierSteps from "@/components/SupplierSteps";
import { site, totalSupplierSteps } from "@/lib/site";
import { toPersianDigits } from "@/lib/format";

interface RegisterShellProps {
  step: number;
  title?: string;
  description?: string;
  badge?: string;
  children: React.ReactNode;
  /** شناسه فرم داخل صفحه؛ دکمه ادامه با همین شناسه فرم را سابمیت می‌کند */
  formId?: string;
  nextLabel?: string;
  prevHref?: string;
  isSubmitting?: boolean;
  hideNext?: boolean;
  footerHint?: string;
  allStepsCompleted?: boolean;
}

/** قالب مشترک چهار مرحله ثبت‌نام تأمین‌کننده: هدر، عنوان، استپر، محتوا و نوار پایین */
export default function RegisterShell({
  step,
  title = "ثبت‌نام و احراز هویت تأمین‌کننده",
  description = "اطلاعات کسب‌وکار، مدارک و انبار خود را در چهار مرحله تکمیل کنید.",
  badge,
  children,
  formId,
  nextLabel = "ادامه",
  prevHref,
  isSubmitting = false,
  hideNext = false,
  footerHint = "ارسال نهایی پس از بازبینی اطلاعات انجام می‌شود.",
  allStepsCompleted = false,
}: RegisterShellProps) {
  return (
    <div className="flex min-h-screen w-full flex-col justify-between bg-[#F7F8FA]" dir="rtl">
      <header className="w-full border-b border-[#DFE3EB] bg-white">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <span aria-hidden="true" className="h-4 w-[1px] bg-[#DFE3EB]" />
            <span className="text-[12px] font-medium text-[#687385]">ثبت‌نام تأمین‌کننده</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-[11px] text-[#687385] sm:inline-block">
              پشتیبانی: {site.phone}
            </span>
            <Link
              href="/"
              className="flex h-[34px] items-center gap-1.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 text-[12px] font-semibold text-[#1D2433] transition-colors hover:border-[#1D2433]"
            >
              <span>بازگشت به بازار</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1140px] flex-1 space-y-5 px-6 py-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1 text-right">
            <h1 className="text-[22px] font-bold text-[#1D2433]">{title}</h1>
            <p className="text-[12px] text-[#687385]">{description}</p>
          </div>

          {badge && (
            <span className="shrink-0 self-start rounded-full border border-[#DFE3EB] bg-white px-3 py-1 text-[11px] font-medium text-[#687385] sm:self-auto">
              {badge}
            </span>
          )}
        </div>

        <SupplierSteps currentStep={step} allCompleted={allStepsCompleted} />

        {children}
      </main>

      <footer className="mt-6 w-full border-t border-[#DFE3EB] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5 text-right">
            <div className="text-[12px] font-bold text-[#1D2433]">
              مرحله {toPersianDigits(step)} از {toPersianDigits(totalSupplierSteps)}
            </div>
            <div className="text-[11px] text-[#687385]">{footerHint}</div>
          </div>

          {!hideNext && (
            <div className="flex items-center gap-2.5">
              {prevHref && (
                <Link
                  href={prevHref}
                  className="flex h-[42px] items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-white px-6 text-[13px] font-bold text-[#1D2433] transition-colors hover:border-[#1D2433]"
                >
                  قبلی
                </Link>
              )}

              <button
                type="submit"
                form={formId}
                disabled={isSubmitting}
                className="flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#D92D43] px-8 text-[13px] font-bold text-white transition-colors hover:bg-[#BC2338] disabled:cursor-not-allowed disabled:bg-[#F5B7B1]"
              >
                {isSubmitting ? (
                  <span>در حال بررسی...</span>
                ) : (
                  <>
                    <span>{nextLabel}</span>
                    <ArrowLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
