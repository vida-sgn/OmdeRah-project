// components/auth/AccountSecurityPanel.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Toast from "@/components/ui/Toast";
import {
  apiErrorMessage,
  authFetch,
  getToken,
  type AuthMessageResponse,
  type AuthUser,
  type SendEmailVerificationResponse,
} from "@/lib/api";
import { toPersianDigits } from "@/lib/format";

const MIN_PASSWORD_LENGTH = 8;

export default function AccountSecurityPanel() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  // Email verification form
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [devToken, setDevToken] = useState("");

  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!getToken()) {
        if (active) {
          setLoadError("برای مشاهده تنظیمات امنیتی ابتدا وارد حساب کاربری خود شوید.");
          setLoading(false);
        }
        return;
      }

      try {
        const me = await authFetch<AuthUser>("/api/auth/me");
        if (!active) return;
        setUser(me);
        setEmailInput(me.email ?? "");
      } catch (error) {
        if (!active) return;
        setLoadError(apiErrorMessage(error, "بارگذاری اطلاعات حساب ممکن نشد."));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setPasswordError("");

    if (user.has_password && !currentPassword) {
      setPasswordError("لطفاً رمز عبور فعلی خود را وارد کنید.");
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`رمز عبور جدید باید حداقل ${toPersianDigits(MIN_PASSWORD_LENGTH)} کاراکتر باشد.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("تکرار رمز عبور جدید با آن مطابقت ندارد.");
      return;
    }

    setSavingPassword(true);
    try {
      await authFetch<AuthMessageResponse>("/api/auth/set-password", {
        method: "POST",
        body: {
          current_password: user.has_password ? currentPassword : "",
          new_password: newPassword,
        },
      });
      setUser((prev) => (prev ? { ...prev, has_password: true } : prev));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setToast(user.has_password ? "رمز عبور با موفقیت تغییر یافت." : "رمز عبور برای حساب شما تنظیم شد.");
    } catch (error) {
      setPasswordError(apiErrorMessage(error, "ثبت رمز عبور ممکن نشد."));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSendEmailVerification = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setEmailError("");
    setDevToken("");

    const trimmed = emailInput.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setEmailError("لطفاً یک نشانی ایمیل معتبر وارد کنید.");
      return;
    }

    setSendingEmail(true);
    try {
      const res = await authFetch<SendEmailVerificationResponse>("/api/auth/send-email-verification", {
        method: "POST",
        body: { email: trimmed },
      });
      setUser((prev) =>
        prev
          ? {
              ...prev,
              email: res.email,
              email_verified: false,
            }
          : prev
      );
      if (res.dev_token) {
        setDevToken(res.dev_token);
      }
      setToast("لینک تأیید ایمیل ارسال شد.");
    } catch (error) {
      setEmailError(apiErrorMessage(error, "ارسال ایمیل تأیید ممکن نشد."));
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading) {
    return (
      <Card padding="lg" className="text-center text-[13px] text-[#687385]">
        در حال بارگذاری اطلاعات امنیتی حساب...
      </Card>
    );
  }

  if (loadError || !user) {
    return (
      <Card padding="lg" className="space-y-4 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-[#D92D43]" />
        <p className="text-[13px] font-medium text-[#1D2433]">
          {loadError || "دسترسی به تنظیمات حساب امکان‌پذیر نیست."}
        </p>
        <div className="flex justify-center">
          <Button variant="primary" size="sm" href="/login">
            ورود به حساب کاربری
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 text-right">
            <h2 className="text-[15px] font-bold text-[#1D2433]">وضعیت امنیت حساب</h2>
            <p className="text-[12px] text-[#687385]">
              شماره همراه ثبت‌شده:{" "}
              <span dir="ltr" className="font-bold text-[#1D2433]">
                {toPersianDigits(`0${user.phone}`)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={user.has_password ? "success" : "warning"}
              size="md"
              icon={user.has_password ? <ShieldCheck className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
            >
              {user.has_password ? "رمز عبور فعال" : "بدون رمز عبور"}
            </Badge>

            <Badge
              variant={user.email_verified ? "success" : "neutral"}
              size="md"
              icon={user.email_verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
            >
              {user.email_verified ? "ایمیل تأییدشده" : user.email ? "ایمیل در انتظار تأیید" : "ایمیل ثبت‌نشده"}
            </Badge>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1 text-right">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1D2433]">
              <KeyRound className="h-4 w-4 text-[#D92D43]" />
              <span>{user.has_password ? "تغییر رمز عبور" : "تنظیم رمز عبور"}</span>
            </h3>
            <p className="text-[12px] text-[#687385]">
              {user.has_password
                ? "برای تغییر رمز عبور، رمز فعلی و رمز جدید (حداقل ۸ کاراکتر) را وارد کنید."
                : "با تنظیم رمز عبور می‌توانید علاوه بر کد یک‌بارمصرف، با شماره همراه یا ایمیل و رمز وارد شوید."}
            </p>
          </div>

          <form onSubmit={handleSetPassword} className="space-y-4">
            {user.has_password && (
              <Input
                id="sec-current-password"
                label="رمز عبور فعلی"
                type="password"
                dir="ltr"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  setPasswordError("");
                }}
                autoComplete="current-password"
                placeholder="••••••••"
                className="text-left"
              />
            )}

            <Input
              id="sec-new-password"
              label="رمز عبور جدید"
              type="password"
              dir="ltr"
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
                setPasswordError("");
              }}
              autoComplete="new-password"
              placeholder="حداقل ۸ کاراکتر"
              className="text-left"
            />

            <Input
              id="sec-confirm-password"
              label="تکرار رمز عبور جدید"
              type="password"
              dir="ltr"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setPasswordError("");
              }}
              autoComplete="new-password"
              placeholder="تکرار رمز عبور جدید"
              error={passwordError}
              className="text-left"
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              isLoading={savingPassword}
              loadingText="در حال ذخیره..."
            >
              {user.has_password ? "ذخیره رمز عبور جدید" : "ثبت رمز عبور"}
            </Button>
          </form>
        </Card>

        <Card padding="lg" className="space-y-5">
          <div className="space-y-1 text-right">
            <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1D2433]">
              <Mail className="h-4 w-4 text-[#D92D43]" />
              <span>ایمیل و تأیید نشانی</span>
            </h3>
            <p className="text-[12px] text-[#687385]">
              {user.email
                ? `ایمیل فعلی: ${user.email}`
                : "نشانی ایمیل خود را برای ورود با رمز عبور و بازیابی حساب ثبت و تأیید کنید."}
            </p>
          </div>

          <form onSubmit={handleSendEmailVerification} className="space-y-4">
            <Input
              id="sec-email"
              label="نشانی ایمیل"
              type="email"
              dir="ltr"
              value={emailInput}
              onChange={(event) => {
                setEmailInput(event.target.value);
                setEmailError("");
              }}
              placeholder="name@company.ir"
              error={emailError}
              className="text-left"
            />

            <Button
              type="submit"
              variant="secondary"
              size="md"
              fullWidth
              isLoading={sendingEmail}
              loadingText="در حال ارسال..."
              disabled={Boolean(user.email_verified && emailInput.trim().toLowerCase() === user.email)}
            >
              {user.email_verified && emailInput.trim().toLowerCase() === user.email
                ? "ایمیل شما تأیید شده است"
                : "ارسال لینک تأیید ایمیل"}
            </Button>
          </form>

          {devToken && (
            <div className="space-y-2 rounded-[10px] border border-[#B2DDFF] bg-[#EFF8FF] p-3.5 text-right text-[12px] text-[#175CD3]">
              <p className="font-semibold">راهنمای محیط توسعه (توکن تأیید ایمیل):</p>
              <code dir="ltr" className="block break-all rounded bg-white/80 px-2 py-1 text-[11px] text-[#1D2433]">
                {devToken}
              </code>
              <Link
                href={`/verify-email?token=${encodeURIComponent(devToken)}`}
                className="inline-block font-bold text-[#D92D43] hover:underline"
              >
                باز کردن صفحه تأیید ایمیل با این توکن ←
              </Link>
            </div>
          )}
        </Card>
      </div>

      <Toast show={Boolean(toast)}>{toast}</Toast>
    </div>
  );
}
