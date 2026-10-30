// components/SupplierSteps.tsx
import Link from "next/link";
import { Check } from "lucide-react";
import { supplierSteps, totalSupplierSteps } from "@/lib/site";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

interface SupplierStepsProps {
  currentStep: number;
  /** بعد از ارسال نهایی همه مرحله‌ها تکمیل‌شده نمایش داده می‌شوند */
  allCompleted?: boolean;
  className?: string;
}

/** استپر چهارمرحله‌ای ثبت‌نام تأمین‌کننده؛ تنها نسخه مورد استفاده در هر چهار صفحه */
export default function SupplierSteps({
  currentStep,
  allCompleted = false,
  className,
}: SupplierStepsProps) {
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-4",
        className
      )}
    >
      <ol className="flex min-w-[640px] items-center justify-between">
        {supplierSteps.map((step, index) => {
          const isActive = !allCompleted && step.id === currentStep;
          const isDone = allCompleted || step.id < currentStep;
          const canNavigate = !allCompleted && step.id < currentStep;
          const subLabel = isActive ? "مرحله جاری" : isDone ? "تکمیل‌شده" : "در ادامه";

          const label = (
            <>
              <span
                className={cn(
                  "text-[12px] font-bold whitespace-nowrap",
                  isActive
                    ? "text-[#D92D43]"
                    : isDone
                      ? "text-[#1D2433]"
                      : "text-[#687385]"
                )}
              >
                {step.label}
              </span>
              <span className="text-[10px] text-[#98A2B3]">{subLabel}</span>
            </>
          );

          return (
            <li
              key={step.id}
              className={cn(
                "flex items-center",
                index < totalSupplierSteps - 1 ? "flex-1" : "shrink-0"
              )}
            >
              <div className="flex shrink-0 items-center gap-2.5">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold transition-colors",
                    isActive
                      ? "bg-[#D92D43] text-white"
                      : isDone
                        ? "bg-[#344054] text-white"
                        : "border border-[#DFE3EB] bg-[#F7F8FA] text-[#687385]"
                  )}
                  aria-current={isActive ? "step" : undefined}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : toPersianDigits(step.id)}
                </span>

                {canNavigate ? (
                  <Link
                    href={step.href}
                    className="flex flex-col gap-0.5 text-right leading-tight hover:opacity-80"
                  >
                    {label}
                  </Link>
                ) : (
                  <span className="flex flex-col gap-0.5 text-right leading-tight">{label}</span>
                )}
              </div>

              {index < totalSupplierSteps - 1 && (
                <span
                  className={cn(
                    "mx-5 h-[1px] flex-1",
                    isDone ? "bg-[#344054]" : "bg-[#DFE3EB]"
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
