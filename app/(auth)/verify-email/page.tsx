// app/(auth)/verify-email/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MailCheck, XCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Logo from "@/components/ui/Logo";
import { apiErrorMessage, ApiError, postJSON, type VerifyEmailResponse } from "@/lib/api";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";

  const [tokenInput, setTokenInput] = useState(initialToken);
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "expired" | "error">(
    initialToken ? "verifying" : "idle"
  );
  const [message, setMessage] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");

  const verify = async (rawToken: string) => {
    const trimmed = rawToken.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("لطفاً توکن تأیید ایمیل را وارد کنید.");
      return;
    }

    setStatus("verifying");
    setMessage("");
    try {
      const res = await postJSON<VerifyEmailResponse>("/api/auth/verify-email", {
        token: trimmed,
      });
      setVerifiedEmail(res.user.email ?? "");
      setStatus("success");
    } catch (error) {
      if (error instanceof ApiError && error.status === 410) {
        setStatus("expired");
        setMessage("مهلت استفاده از لینک تأیید ایمیل به پایان رسیده است. لطفاً از بخش تنظیمات حساب درخواست جدید ثبت کنید.");
      } else {
        setStatus("error");
        setMessage(apiErrorMessage(error, "توکن تأیید ایمیل نامعتبر است یا قبلاً استفاده شده است."));
      }
    }
  };

  useEffect(() => {
    if (!initialToken) return;
    let active = true;

    postJSON<VerifyEmailResponse>("/api/auth/verify-email", { token: initialToken.trim() })
      .then((res) => {
        if (!active) return;
        setVerifiedEmail(res.user.email ?? "");
        setStatus("success");
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 410) {
          setStatus("expired");
          setMessage("مهلت استفاده از لینک تأیید ایمیل به پایان رسیده است. لطفاً از بخش تنظیمات حساب درخواست جدید ثبت کنید.");
        } else {
          setStatus("error");
          setMessage(apiErrorMessage(error, "توکن تأیید ایمیل نامعتبر است یا قبلاً استفاده شده است."));
        }
      });

    return () => {
      active = false;
    };
  }, [initialToken]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA]" dir="rtl">
      <header className="w-full border-b border-[#DFE3EB] bg-white">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between px-6">
          <Logo size="sm" />
          <Button variant="secondary" size="xs" href="/">
            بازگشت به بازار
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[480px] flex-1 items-center px-6 py-12">
        <Card padding="lg" className="w-full space-y-5 text-center">
          {status === "verifying" && (
            <div className="space-y-3 py-4">
              <MailCheck className="mx-auto h-10 w-10 animate-pulse text-[#D92D43]" />
              <h1 className="text-[17px] font-bold text-[#1D2433]">در حال تأیید ایمیل...</h1>
              <p className="text-[12px] text-[#687385]">لطفاً چند لحظه صبر کنید.</p>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-4 py-2">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#169B62]" />
              <div className="space-y-1.5">
                <h1 className="text-[18px] font-bold text-[#1D2433]">ایمیل شما با موفقیت تأیید شد</h1>
                {verifiedEmail && (
                  <p dir="ltr" className="text-[13px] font-semibold text-[#169B62]">
                    {verifiedEmail}
                  </p>
                )}
                <p className="text-[12px] text-[#687385]">
                  اکنون می‌توانید از این ایمیل برای ورود و بازیابی رمز عبور استفاده کنید.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="primary" size="md" fullWidth href="/login">
                  ورود به حساب
                </Button>
                <Button variant="secondary" size="md" fullWidth href="/">
                  صفحه اصلی
                </Button>
              </div>
            </div>
          )}

          {(status === "idle" || status === "expired" || status === "error") && (
            <div className="space-y-4">
              {status !== "idle" && (
                <XCircle className="mx-auto h-10 w-10 text-[#D92D43]" />
              )}
              <div className="space-y-1.5">
                <h1 className="text-[17px] font-bold text-[#1D2433]">
                  {status === "expired" ? "لینک تأیید منقضی شده است" : "تأیید نشانی ایمیل"}
                </h1>
                {message && <p className="text-[12px] leading-6 text-[#D92D43]">{message}</p>}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  verify(tokenInput);
                }}
                className="space-y-4 text-right"
              >
                <Input
                  id="verify-email-token"
                  label="توکن تأیید ایمیل"
                  type="text"
                  dir="ltr"
                  value={tokenInput}
                  onChange={(event) => setTokenInput(event.target.value)}
                  placeholder="توکن ارسال‌شده به ایمیل"
                  className="text-left text-[12px]"
                />
                <Button type="submit" variant="primary" size="md" fullWidth>
                  تأیید ایمیل
                </Button>
              </form>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
