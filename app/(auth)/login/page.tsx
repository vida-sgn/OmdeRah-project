// app/(auth)/login/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { BarChart3, MessageSquare, ShieldCheck } from "lucide-react";
import AuthForm from "@/components/auth/AuthForm";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import type { AccountRole } from "@/lib/api";
import { site } from "@/lib/site";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "تأمین‌کنندگان تأییدشده",
    description: "هویت و مدارک فروشندگان پیش از عرضه کالا بررسی می‌شود.",
  },
  {
    icon: MessageSquare,
    title: "مذاکره مستقیم و بی‌واسطه",
    description: "با تولیدکننده یا عمده‌فروش صحبت کنید؛ بدون هزینه واسطه.",
  },
  {
    icon: BarChart3,
    title: "مقایسه شفاف پیشنهادها",
    description: "قیمت، موجودی و شرایط حمل را کنار هم ببینید.",
  },
];

export default function LoginPage() {
  const router = useRouter();

  // نقش از پاسخ API خوانده می‌شود (تب تأمین‌کننده با نقش seller برمی‌گردد)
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
        <div className="mx-auto flex h-16 max-w-[1140px] items-center justify-between gap-4 px-6">
          <Logo size="sm" />

          <div className="flex items-center gap-4">
            <span className="hidden text-[11px] text-[#687385] sm:inline-block">
              پشتیبانی: {site.phone}
            </span>
            <Button variant="secondary" size="xs" href="/">
              بازگشت به بازار
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1060px] flex-1 px-6 py-10">
        <div className="grid overflow-hidden rounded-[16px] border border-[#DFE3EB] bg-white shadow-sm lg:grid-cols-12">
          <div className="order-1 p-7 sm:p-10 lg:order-1 lg:col-span-7">
            <div className="mx-auto max-w-[420px]">
              <AuthForm onSuccess={handleSuccess} />
            </div>
          </div>

          <aside className="order-2 space-y-6 bg-[#1D2433] p-7 text-white sm:p-10 lg:order-2 lg:col-span-5">
            <div className="space-y-2 text-right">
              <span className="text-[11px] font-medium text-gray-400">بازار عمده کسب‌وکارها</span>
              <h2 className="text-[22px] font-bold leading-8">
                خرید عمده، یک جستجو تا تأمین‌کننده
              </h2>
              <p className="text-[12px] leading-6 text-gray-300">
                با یک حساب کاربری، هم درخواست خرید ثبت کنید و هم فروشگاه عمده خود را مدیریت کنید.
              </p>
            </div>

            <ul className="space-y-4 border-t border-white/10 pt-5">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <li key={benefit.title} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-[#F97066]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="space-y-0.5 text-right">
                      <p className="text-[13px] font-bold text-white">{benefit.title}</p>
                      <p className="text-[11px] leading-5 text-gray-300">{benefit.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-right">
              <div>
                <div className="text-[18px] font-bold text-white">۱۲۰,۰۰۰+</div>
                <div className="text-[10px] text-gray-400">کالای عمده</div>
              </div>
              <div>
                <div className="text-[18px] font-bold text-white">۸,۵۰۰+</div>
                <div className="text-[10px] text-gray-400">تأمین‌کننده</div>
              </div>
            </div>
          </aside>
        </div>

        <p className="pt-4 text-center text-[11px] text-[#98A2B3]">
          ورود با شماره همراه انجام می‌شود؛ در این نمونه کد تأیید نمایشی است.
        </p>
      </main>

      <footer className="border-t border-[#DFE3EB] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-2 px-6 py-4 text-[11px] text-[#687385] sm:flex-row">
          <span>{site.copyright}</span>
          <a href={site.phoneHref} className="hover:text-[#D92D43]">
            مشاوره خرید: {site.phone}
          </a>
        </div>
      </footer>
    </div>
  );
}
