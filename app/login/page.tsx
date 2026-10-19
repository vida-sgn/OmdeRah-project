// app/login/page.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones, Clock, X } from "lucide-react";

const toPersianDigits = (str: string | number): string =>
  String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const toEnglishDigits = (str: string): string =>
  str
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const normalizePhone = (phone: string): string =>
  toEnglishDigits(phone).replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<"buyer" | "supplier">("buyer");
  // مقدار پیش‌فرض ۹۱۲۳۴۵۶۷۸۹ دقیقاً مطابق عکس فیگما (قابل ویرایش و تایپ)
  const [phone, setPhone] = useState("9123456789");
  const [phoneError, setPhoneError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [otpValues, setOtpValues] = useState(["1", "4", "7", "2"]);
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 2) {
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  useEffect(() => {
    if (step !== 2) return;
    if (timer === 0) {
      setCanResend(true);
      return;
    }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  const formatTimer = () => {
    const min = Math.floor(timer / 60);
    const sec = timer % 60;
    return toPersianDigits(
      `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`
    );
  };

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");
    const normalized = normalizePhone(phone);

    if (!normalized) {
      setPhoneError("لطفاً شماره همراه خود را وارد کنید.");
      return;
    }
    if (!/^9\d{9}$/.test(normalized)) {
      setPhoneError("شماره همراه باید ۱۰ رقم و بدون صفر اول باشد (مثال: ۹۱۲۳۴۵۶۷۸۹).");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(2);
      setTimer(120);
      setCanResend(false);
    }, 500);
  };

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

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "Enter" && otpValues.every((v) => v !== "")) {
      handleVerify();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = toEnglishDigits(e.clipboardData.getData("text"))
      .replace(/\D/g, "")
      .slice(0, 4);
    if (!pasted.length) return;
    const newOtp = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) newOtp[i] = pasted[i];
    setOtpValues(newOtp);
    otpRefs.current[Math.min(pasted.length, 3)]?.focus();
  };

  const handleVerify = () => {
    if (otpValues.join("").length < 4) {
      setOtpError("لطفاً کد ۴ رقمی را کامل وارد کنید.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.push(role === "buyer" ? "/buyer/dashboard" : "/supplier-register");
    }, 700);
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtpValues(["", "", "", ""]);
    setOtpError("");
    setTimer(120);
    setCanResend(false);
    otpRefs.current[0]?.focus();
  };

  const displayPhoneWithZero = `۰${toPersianDigits(normalizePhone(phone))}`;

  return (
    <div
      className="min-h-screen w-full bg-[#FAFBFD] flex flex-col justify-between px-6 py-6 md:px-14 md:py-8"
      dir="rtl"
    >
      {/* ================= ۱. هدر بالای صفحه (لوگو در راست، بازگشت به بازار در چپ) ================= */}
      <header className="w-full max-w-[1240px] mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white shadow-2xs">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="12" cy="8" r="3.5" />
              <circle cx="8.5" cy="15" r="3.5" />
              <circle cx="15.5" cy="15" r="3.5" />
            </svg>
          </div>
          <span className="text-[19px] font-bold text-[#1D2433]">عمده‌راه</span>
        </Link>

        <Link
          href="/"
          className="h-[34px] px-3.5 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#1D2433] text-[#475467] hover:text-[#1D2433] text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
        >
          <span>بازگشت به بازار</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* ================= ۲. کارت مرکزی ورود یا ثبت‌نام (دقیقاً مطابق فیگما) ================= */}
      <main className="flex-1 flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-[400px] bg-white rounded-[16px] border border-[#DFE3EB] p-6 sm:p-7 shadow-2xs">
          {/* تب‌های خریدار عمده (راست) و تأمین‌کننده (چپ) */}
          <div className="grid grid-cols-2 border-b border-[#DFE3EB] mb-6">
            <button
              type="button"
              onClick={() => setRole("buyer")}
              className={`pb-3 text-[12px] font-bold transition-colors relative cursor-pointer ${
                role === "buyer"
                  ? "text-[#D92D43]"
                  : "text-[#687385] hover:text-[#1D2433]"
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
              className={`pb-3 text-[12px] font-bold transition-colors relative cursor-pointer ${
                role === "supplier"
                  ? "text-[#D92D43]"
                  : "text-[#687385] hover:text-[#1D2433]"
              }`}
            >
              تأمین‌کننده
              {role === "supplier" && (
                <span className="absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#D92D43] rounded-full" />
              )}
            </button>
          </div>

          {step === 1 ? (
            /* ---------- مرحله ۱: دریافت شماره همراه (تصویر ۶ فیگما) ---------- */
            <div className="space-y-5 text-right">
              <div className="space-y-1.5">
                <h1 className="text-[18px] font-bold text-[#1D2433]">
                  ورود یا ثبت‌نام در عمده‌راه
                </h1>
                <p className="text-[11px] text-[#687385]">
                  {role === "buyer"
                    ? "برای شروع خرید عمده، شماره همراه خود را وارد کنید."
                    : "برای شروع فروش عمده و ثبت‌نام تأمین‌کننده، شماره همراه خود را وارد کنید."}
                </p>
              </div>

              <form onSubmit={handleSendCode} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-[#1D2433] text-right">
                    شماره همراه
                  </label>

                  {/* ردیف اینپوت (کادر شماره در راست، باکس +98 در چپ، اعداد چپ‌چین نزدیک به +98 مطابق عکس فیگما) */}
                  <div className="flex items-center gap-2">
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      inputMode="numeric"
                      value={toPersianDigits(phone)}
                      onChange={(e) => {
                        setPhone(normalizePhone(e.target.value));
                        setPhoneError("");
                      }}
                      placeholder="۹۱۲۳۴۵۶۷۸۹"
                      dir="ltr"
                      className={`flex-1 h-[42px] px-3.5 rounded-[8px] border bg-white text-[14px] font-bold text-[#1D2433] text-left tracking-wide focus:outline-none transition-colors ${
                        phoneError
                          ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
                          : "border-[#DFE3EB] focus:border-[#D92D43]"
                      }`}
                    />

                    <div
                      className="h-[42px] px-3.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] flex items-center justify-center text-[12px] font-bold text-[#1D2433] shrink-0"
                      dir="ltr"
                    >
                      +98
                    </div>
                  </div>

                  {phoneError ? (
                    <p className="text-[10px] text-[#D92D43] font-medium pt-0.5">
                      {phoneError}
                    </p>
                  ) : (
                    <p className="text-[10px] text-[#98A2B3] pt-0.5 text-right">
                      شماره را بدون صفر اول وارد کنید؛ کد ورود پیامک می‌شود.
                    </p>
                  )}
                </div>

                {/* دکمه دریافت کد تأیید (با هاور قرمز تیره‌تر مطابق تصویر ۸ فیگما) */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-[42px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white text-[12px] font-bold transition-colors cursor-pointer flex items-center justify-center"
                >
                  {isSubmitting ? "در حال ارسال..." : "دریافت کد تأیید"}
                </button>
              </form>

              <p className="text-[10px] text-[#687385] text-center pt-0.5">
                با ادامه،{" "}
                <Link
                  href="/terms"
                  className="text-[#D92D43] font-semibold hover:underline"
                >
                  قوانین و حریم خصوصی
                </Link>{" "}
                عمده‌راه را می‌پذیرید.
              </p>
            </div>
          ) : (
            /* ---------- مرحله ۲: تأیید شماره همراه (تصویر ۷ فیگما) ---------- */
            <div className="space-y-4 text-right">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-[#1D2433]">
                    شماره همراهتان را تأیید کنید
                  </h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[#687385] hover:text-[#1D2433] cursor-pointer"
                    title="بازگشت"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-[#687385]">
                  کد ۴ رقمی پیامک‌شده را وارد کنید.
                </p>
              </div>

              {/* ردیف ارسال به شماره + دکمه ویرایش شماره در چپ */}
              <div className="flex items-center justify-between pt-1">
                <div className="text-[11px] text-[#687385]">
                  ارسال به{" "}
                  <strong className="font-bold text-[#1D2433]">
                    {displayPhoneWithZero}
                  </strong>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtpError("");
                  }}
                  className="h-[28px] px-3 rounded-[6px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[10px] font-bold transition-colors cursor-pointer"
                >
                  ویرایش شماره
                </button>
              </div>

              {/* ۴ باکس کد تأیید (از چپ به راست مطابق فیگما) */}
              <div
                className="flex items-center justify-center gap-3 py-1"
                dir="ltr"
              >
                {otpValues.map((val, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={toPersianDigits(val)}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={idx === 0 ? handleOtpPaste : undefined}
                    onFocus={(e) => e.target.select()}
                    className={`w-[50px] h-[50px] rounded-[10px] border text-center text-[18px] font-bold text-[#1D2433] bg-white focus:outline-none transition-all ${
                      idx === 3 || val
                        ? "border-[#D92D43] ring-1 ring-[#D92D43]/20"
                        : "border-[#DFE3EB] focus:border-[#D92D43]"
                    }`}
                  />
                ))}
              </div>

              {otpError ? (
                <p className="text-[10px] text-[#D92D43] text-center font-medium">
                  {otpError}
                </p>
              ) : (
                <p className="text-[10px] text-[#98A2B3] text-center">
                  کد را از چپ به راست وارد کنید.
                </p>
              )}

              {/* ردیف تایمر (راست) و دکمه ارسال مجدد کد (چپ) */}
              <div className="flex items-center justify-between text-[11px] text-[#687385] pt-1">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#687385]" />
                  <span>تا ارسال مجدد</span>
                  <strong className="font-bold text-[#1D2433]">
                    {formatTimer()}
                  </strong>
                </div>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={!canResend}
                  className={`h-[30px] px-3 rounded-[6px] border text-[10px] font-bold transition-colors ${
                    canResend
                      ? "bg-[#FFF0F2] border-[#D92D43] text-[#D92D43] cursor-pointer"
                      : "bg-[#F2F4F7] border-[#DFE3EB] text-[#98A2B3] cursor-not-allowed"
                  }`}
                >
                  ارسال مجدد کد
                </button>
              </div>

              {/* دکمه تأیید و ورود به حساب */}
              <button
                type="button"
                onClick={handleVerify}
                disabled={isSubmitting}
                className="w-full h-[42px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] text-white text-[12px] font-bold transition-colors cursor-pointer flex items-center justify-center"
              >
                {isSubmitting ? "در حال ورود..." : "تأیید و ورود به حساب"}
              </button>
            </div>
          )}
        </div>

        {/* ================= ۳. نشانگر مراحل زیر کارت (۱. شماره همراه ─── ۲. تأیید شماره) ================= */}
        <div className="flex items-center gap-3 mt-5 text-[11px]">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`cursor-pointer transition-colors ${
              step === 1
                ? "font-bold text-[#1D2433]"
                : "text-[#687385] hover:text-[#1D2433]"
            }`}
          >
            ۱. شماره همراه
          </button>
          <span className="w-7 h-[1px] bg-[#DFE3EB]" />
          <button
            type="button"
            onClick={() => {
              if (/^9\d{9}$/.test(normalizePhone(phone))) setStep(2);
            }}
            className={`cursor-pointer transition-colors ${
              step === 2 ? "font-bold text-[#1D2433]" : "text-[#98A2B3]"
            }`}
          >
            ۲. تأیید شماره
          </button>
        </div>
      </main>

      {/* ================= ۴. فوتر پشتیبانی پایین صفحه ================= */}
      <footer className="w-full text-center py-2">
        <div className="inline-flex items-center justify-center gap-2 text-[11px] text-[#687385]">
          <Headphones className="w-3.5 h-3.5 text-[#687385]" />
          <span>برای ورود به کمک نیاز دارید؟</span>
          <span className="text-[#DFE3EB]">|</span>
          <span>پشتیبانی: ۰۲۱-۹۱۰۸۲۰۰۰</span>
        </div>
      </footer>
    </div>
  );
}