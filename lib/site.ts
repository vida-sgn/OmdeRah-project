// lib/site.ts
// داده‌های ثابت برند، ناوبری و فوتر؛ تنها منبع حقیقت برای متن‌های تکراری.

export const site = {
  name: "عمده‌راه",
  description:
    "عمده‌راه، مسیر کوتاه‌تر ارتباط کسب‌وکارهاست؛ بازار آنلاین خرید و فروش عمده برای پیدا کردن کالای مناسب و ساختن همکاری‌های ماندگار.",
  tagline: "خرید عمده، یک جستجو تا تأمین‌کننده",
  phone: "۰۲۱-۹۱۰۸۲۰۰۰",
  phoneHref: "tel:+982191082000",
  supportHours: "شنبه تا پنج‌شنبه، ساعت ۹ تا ۱۸",
  copyright: "© ۱۴۰۵ عمده‌راه. تمامی حقوق محفوظ است.",
  trustLine: "تجارت شفاف، ارتباط مستقیم، رشد مشترک",
} as const;

export type NavLink = { label: string; href: string };

export const mainNav: NavLink[] = [
  { label: "کالاهای عمده", href: "/search" },
  { label: "درخواست‌های خرید", href: "/buyer/dashboard" },
  { label: "فروشنده شوید", href: "/supplier-register" },
  { label: "پنل فروشنده", href: "/seller/dashboard" },
];

export type FooterColumn = { title: string; links: NavLink[] };

// فقط مسیرهای واقعی پروژه؛ افزودن صفحه جدید یعنی افزودن لینکش به همین جدول
export const footerColumns: FooterColumn[] = [
  {
    title: "برای خریداران",
    links: [
      { label: "جستجوی کالا", href: "/search" },
      { label: "تأمین‌کنندگان", href: "/suppliers" },
      { label: "ثبت درخواست خرید", href: "/buyer/dashboard" },
      { label: "مذاکرات و پیش‌فاکتورها", href: "/buyer/negotiations" },
    ],
  },
  {
    title: "برای فروشندگان",
    links: [
      { label: "ثبت‌نام تأمین‌کننده", href: "/supplier-register" },
      { label: "پنل فروشنده", href: "/seller/dashboard" },
      { label: "گفتگو با خریداران", href: "/seller/chat" },
    ],
  },
  {
    title: "همراه شما",
    links: [
      { label: "ورود یا ثبت‌نام", href: "/login" },
      // اولین کالای منتخب صفحه اصلی؛ /product بدون شناسه صفحه ۴۰۴ می‌داد
      { label: "کالای منتخب هفته", href: "/product?id=1" },
      { label: "پشتیبانی تلفنی", href: site.phoneHref },
    ],
  },
];

export const socialLinks = [
  { id: "telegram", label: "تلگرام", href: "#" },
  { id: "linkedin", label: "لینکدین", href: "#" },
  { id: "instagram", label: "اینستاگرام", href: "#" },
] as const;

/** مرحله‌های ثبت‌نام تأمین‌کننده؛ همین ترتیب در استپر و فوتر استفاده می‌شود */
export const supplierSteps = [
  { id: 1, label: "اطلاعات کسب‌وکار", href: "/supplier-register" },
  { id: 2, label: "مجوزها و احراز هویت", href: "/supplier-register/legal-status" },
  { id: 3, label: "موقعیت انبار", href: "/supplier-register/address" },
  { id: 4, label: "بازبینی و ارسال", href: "/supplier-register/review" },
] as const;

export const totalSupplierSteps = supplierSteps.length;
