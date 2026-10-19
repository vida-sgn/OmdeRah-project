  import Link from "next/link";
  import { ShieldCheck, Phone, Send } from "lucide-react";

  export default function Footer() {
    return (
      <footer className="w-full bg-white border-t border-[#DFE3EB] mt-16" dir="rtl">
        <div className="max-w-[1280px] mx-auto px-6 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#F1F3F7]">
            {/* ستون ۱: معرفی عمده‌راه (۴ ستون از ۱۲) */}
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[8px] bg-[#D92D43] flex items-center justify-center text-white">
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
                <span className="text-[19px] font-bold text-[#1D2433]">
                  عمده‌راه
                </span>
              </div>
              <p className="text-[13px] text-[#687385] leading-6 max-w-sm">
                عمده‌راه، مسیر کوتاه‌تر ارتباط کسب‌وکارهاست؛ بازار آنلاین خرید و
                فروش عمده برای پیدا کردن کالای مناسب و ساختن همکاری‌های ماندگار.
              </p>
            </div>

            {/* ستون ۲: برای خریداران (۲ ستون) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                برای خریداران
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#687385]">
                <li>
                  <Link href="/search" className="hover:text-[#D92D43]">
                    جستجوی کالا
                  </Link>
                </li>
                <li>
                  <Link href="/buyer/dashboard" className="hover:text-[#D92D43]">
                    ثبت درخواست خرید
                  </Link>
                </li>
                <li>
                  <Link href="/suppliers" className="hover:text-[#D92D43]">
                    تأمین‌کنندگان معتبر
                  </Link>
                </li>
                <li>
                  <Link href="/guide" className="hover:text-[#D92D43]">
                    راهنمای خرید امن
                  </Link>
                </li>
              </ul>
            </div>

            {/* ستون ۳: برای فروشندگان (۲ ستون) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                برای فروشندگان
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#687385]">
                <li>
                  <Link
                    href="/supplier-register"
                    className="hover:text-[#D92D43]"
                  >
                    ثبت‌نام تأمین‌کننده
                  </Link>
                </li>
                <li>
                  <Link href="/seller/dashboard" className="hover:text-[#D92D43]">
                    ساخت فروشگاه
                  </Link>
                </li>
                <li>
                  <Link href="/requests" className="hover:text-[#D92D43]">
                    درخواست‌های خرید
                  </Link>
                </li>
                <li>
                  <Link href="/seller-guide" className="hover:text-[#D92D43]">
                    راهنمای فروش عمده
                  </Link>
                </li>
              </ul>
            </div>

            {/* ستون ۴: همراه شما (۲ ستون) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-[14px] font-bold text-[#1D2433]">همراه شما</h4>
              <ul className="space-y-2.5 text-[13px] text-[#687385]">
                <li>
                  <Link href="/contact" className="hover:text-[#D92D43]">
                    تماس با ما
                  </Link>
                </li>
                <li>
                  <Link href="/support" className="hover:text-[#D92D43]">
                    مرکز پشتیبانی
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#D92D43]">
                    قوانین و مقررات
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-[#D92D43]">
                    حریم خصوصی
                  </Link>
                </li>
              </ul>
            </div>

            {/* ستون ۵: در ارتباط باشیم (۲ ستون) */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-[14px] font-bold text-[#1D2433]">
                در ارتباط باشیم
              </h4>
              <p className="text-[12px] text-[#687385]">
                شنبه تا پنج‌شنبه، ساعت ۹ تا ۱۸
              </p>

              {/* شماره تماس به همراه آیکون تلفن */}
              <div className="flex items-center gap-2 pt-1">
                <Phone className="w-4 h-4 text-[#D92D43]" />
                <span className="text-[15px] font-bold text-[#1D2433]" dir="ltr">
                  ۰۲۱-۹۱۰۸۲۰۰۰
                </span>
              </div>

              {/* آیکون‌های شبکه‌های اجتماعی */}
              <div className="flex items-center gap-2 pt-1">
                {/* تلگرام */}
                <span className="w-9 h-9 rounded-[8px] border border-[#DFE3EB] flex items-center justify-center text-[#1D2433] hover:border-[#D92D43] hover:text-[#D92D43] transition-colors cursor-pointer">
                  <Send className="w-4 h-4" />
                </span>

                {/* لینکدین */}
                <span className="w-9 h-9 rounded-[8px] border border-[#DFE3EB] flex items-center justify-center text-[#1D2433] hover:border-[#D92D43] hover:text-[#D92D43] transition-colors cursor-pointer">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </span>

                {/* اینستاگرام */}
                <span className="w-9 h-9 rounded-[8px] border border-[#DFE3EB] flex items-center justify-center text-[#1D2433] hover:border-[#D92D43] hover:text-[#D92D43] transition-colors cursor-pointer">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* کپی‌رایت پایین فوتر */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[12px] text-[#687385] gap-4">
            <p>© ۱۴۰۵ عمده‌راه. تمامی حقوق محفوظ است.</p>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D92D43]" />
              <span>تجارت شفاف، ارتباط مستقیم، رشد مشترک</span>
            </div>
          </div>
        </div>
      </footer>
    );
  }