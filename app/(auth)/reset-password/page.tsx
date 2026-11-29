// app/(auth)/reset-password/page.tsx
"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Logo from "@/components/ui/Logo";
import type { AccountRole } from "@/lib/api";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const handleSuccess = (role: AccountRole) => {
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    router.push(role === "buyer" ? "/buyer/dashboard" : "/seller/dashboard");
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA]" dir="rtl">
      <header className="w-full border-b border-[#DFE3EB] bg-white">
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between px-6">
          <Logo size="sm" />
          <Button variant="secondary" size="xs" href="/login">
            صفحه ورود
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[460px] flex-1 items-center px-6 py-12">
        <Card padding="lg" className="w-full">
          <AuthForm
            showRoleTabs={false}
            initialMode="forgot"
            initialResetToken={token}
            onSuccess={handleSuccess}
          />
        </Card>
      </main>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}
