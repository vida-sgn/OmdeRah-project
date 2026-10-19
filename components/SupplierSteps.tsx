// components/SupplierSteps.tsx
import { Check } from "lucide-react";

const toPersianDigits = (str: string | number): string =>
  String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const STEPS = [
  { id: 1, label: "اطلاعات واقعی" },
  { id: 2, label: "وضعیت حقوقی" },
  { id: 3, label: "بررسی" },
  { id: 4, label: "تأیید و ارسال" },
];

export default function SupplierSteps({ currentStep }: { currentStep: number }) {
  return (
    <div className="bg-white rounded-[16px] border border-[#DFE3EB] px-5 sm:px-8 py-5 shadow-xs overflow-x-auto">
      <div className="flex items-center min-w-[560px]">
        {STEPS.map((step, index) => {
          const isActive = step.id === currentStep;
          const isDone = step.id < currentStep;
          return (
            <div
              key={step.id}
              className={`flex items-center ${index < STEPS.length - 1 ? "flex-1" : "shrink-0"}`}
            >
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-bold transition-colors ${
                    isActive
                      ? "bg-[#D92D43] text-white shadow-xs"
                      : isDone
                        ? "bg-[#ECFDF3] text-[#169B62]"
                        : "bg-[#F1F3F7] text-[#98A2B3]"
                  }`}
                >
                  {isDone ? (
                    <Check className="w-4 h-4" strokeWidth={3} />
                  ) : (
                    toPersianDigits(step.id)
                  )}
                </span>
                <span
                  className={`text-[12px] font-bold whitespace-nowrap ${
                    isActive ? "text-[#D92D43]" : isDone ? "text-[#169B62]" : "text-[#98A2B3]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <span
                  className={`flex-1 h-[2px] mx-4 rounded-full ${isDone ? "bg-[#169B62]" : "bg-[#F1F3F7]"}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}