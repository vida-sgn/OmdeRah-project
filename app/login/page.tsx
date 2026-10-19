// app/login/page.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones, Clock, ArrowRight } from "lucide-react";

const toPersianDigits = (str: string): string =>
  str.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[parseInt(d)]);

const toEnglishDigits = (str: string): string =>
  str
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const normalizePhone = (phone: string): string =>
  toEnglishDigits(phone).replace(/\s/g, "").replace(/^0+/, "");

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<"buyer" | "supplier">("buyer");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [otpValues, setOtpValues] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [timer, setTimer] = useState(120);
  const [canResend, setCanResend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // فوکوس اولیه
  useEffect(() => {
    if (step === 1) phoneInputRef.current?.focus();
    if (step === 2) setTimeout(() => otpRefs.current[0]?.focus(), 100);
  }, [step]);

  // تایمر
  useEffect(() => {
    if (step !== 2) return;
    if (timer === 0) { setCanResend(true); return; }
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [step, timer]);

  const formatTimer = () => {
    const min = Math.floor(timer / 60);
    const sec = timer % 60;
    return toPersianDigits(`${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`);
  };

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");
    const normalized = normalizePhone(phone);
    if (!normalized) { setPhoneError("لطفاً شماره همراه را وارد کنید."); return; }
    if (!/^9\d{9}$/.test(normalized)) { setPhoneError("شماره همراه نامعتبر است."); return; }
    setIsSubmitting(true);
    setTimeout(() => { setIsSubmitting(false); setStep(2); setTimer(120); setCanResend(false); }, 800);
  };

  const handleOtpChange = (index: number, value: string) => {
    setOtpError("");
    const cleaned = toEnglishDigits(value).replace(/\D/g, "");
    if (cleaned.length > 1) return;
    const newOtp = [...otpValues];
    newOtp[index] = cleaned;
    setOtpValues(newOtp);
    if (cleaned && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) otpRefs.current[index - 1]?.focus();
    if (e.key === "Enter" && otpValues.every((v) => v !== "")) handleVerify();
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = toEnglishDigits(e.clipboardData.getData("text")).replace(/\D/g, "").slice(0, 4);
    if (!pasted.length) return;
    const newOtp = ["", "", "", ""];
    for (let i = 0; i < pasted.length; i++) newOtp[i] = pasted[i];
    setOtpValues(newOtp);
    otpRefs.current[Math.min(pasted.length, 3)]?.focus();
  };

  const handleVerify = () => {
    if (otpValues.join("").length < 4) { setOtpError("لطفاً کد ۴ رقمی را کامل وارد کنید."); return; }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.push(role === "buyer" ? "/buyer/dashboard" : "/seller/dashboard");
    }, 1000);
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtpValues(["", "", "", ""]);
    setOtpError("");
    setTimer(120);
    setCanResend(false);
    otpRefs.current[0]?.focus();
  };

  const formattedPhone = toPersianDigits(`+98 ${normalizePhone(phone)}`);

  return (
    <div className="min-h-screen w-full bg-[#FAFBFD] flex flex-col justify-between p-6 md:px-12 md:py-8" dir="rtl">
      {/* هدر */}
      <header className="w-full max-w-[1280px] mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-[#D92D43] flex items-center justify-center text-white shadow-xs">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="8" r="3.5" />
              <circle cx="8.5" cy="15" r="3.5" />
              <circle cx="15.5" cy="15" r="3.5" />
            </svg>
          </div>
          <span className="text-[20px] font-bold text-[#1D2433]">عمده‌راه</span>
        </Link>
        <Link href="/" className="h-[36px] px-3.5 rounded-[8px] bg-[#F1F3F7]/70 hover:bg-[#E5E7EB] text-[#687385] hover:text-[#1D2433] text-[12px] font-medium flex items-center gap-1.5 transition-colors">
          <span>بازگشت به بازار</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* محتوای اصلی */}
      <main className="flex-1 flex flex-col items-center justify-center py-10">
        <div className="w-full max-w-[420px] bg-white rounded-[16px] border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
          {/* تب‌ها */}
          <div className="grid grid-cols-2 border-b border-[#E5E7EB] mb-6">
            <button
              type="button"
              onClick={() => setRole("buyer")}
              className={`pb-3 text-[13px] font-bold transition-colors relative cursor-pointer ${
                role === "buyer" ? "text-[#D92D43]" : "text-[#687385] hover:text-[#1D2433]"
              }`}
            >
              خریدار عمده
              {role === "buyer" && <span className="absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#D92D43]" />}
            </button>
            <button
              type="button"
              onClick={() => setRole("supplier")}
              className={`pb-3 text-[13px] font-bold transition-colors relative cursor-pointer ${
                role === "supplier" ? "text-[#D92D43]" : "text-[#687385] hover:text-[#1D2433]"
              }`}
            >
              تأمین‌کننده
              {role === "supplier" && <span className="absolute bottom-[-1px] right-0 left-0 h-[2px] bg-[#D92D43]" />}
            </button>
          </div>

          {step === 1 ? (
            <div className="space-y-5 text-right">
              <div className="space-y-1.5">
                <h1 className="text-[19px] font-bold text-[#1D2433]">ورود یا ثبت‌نام در عمده‌راه</h1>
                <p className="text-[12px] text-[#687385]">
                  {role === "buyer"
                    ? "برای شروع خرید عمده، شماره همراه خود را وارد کنید."
                    : "برای ورود به پنل تأمین‌کنندگان، شماره همراه خود را وارد کنید."}
                </p>
              </div>

              <form onSubmit={handleSendCode} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-[12px] font-bold text-[#1D2433]">شماره همراه</label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); setPhoneError(""); }}
                      placeholder="۹۱۲۳۴۵۶۷۸۹"
                      dir="ltr"
                      className={`flex-1 h-[44px] px-4 rounded-[8px] border bg-white text-[15px] font-bold text-[#1D2433] text-right tracking-wider focus:outline-none transition-colors ${
                        phoneError ? "border-[#D92D43] ring-1 ring-[#D92D43]/20" : "border-[#DFE3EB] focus:border-[#D92D43]"
                      }`}
                    />
                    <div className="h-[44px] px-3.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] flex items-center justify-center text-[13px] font-bold text-[#1D2433] shrink-0" dir="ltr">
                      +98
                    </div>
                  </div>
                  {phoneError ? (
                    <p className="text-[11px] text-[#D92D43] font-medium">{phoneError}</p>
                  ) : (
                    <p className="text-[11px] text-[#98A2B3] pt-0.5">
                      شماره را با یا بدون صفر اول وارد کنید؛ کد ورود پیامک می‌شود.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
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
              </form>

              <p className="text-[11px] text-[#687385] text-center pt-1">
                با ادامه،{" "}
                <Link href="/terms" className="text-[#D92D43] font-semibold hover:underline">قوانین و حریم خصوصی</Link>{" "}
                عمده‌راه را می‌پذیرید.
              </p>
            </div>
          ) : (
            <div className="space-y-5 text-right">
              <div className="space-y-1.5">
                <h1 className="text-[19px] font-bold text-[#1D2433]">کد تأیید را وارد کنید</h1>
                <p className="text-[12px] text-[#687385]">
                  کد ۴ رقمی به شماره{" "}
                  <span className="font-bold text-[#1D2433]" dir="ltr">{formattedPhone}</span>{" "}
                  پیامک شد.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-bold text-[#1D2433]">کد تأیید</label>
                  <button
                    type="button"
                    onClick={() => { setStep(1); setOtpValues(["","","",""]); setOtpError(""); }}
                    className="text-[11px] text-[#D92D43] font-semibold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <ArrowRight className="w-3 h-3" />
                    ویرایش شماره
                  </button>
                </div>

                {/* باکس‌های OTP */}
                <div className="flex items-center justify-center gap-3 py-2" dir="ltr">
                  {otpValues.map((val, idx) => (
                    <input
                      key={idx}
                      ref={(el) => { otpRefs.current[idx] = el; }}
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
                  <p className="text-[11px] text-[#98A2B3] text-center">کد را از چپ به راست وارد کنید.</p>
                )}
              </div>

              {/* تایمر */}
              <div className="flex items-center justify-between text-[12px] text-[#687385] px-1">
                <div className="flex items-center gap-1.5 font-medium">
                  {!canResend ? (
                    <>
                      <Clock className="w-3.5 h-3.5 text-[#687385]" />
                      <span>تا ارسال مجدد</span>
                      <span className="text-[#1D2433] font-bold" dir="ltr">{formatTimer()}</span>
                    </>
                  ) : (
                    <span className="text-[#169B62] font-semibold">آماده ارسال مجدد</span>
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

              <button
                type="button"
                onClick={handleVerify}
                disabled={isSubmitting || otpValues.some((v) => !v)}
                className="w-full h-[44px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] disabled:bg-[#F5B7B1] disabled:cursor-not-allowed text-white text-[13px] font-bold transition-colors cursor-pointer shadow-xs flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>در حال تأیید...</span>
                  </>
                ) : (
                  "تأیید و ادامه"
                )}
              </button>
            </div>
          )}
        </div>

        {/* نشانگر مراحل */}
        <div className="flex items-center gap-3 mt-6 text-[12px]">
          <button
            type="button"
            onClick={() => { setStep(1); setOtpValues(["","","",""]); setOtpError(""); }}
            className={`cursor-pointer transition-colors ${step === 1 ? "font-bold text-[#1D2433]" : "text-[#687385] hover:text-[#1D2433]"}`}
          >
            ۱. شماره همراه
          </button>
          <span className="w-8 h-[1px] bg-[#DFE3EB]" />
          <span className={step === 2 ? "font-bold text-[#1D2433]" : "text-[#98A2B3]"}>
            ۲. تأیید شماره
          </span>
        </div>
      </main>

      {/* فوتر */}
      <footer className="w-full text-center py-2">
        <div className="inline-flex items-center justify-center gap-2 text-[12px] text-[#687385]">
          <Headphones className="w-4 h-4 text-[#687385]" />
          <span>برای ورود به کمک نیاز دارید؟</span>
          <span className="text-[#DFE3EB]">|</span>
          <span>
            پشتیبانی: <strong className="font-semibold text-[#687385]" dir="ltr">۰۲۱-۹۱۰۸۲۰۰۰</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}
