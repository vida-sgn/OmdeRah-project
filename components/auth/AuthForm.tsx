// components/auth/AuthForm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Clock, Eye, EyeOff, KeyRound, Smartphone } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Tabs from "@/components/ui/Tabs";
import {
  ApiError,
  apiErrorMessage,
  postJSON,
  setToken,
  type AccountRole,
  type AuthMessageResponse,
  type SendOtpResponse,
  type VerifyOtpResponse,
} from "@/lib/api";
import { isValidMobile, onlyDigits, toEnglishDigits, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

/** تب‌های فرم؛ «supplier» نام نمایشی تب است و API آن را به seller تبدیل می‌کند */
export type AuthRole = "buyer" | "supplier";
export type AuthMode = "otp" | "password" | "forgot";

interface AuthFormProps {
  defaultRole?: AuthRole;
  showRoleTabs?: boolean;
  initialMode?: AuthMode;
  initialResetToken?: string;
  /** نقش نهایی حساب از پاسخ API می‌آید: buyer، seller یا admin */
  onSuccess: (role: AccountRole) => void;
  className?: string;
}

const OTP_LENGTH = 4;
const RESEND_SECONDS = 120;
const MIN_PASSWORD_LENGTH = 8;

const normalizePhone = (phone: string): string => onlyDigits(phone).replace(/^0+/, "");

/** کد آزمایشی فقط در کنسول مرورگر و فقط در محیط توسعه ثبت می‌شود؛ در UI نمایش داده نمی‌شود */
const logDevCode = (code?: string) => {
  if (!code || process.env.NODE_ENV === "production") return;
  console.info("[omderah] dev OTP code:", code);
};

/** فرم مشترک ورود/ثبت‌نام با کد یک‌بارمصرف، رمز عبور و بازیابی رمز */
export default function AuthForm({
  defaultRole = "buyer",
  showRoleTabs = true,
  initialMode = "otp",
  initialResetToken = "",
  onSuccess,
  className,
}: AuthFormProps) {
  const [role, setRole] = useState<AuthRole>(defaultRole);
  const [mode, setMode] = useState<AuthMode>(initialMode);

  // OTP state
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpValues, setOtpValues] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(RESEND_SECONDS);

  // Password login state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Forgot / reset password state
  const [forgotStep, setForgotStep] = useState<1 | 2>(initialResetToken ? 2 : 1);
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotNotice, setForgotNotice] = useState("");
  const [resetToken, setResetToken] = useState(initialResetToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const canResend = timer <= 0;

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === "otp" && step === 2) {
      const id = window.setTimeout(() => otpRefs.current[0]?.focus(), 100);
      return () => window.clearTimeout(id);
    }
  }, [mode, step]);

  // شمارش معکوس ارسال مجدد کد
  useEffect(() => {
    if (mode !== "otp" || step !== 2 || timer <= 0) return;
    const id = window.setTimeout(() => setTimer((current) => current - 1), 1000);
    return () => window.clearTimeout(id);
  }, [mode, step, timer]);

  const formattedPhone = toPersianDigits(`+98 ${normalizePhone(phone)}`);
  const formattedTimer = toPersianDigits(
    `${Math.floor(timer / 60)
      .toString()
      .padStart(2, "0")}:${(timer % 60).toString().padStart(2, "0")}`
  );

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPhoneError("");
    setOtpError("");
    setPasswordError("");
    setForgotError("");
    setResetSuccess(false);
  };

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

  const handlePasswordLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError("");

    const trimmedId = toEnglishDigits(identifier).trim();
    if (!trimmedId) {
      setPasswordError("لطفاً شماره همراه یا ایمیل خود را وارد کنید.");
      return;
    }
    if (!password) {
      setPasswordError("لطفاً رمز عبور را وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await postJSON<VerifyOtpResponse>("/api/auth/login", {
        identifier: trimmedId,
        password,
      });
      setToken(response.token);
      onSuccess(response.user.role);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setPasswordError("شماره همراه/ایمیل یا رمز عبور نادرست است.");
      } else if (error instanceof ApiError && error.status === 403) {
        setPasswordError("حساب کاربری شما مسدود شده است.");
      } else {
        setPasswordError(apiErrorMessage(error, "شماره همراه/ایمیل یا رمز عبور نادرست است."));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setForgotError("");
    setForgotNotice("");

    const trimmed = toEnglishDigits(forgotIdentifier).trim();
    if (!trimmed) {
      setForgotError("لطفاً ایمیل یا شماره همراه خود را وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    try {
      await postJSON<AuthMessageResponse>("/api/auth/forgot-password", {
        identifier: trimmed,
      });
      setForgotNotice(
        "اگر حسابی با این مشخصات ثبت شده باشد، دستورالعمل و توکن بازیابی رمز عبور ارسال شد."
      );
      setForgotStep(2);
    } catch (error) {
      setForgotError(apiErrorMessage(error, "درخواست بازیابی رمز عبور انجام نشد."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setForgotError("");

    const trimmedToken = resetToken.trim();
    if (!trimmedToken) {
      setForgotError("لطفاً توکن بازیابی ارسال‌شده را وارد کنید.");
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setForgotError(`رمز عبور جدید باید حداقل ${toPersianDigits(MIN_PASSWORD_LENGTH)} کاراکتر باشد.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError("تکرار رمز عبور جدید با آن مطابقت ندارد.");
      return;
    }

    setIsSubmitting(true);
    try {
      await postJSON<AuthMessageResponse>("/api/auth/reset-password", {
        token: trimmedToken,
        new_password: newPassword,
      });
      setResetSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");
    } catch (error) {
      setForgotError(apiErrorMessage(error, "توکن بازیابی نامعتبر یا منقضی شده است."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {showRoleTabs && mode === "otp" && step === 1 && (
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

      {mode !== "forgot" && step === 1 && (
        <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] p-1">
          <button
            type="button"
            onClick={() => switchMode("otp")}
            className={cn(
              "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-semibold transition-colors",
              mode === "otp"
                ? "bg-white text-[#1D2433] shadow-xs"
                : "text-[#687385] hover:text-[#1D2433]"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>کد یک‌بارمصرف</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode("password")}
            className={cn(
              "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] text-[12px] font-semibold transition-colors",
              mode === "password"
                ? "bg-white text-[#1D2433] shadow-xs"
                : "text-[#687385] hover:text-[#1D2433]"
            )}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>ورود با رمز عبور</span>
          </button>
        </div>
      )}

      {mode === "otp" && (
        <>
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
        </>
      )}

      {mode === "password" && (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div className="space-y-1.5 text-center">
            <h2 className="text-[17px] font-bold text-[#1D2433]">ورود با رمز عبور</h2>
            <p className="text-[12px] text-[#687385]">
              شماره همراه یا ایمیل ثبت‌شده به‌همراه رمز عبور خود را وارد کنید.
            </p>
          </div>

          <Input
            id="auth-identifier"
            label="شماره همراه یا ایمیل"
            type="text"
            dir="ltr"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              setPasswordError("");
            }}
            placeholder="09123456789 یا name@company.ir"
            autoComplete="username"
            className="text-left"
          />

          <Input
            id="auth-password"
            label="رمز عبور"
            type={showPassword ? "text" : "password"}
            dir="ltr"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setPasswordError("");
            }}
            placeholder="••••••••"
            autoComplete="current-password"
            error={passwordError}
            className="text-left"
            leftElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                className="cursor-pointer text-[#687385] hover:text-[#1D2433]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setForgotStep(1);
                setForgotNotice("");
                switchMode("forgot");
              }}
              className="cursor-pointer text-[12px] font-semibold text-[#D92D43] hover:underline"
            >
              فراموشی رمز عبور
            </button>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            loadingText="در حال ورود..."
          >
            ورود به حساب
          </Button>
        </form>
      )}

      {mode === "forgot" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => switchMode("password")}
              className="flex cursor-pointer items-center gap-1 text-[12px] font-semibold text-[#687385] hover:text-[#1D2433]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              بازگشت به ورود
            </button>
            <span className="text-[11px] text-[#687385]">بازیابی رمز عبور</span>
          </div>

          {resetSuccess ? (
            <div className="space-y-4 rounded-[12px] border border-[#ABEFC6] bg-[#ECFDF3] p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#169B62]" />
              <div className="space-y-1">
                <h3 className="text-[15px] font-bold text-[#1D2433]">
                  رمز عبور با موفقیت تغییر کرد
                </h3>
                <p className="text-[12px] text-[#475467]">
                  اکنون می‌توانید با رمز عبور جدید وارد حساب کاربری خود شوید.
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                size="md"
                fullWidth
                onClick={() => switchMode("password")}
              >
                ورود با رمز عبور جدید
              </Button>
            </div>
          ) : forgotStep === 1 ? (
            <form onSubmit={handleForgotRequest} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <h2 className="text-[17px] font-bold text-[#1D2433]">فراموشی رمز عبور</h2>
                <p className="text-[12px] text-[#687385]">
                  ایمیل یا شماره همراه خود را وارد کنید تا لینک و توکن بازیابی ارسال شود.
                </p>
              </div>

              <Input
                id="forgot-identifier"
                label="ایمیل یا شماره همراه"
                type="text"
                dir="ltr"
                value={forgotIdentifier}
                onChange={(event) => {
                  setForgotIdentifier(event.target.value);
                  setForgotError("");
                }}
                placeholder="name@company.ir یا 09123456789"
                error={forgotError}
                className="text-left"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                loadingText="در حال ارسال..."
              >
                ارسال لینک بازیابی
              </Button>

              <button
                type="button"
                onClick={() => {
                  setForgotError("");
                  setForgotStep(2);
                }}
                className="w-full cursor-pointer text-center text-[11px] font-medium text-[#687385] hover:text-[#1D2433]"
              >
                توکن بازیابی دارید؟ ثبت رمز جدید
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <h2 className="text-[17px] font-bold text-[#1D2433]">تعیین رمز عبور جدید</h2>
                <p className="text-[12px] text-[#687385]">
                  توکن بازیابی ارسال‌شده و رمز عبور جدید (حداقل ۸ کاراکتر) را وارد کنید.
                </p>
              </div>

              {forgotNotice && (
                <div className="rounded-[10px] border border-[#B2DDFF] bg-[#EFF8FF] px-3.5 py-2.5 text-[12px] leading-5 text-[#175CD3]">
                  {forgotNotice}
                </div>
              )}

              <Input
                id="reset-token"
                label="توکن بازیابی"
                type="text"
                dir="ltr"
                value={resetToken}
                onChange={(event) => {
                  setResetToken(event.target.value);
                  setForgotError("");
                }}
                placeholder="توکن ارسال‌شده به ایمیل یا پیامک"
                className="text-left text-[12px]"
              />

              <Input
                id="reset-new-password"
                label="رمز عبور جدید"
                type="password"
                dir="ltr"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setForgotError("");
                }}
                placeholder="حداقل ۸ کاراکتر"
                autoComplete="new-password"
                className="text-left"
              />

              <Input
                id="reset-confirm-password"
                label="تکرار رمز عبور جدید"
                type="password"
                dir="ltr"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setForgotError("");
                }}
                placeholder="تکرار رمز عبور جدید"
                autoComplete="new-password"
                error={forgotError}
                className="text-left"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isSubmitting}
                loadingText="در حال ثبت..."
              >
                تغییر رمز عبور
              </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
