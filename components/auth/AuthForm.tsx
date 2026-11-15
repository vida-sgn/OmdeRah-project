// components/auth/AuthForm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Tabs from "@/components/ui/Tabs";
import {
  apiErrorMessage,
  postJSON,
  setToken,
  type AccountRole,
  type SendOtpResponse,
  type VerifyOtpResponse,
} from "@/lib/api";
import { isValidMobile, onlyDigits, toEnglishDigits, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

/** تب‌های فرم؛ «supplier» نام نمایشی تب است و API آن را به seller تبدیل می‌کند */
export type AuthRole = "buyer" | "supplier";

interface AuthFormProps {
  defaultRole?: AuthRole;
  showRoleTabs?: boolean;
  /** نقش نهایی حساب از پاسخ API می‌آید: buyer یا seller */
  onSuccess: (role: AccountRole) => void;
  className?: string;
}

const OTP_LENGTH = 4;
const RESEND_SECONDS = 120;

const normalizePhone = (phone: string): string => onlyDigits(phone).replace(/^0+/, "");

/** کد آزمایشی فقط در کنسول مرورگر و فقط در محیط توسعه ثبت می‌شود؛ در UI نمایش داده نمی‌شود */
const logDevCode = (code: string) => {
  if (process.env.NODE_ENV === "production") return;
  // TODO: با اتصال سرویس پیامک واقعی، dev_code از پاسخ send-otp حذف و این لاگ پاک شود.
  console.info("[omderah] dev OTP code:", code);
};

/** فرم مشترک ورود/ثبت‌نام با شماره همراه و کد یک‌بارمصرف؛ هم در مودال و هم در صفحه ورود */
export default function AuthForm({
  defaultRole = "buyer",
  showRoleTabs = true,
  onSuccess,
  className,
}: AuthFormProps) {
  const [role, setRole] = useState<AuthRole>(defaultRole);
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpValues, setOtpValues] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canResend = timer <= 0;

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === 2) {
      const id = window.setTimeout(() => otpRefs.current[0]?.focus(), 100);
      return () => window.clearTimeout(id);
    }
  }, [step]);

  // شمارش معکوس ارسال مجدد کد
  useEffect(() => {
    if (step !== 2 || timer <= 0) return;
    const id = window.setTimeout(() => setTimer((current) => current - 1), 1000);
    return () => window.clearTimeout(id);
  }, [step, timer]);

  const formattedPhone = toPersianDigits(`+98 ${normalizePhone(phone)}`);
  const formattedTimer = toPersianDigits(
    `${Math.floor(timer / 60)
      .toString()
      .padStart(2, "0")}:${(timer % 60).toString().padStart(2, "0")}`
  );

  const handleSendCode = async () => {
    setPhoneError("");
    const normalized = normalizePhone(phone);

    if (!normalized) {
      setPhoneError("لطفاً شماره همراه را وارد کنید.");
      return;
    }
    if (!isValidMobile(normalized)) {
      setPhoneError("شماره همراه نامعتبر است. (مثال: ۹۱۲۳۴۵۶۷۸۹)");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await postJSON<SendOtpResponse>("/api/auth/send-otp", {
        phone: normalized,
        role,
      });
      logDevCode(response.dev_code);
      setStep(2);
      setTimer(response.expires_in_seconds > 0 ? response.expires_in_seconds : RESEND_SECONDS);
    } catch (error) {
      setPhoneError(apiErrorMessage(error, "ارسال کد تأیید ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    setOtpError("");
    const cleaned = toEnglishDigits(value).replace(/\D/g, "").slice(-1);
    if (!cleaned) {
      setOtpValues((current) => current.map((digit, i) => (i === index ? "" : digit)));
      return;
    }

    setOtpValues((current) => current.map((digit, i) => (i === index ? cleaned : digit)));
    if (index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (event.key === "Enter" && otpValues.every(Boolean)) {
      handleVerifyOtp();
    }
  };

  const handleOtpPaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = toEnglishDigits(event.clipboardData.getData("text"))
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array(OTP_LENGTH)
      .fill("")
      .map((_, index) => pasted[index] ?? "");
    setOtpValues(next);
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleVerifyOtp = async () => {
    if (otpValues.some((digit) => !digit)) {
      setOtpError(`لطفاً کد ${toPersianDigits(OTP_LENGTH)} رقمی را کامل وارد کنید.`);
      return;
    }

    setOtpError("");
    setIsSubmitting(true);
    try {
      const response = await postJSON<VerifyOtpResponse>("/api/auth/verify-otp", {
        phone: normalizePhone(phone),
        code: otpValues.join(""),
      });
      setToken(response.token);
      onSuccess(response.user.role);
    } catch (error) {
      setOtpError(apiErrorMessage(error, "تأیید کد ممکن نشد؛ دوباره تلاش کنید."));
      setOtpValues(Array(OTP_LENGTH).fill(""));
      otpRefs.current[0]?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setOtpValues(Array(OTP_LENGTH).fill(""));
    setOtpError("");
    setIsSubmitting(true);
    try {
      const response = await postJSON<SendOtpResponse>("/api/auth/send-otp", {
        phone: normalizePhone(phone),
        role,
      });
      logDevCode(response.dev_code);
      setTimer(response.expires_in_seconds > 0 ? response.expires_in_seconds : RESEND_SECONDS);
    } catch (error) {
      setOtpError(apiErrorMessage(error, "ارسال مجدد کد ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSubmitting(false);
      otpRefs.current[0]?.focus();
    }
  };

  const goBackToPhone = () => {
    setStep(1);
    setOtpValues(Array(OTP_LENGTH).fill(""));
    setOtpError("");
    setTimer(RESEND_SECONDS);
  };

  return (
    <div className={cn("space-y-6", className)}>
      {showRoleTabs && (
        <Tabs
          ariaLabel="نوع حساب"
          fullWidth
          value={role}
          onChange={setRole}
          items={[
            { id: "buyer", label: "خریدار عمده" },
            { id: "supplier", label: "تأمین‌کننده" },
          ]}
        />
      )}

      {step === 1 ? (
        <div className="space-y-5">
          <div className="space-y-2 text-center">
            <h2 className="text-[17px] font-bold text-[#1D2433]">ورود یا ثبت‌نام</h2>
            <p className="text-[12px] text-[#687385]">
              {role === "buyer"
                ? "برای شروع خرید عمده، شماره همراه خود را وارد کنید."
                : "برای ورود به پنل تأمین‌کنندگان، شماره همراه خود را وارد کنید."}
            </p>
          </div>

          <div className="space-y-1">
            <Input
              ref={phoneInputRef}
              id="auth-phone"
              label="شماره همراه"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              value={phone}
              onChange={(event) => {
                setPhone(onlyDigits(event.target.value).slice(0, 11));
                setPhoneError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSendCode();
              }}
              placeholder="۹۱۲۳۴۵۶۷۸۹"
              autoComplete="tel"
              error={phoneError}
              hint="شماره را با یا بدون صفر اول وارد کنید؛ کد ورود پیامک می‌شود."
              className="text-left text-[15px] font-bold tracking-wider"
              leftElement={
                <span dir="ltr" className="text-[13px] font-bold text-[#1D2433]">
                  +98
                </span>
              }
            />
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="در حال ارسال..."
            onClick={handleSendCode}
          >
            دریافت کد تأیید
          </Button>

          <p className="text-center text-[11px] text-[#687385]">
            با ادامه،{" "}
            <span className="cursor-pointer font-semibold text-[#D92D43] hover:underline">
              قوانین و حریم خصوصی
            </span>{" "}
            عمده‌راه را می‌پذیرید.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2 text-center">
            <h2 className="text-[17px] font-bold text-[#1D2433]">کد تأیید را وارد کنید</h2>
            <p className="text-[12px] text-[#687385]">
              کد {toPersianDigits(OTP_LENGTH)} رقمی پیامک‌شده را وارد کنید.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-[11px] text-[#687385]">ارسال به</span>
              <span dir="ltr" className="text-[13px] font-bold text-[#1D2433]">
                {formattedPhone}
              </span>
              <button
                type="button"
                onClick={goBackToPhone}
                className="flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#DFE3EB] bg-[#F7F8FA] px-2.5 py-1 text-[11px] font-semibold text-[#D92D43] transition-colors hover:border-[#D92D43] hover:bg-[#FFF0F2]"
              >
                <ArrowRight className="h-3 w-3" />
                ویرایش شماره
              </button>
            </div>
          </div>

          <div dir="ltr" className="flex items-center justify-center gap-3 py-1">
            {otpValues.map((value, index) => (
              <input
                key={index}
                ref={(element) => {
                  otpRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                aria-label={`رقم ${toPersianDigits(index + 1)} کد تأیید`}
                value={toPersianDigits(value)}
                onChange={(event) => handleOtpChange(index, event.target.value)}
                onKeyDown={(event) => handleOtpKeyDown(index, event)}
                onPaste={index === 0 ? handleOtpPaste : undefined}
                onFocus={(event) => event.target.select()}
                className={`h-[52px] w-[52px] rounded-[10px] border bg-white text-center text-[20px] font-bold text-[#1D2433] transition-all focus:outline-none ${
                  otpError
                    ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
                    : value
                      ? "border-[#D92D43] ring-1 ring-[#D92D43]"
                      : "border-[#DFE3EB] focus:border-[#D92D43] focus:ring-1 focus:ring-[#D92D43]"
                }`}
              />
            ))}
          </div>

          <p
            className={cn(
              "text-center text-[11px]",
              otpError ? "font-medium text-[#D92D43]" : "text-[#98A2B3]"
            )}
          >
            {otpError || "کد را از چپ به راست وارد کنید."}
          </p>

          <div className="flex items-center justify-between gap-2 px-1 text-[12px] text-[#687385]">
            <div className="flex items-center gap-1.5 font-medium">
              {canResend ? (
                <span className="font-semibold text-[#169B62]">آماده ارسال مجدد</span>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  <span>تا ارسال مجدد</span>
                  <span dir="ltr" className="font-bold text-[#1D2433]">
                    {formattedTimer}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend}
              className={`rounded-[8px] border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                canResend
                  ? "cursor-pointer border-[#D92D43] bg-[#FFF0F2] text-[#D92D43] hover:bg-[#FFE4E8]"
                  : "cursor-not-allowed border-[#DFE3EB] bg-[#F7F8FA] text-[#98A2B3]"
              }`}
            >
              ارسال مجدد کد
            </button>
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="در حال تأیید..."
            disabled={otpValues.some((digit) => !digit)}
            onClick={handleVerifyOtp}
          >
            تأیید و ورود به حساب
          </Button>
        </div>
      )}

      <div className="flex items-center justify-center gap-2" aria-hidden="true">
        {[1, 2].map((dot) => (
          <span
            key={dot}
            className={cn(
              "h-2 w-2 rounded-full transition-colors",
              step === dot ? "bg-[#D92D43]" : "bg-[#DFE3EB]"
            )}
          />
        ))}
      </div>
    </div>
  );
}
