// components/AuthModal.tsx
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X, Clock, ArrowRight } from "lucide-react";
import { createPortal } from "react-dom";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: "buyer" | "supplier";
}

// تبدیل اعداد انگلیسی به فارسی
const toPersianDigits = (str: string): string =>
  str.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[parseInt(d)]);

// تبدیل اعداد فارسی و عربی به انگلیسی
const toEnglishDigits = (str: string): string =>
  str
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

// نرمال‌سازی شماره موبایل (حذف صفر و فاصله اول)
const normalizePhone = (phone: string): string =>
  toEnglishDigits(phone).replace(/\s/g, "").replace(/^0+/, "");

export default function AuthModal({ isOpen, onClose, defaultRole = "buyer" }: AuthModalProps) {
  const router = useRouter();

  // ---- استیت‌ها ----
  const [role, setRole] = useState<"buyer" | "supplier">(defaultRole);
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [otpValues, setOtpValues] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ---- رف‌ها ----
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  // ---- mount check برای createPortal ----
  useEffect(() => {
    setMounted(true);
  }, []);

  // ---- sync defaultRole ----
  useEffect(() => {
    if (isOpen) setRole(defaultRole);
  }, [isOpen, defaultRole]);

  // ---- قفل اسکرول پس‌زمینه ----
  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  // ---- ریست کردن مودال هنگام بسته شدن ----
  useEffect(() => {
    if (!isOpen) {
      const timeout = setTimeout(() => {
        setStep(1);
        setPhone("");
        setPhoneError("");
        setOtpValues(["", "", "", ""]);
        setOtpError("");
        setTimer(120);
        setCanResend(false);
        setIsSubmitting(false);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [isOpen]);

  // ---- فوکوس روی اینپوت شماره ----
  useEffect(() => {
    if (isOpen && step === 1) {
      setTimeout(() => phoneInputRef.current?.focus(), 100);
    }
  }, [isOpen, step]);

  // ---- فوکوس روی اولین اینپوت OTP ----
  useEffect(() => {
    if (isOpen && step === 2) {
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  }, [isOpen, step]);

  // ---- تایمر شمارش معکوس (نسخه بهینه با setTimeout) ----
  useEffect(() => {
    if (step !== 2) return;
    if (timer === 0) {
      setCanResend(true);
      return;
    }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  // ---- بستن با کلید Escape ----
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // ---- فرمت تایمر ----
  const formatTimer = useCallback(() => {
    const min = Math.floor(timer / 60);
    const sec = timer % 60;
    return toPersianDigits(
      `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`
    );
  }, [timer]);

  // ---- ارسال شماره موبایل ----
  const handleSendCode = () => {
    setPhoneError("");
    const normalized = normalizePhone(phone);

    if (!normalized) {
      setPhoneError("لطفاً شماره همراه را وارد کنید.");
      return;
    }
    if (!/^9\d{9}$/.test(normalized)) {
      setPhoneError("شماره همراه نامعتبر است. (مثال: ۹۱۲۳۴۵۶۷۸۹)");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(2);
      setTimer(120);
      setCanResend(false);
    }, 800);
  };

  // ---- هندل تغییر مقدار OTP ----
  const handleOtpChange = (index: number, value: string) => {
    setOtpError("");
    const cleaned = toEnglishDigits(value).replace(/\D/g, "");
    if (cleaned.length > 1) return;

    const newOtp = [...otpValues];
    newOtp[index] = cleaned;
    setOtpValues(newOtp);

    if (cleaned && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // ---- هندل Backspace ----
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter") {
      const allFilled = otpValues.every((v) => v !== "");
      if (allFilled) handleVerifyOtp();
    }
  };

  // ---- هندل Paste ----
  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = toEnglishDigits(e.clipboardData.getData("text"))
      .replace(/\D/g, "")
      .slice(0, 4);

    if (pasted.length === 0) return;

    const newOtp = ["", "", "", ""];
    for (let i = 0; i < pasted.length && i < 4; i++) {
      newOtp[i] = pasted[i];
    }
    setOtpValues(newOtp);

    const focusIndex = Math.min(pasted.length, 3);
    otpRefs.current[focusIndex]?.focus();
  };

  // ---- تأیید کد OTP ----
  const handleVerifyOtp = () => {
    const code = otpValues.join("");
    if (code.length < 4) {
      setOtpError("لطفاً کد ۴ رقمی را کامل وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
      router.push(role === "buyer" ? "/buyer/dashboard" : "/seller/dashboard");
    }, 1000);
  };

  // ---- ارسال مجدد کد ----
  const handleResend = () => {
    if (!canResend) return;
    setOtpValues(["", "", "", ""]);
    setOtpError("");
    setTimer(120);
    setCanResend(false);
    otpRefs.current[0]?.focus();
  };

  // ---- برگشت به مرحله ۱ ----
  const goBackToPhone = () => {
    setStep(1);
    setOtpValues(["", "", "", ""]);
    setOtpError("");
    setTimer(120);
    setCanResend(false);
  };

  // ---- نمایش شماره فرمت‌شده ----
  const formattedPhone = toPersianDigits(
    `+98 ${normalizePhone(phone)}`
  );

  if (!isOpen || !mounted) return null;

  // ---- رندر با createPortal به body ----
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-xs px-4 animate-in fade-in duration-200"
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="ورود یا ثبت‌نام"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-[440px] bg-white rounded-[16px] border border-[#DFE3EB] shadow-xl p-6 sm:p-8 space-y-6 animate-in zoom-in-95 slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* دکمه بستن */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 text-[#687385] hover:text-[#1D2433] transition-colors cursor-pointer"
          aria-label="بستن"
        >
          <X className="w-5 h-5" />
        </button>

        {/* لوگو */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <span className="text-[18px] font-bold text-[#1D2433]">عمده‌راه</span>
          <div className="w-6 h-6 rounded-[6px] bg-[#D92D43] flex items-center justify-center text-white">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="8" r="3.5" />
              <circle cx="8.5" cy="15" r="3.5" />
              <circle cx="15.5" cy="15" r="3.5" />
            </svg>
          </div>
        </div>

        {/* تب‌ها */}
        <div className="grid grid-cols-2 border-b border-[#DFE3EB]">
          <button
            type="button"
            onClick={() => setRole("buyer")}
            className={`pb-3 text-[13px] font-bold transition-colors relative cursor-pointer ${
              role === "buyer" ? "text-[#D92D43]" : "text-[#687385] hover:text-[#1D2433]"
            }`}
          >
            خریدار عمده
            {role === "buyer" && (
              <span className="absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#D92D43] rounded-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setRole("supplier")}
            className={`pb-3 text-[13px] font-bold transition-colors relative cursor-pointer ${
              role === "supplier" ? "text-[#D92D43]" : "text-[#687385] hover:text-[#1D2433]"
            }`}
          >
            تأمین‌کننده
            {role === "supplier" && (
              <span className="absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#D92D43] rounded-full" />
            )}
          </button>
        </div>

        {/* ========== مرحله ۱: شماره ========== */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <h2 className="text-[17px] font-bold text-[#1D2433]">
                ورود یا ثبت‌نام
              </h2>
              <p className="text-[12px] text-[#687385]">
                {role === "buyer"
                  ? "برای شروع خرید عمده، شماره همراه خود را وارد کنید."
                  : "برای ورود به پنل تأمین‌کنندگان، شماره همراه خود را وارد کنید."}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[12px] font-bold text-[#1D2433]">
                شماره همراه
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={phoneInputRef}
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setPhoneError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendCode();
                  }}
                  placeholder="۹۱۲۳۴۵۶۷۸۹"
                  dir="ltr"
                  className={`flex-1 h-[44px] px-4 rounded-[8px] border bg-white text-[15px] font-bold text-[#1D2433] text-right tracking-wider focus:outline-none transition-colors ${
                    phoneError
                      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
                      : "border-[#DFE3EB] focus:border-[#D92D43]"
                  }`}
                />
                <div className="h-[44px] px-3.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] flex items-center justify-center text-[13px] font-bold text-[#1D2433] shrink-0" dir="ltr">
                  +98
                </div>
              </div>

              {phoneError ? (
                <p className="text-[11px] text-[#D92D43] font-medium">{phoneError}</p>
              ) : (
                <p className="text-[11px] text-[#98A2B3]">
                  شماره را با یا بدون صفر اول وارد کنید؛ کد ورود پیامک می‌شود.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleSendCode}
              disabled={isSubmitting}
              className="w-full h-[44px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] disabled:cursor-not-allowed text-white text-[13px] font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>در حال ارسال...</span>
                </>
              ) : (
                "دریافت کد تأیید"
              )}
            </button>

            <p className="text-[11px] text-[#687385] text-center">
              با ادامه،{" "}
              <span className="text-[#D92D43] font-semibold cursor-pointer hover:underline">
                قوانین و حریم خصوصی
              </span>{" "}
              عمده‌راه را می‌پذیرید.
            </p>
          </div>
        )}

        {/* ========== مرحله ۲: OTP ========== */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <h2 className="text-[17px] font-bold text-[#1D2433]">
                کد تأیید را وارد کنید
              </h2>
              <p className="text-[12px] text-[#687385]">
                کد ۴ رقمی پیامک‌شده را وارد کنید.
              </p>

              <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                <span className="text-[13px] font-bold text-[#1D2433]" dir="ltr">
                  {formattedPhone}
                </span>
                <span className="text-[11px] text-[#687385]">ارسال به</span>
                <button
                  type="button"
                  onClick={goBackToPhone}
                  className="px-2.5 py-1 rounded-[6px] border border-[#DFE3EB] bg-[#F7F8FA] text-[#D92D43] text-[11px] font-semibold hover:border-[#D92D43] hover:bg-[#FFF0F2] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <ArrowRight className="w-3 h-3" />
                  ویرایش شماره
                </button>
              </div>
            </div>

            {/* باکس‌های OTP */}
            <div className="flex items-center justify-center gap-3 py-2" dir="ltr">
              {otpValues.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={toPersianDigits(val)}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={idx === 0 ? handleOtpPaste : undefined}
                  onFocus={(e) => e.target.select()}
                  className={`w-[52px] h-[52px] rounded-[10px] border text-center text-[20px] font-bold text-[#1D2433] bg-white focus:outline-none transition-all ${
                    otpError
                      ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
                      : val
                        ? "border-[#D92D43] ring-1 ring-[#D92D43]"
                        : "border-[#DFE3EB] focus:border-[#D92D43] focus:ring-1 focus:ring-[#D92D43]"
                  }`}
                />
              ))}
            </div>

            {otpError ? (
              <p className="text-[11px] text-[#D92D43] text-center font-medium">{otpError}</p>
            ) : (
              <p className="text-[11px] text-[#98A2B3] text-center">
                کد را از چپ به راست وارد کنید.
              </p>
            )}

            {/* تایمر */}
            <div className="flex items-center justify-between text-[12px] text-[#687385] px-1">
              <div className="flex items-center gap-1.5 font-medium">
                {!canResend ? (
                  <>
                    <Clock className="w-3.5 h-3.5 text-[#687385]" />
                    <span>تا ارسال مجدد</span>
                    <span className="text-[#1D2433] font-bold" dir="ltr">
                      {formatTimer()}
                    </span>
                  </>
                ) : (
                  <span className="text-[#169B62] font-semibold">
                    آماده ارسال مجدد
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleResend}
                disabled={!canResend}
                className={`px-3.5 py-1.5 rounded-[8px] border text-[12px] font-medium transition-colors ${
                  canResend
                    ? "border-[#D92D43] bg-[#FFF0F2] text-[#D92D43] hover:bg-[#FFE4E8] cursor-pointer"
                    : "border-[#DFE3EB] bg-[#F7F8FA] text-[#98A2B3] cursor-not-allowed"
                }`}
              >
                ارسال مجدد کد
              </button>
            </div>

            {/* دکمه تأیید */}
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isSubmitting || otpValues.some((v) => !v)}
              className="w-full h-[44px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] disabled:cursor-not-allowed text-white text-[13px] font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>در حال تأیید...</span>
                </>
              ) : (
                "تأیید و ورود به حساب"
              )}
            </button>
          </div>
        )}

        {/* نشانگر مراحل */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <span className={`w-2 h-2 rounded-full transition-colors ${step === 1 ? "bg-[#D92D43]" : "bg-[#DFE3EB]"}`} />
          <span className={`w-2 h-2 rounded-full transition-colors ${step === 2 ? "bg-[#D92D43]" : "bg-[#DFE3EB]"}`} />
        </div>
      </div>
    </div>,
    document.body
  );
}
