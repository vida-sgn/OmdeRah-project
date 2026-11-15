// lib/format.ts
// تمام تبدیل‌های عدد، رقم فارسی/عربی و قالب‌بندی مشترک پروژه در همین فایل است.

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

/** تبدیل ارقام لاتین به فارسی */
export const toPersianDigits = (value: string | number): string =>
  String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);

/** تبدیل ارقام فارسی و عربی به لاتین */
export const toEnglishDigits = (value: string): string =>
  value
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));

/** فقط ارقام لاتین */
export const onlyDigits = (value: string): string => toEnglishDigits(value).replace(/\D/g, "");

/** برش ورودی عددی روی تعداد رقم مشخص */
export const clampDigits = (value: string, maxLength: number): string =>
  onlyDigits(value).slice(0, maxLength);

/** عدد با جداکننده هزارگان فارسی */
export const faNumber = (value: number): string => value.toLocaleString("fa-IR");

const groupDigits = (digits: string, pattern: number[]): string => {
  const persian = toPersianDigits(digits);
  let cursor = 0;
  return pattern
    .map((size) => {
      const chunk = persian.slice(cursor, cursor + size);
      cursor += size;
      return chunk;
    })
    .filter(Boolean)
    .join("-");
};

/** قالب نمایش شماره همراه: ۰۹۱۲-۳۴۵-۶۷۸۹ */
export const formatMobile = (digits: string): string =>
  digits ? groupDigits(digits, [4, 3, 4]) : "";

/** قالب نمایش تلفن ثابت: ۰۲۱-۹۱۰۸۲۰۰۰ */
export const formatLandline = (digits: string): string =>
  digits ? groupDigits(digits, [3, 8]) : "";

/** حجم فایل به فارسی */
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1)).replace(".", "٫")} مگابایت`;
};

/** تاریخ شمسی از ثانیه‌های یونیکس؛ مثل «۱۲ مهر ۱۴۰۵» */
export const faDate = (unixSeconds: number): string =>
  new Intl.DateTimeFormat("fa-IR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(unixSeconds * 1000));

/** ساعت از ثانیه‌های یونیکس؛ مثل «۱۰:۳۲» (زمان پیام‌ها) */
export const faClock = (unixSeconds: number): string =>
  new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" }).format(
    new Date(unixSeconds * 1000)
  );

/** برچسب زمانی نسبی از ثانیه‌های یونیکس؛ مثل «۳۰ دقیقه پیش» و «دیروز» */
export const faRelativeTime = (unixSeconds: number): string => {
  const diffSeconds = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds);
  if (diffSeconds < 60) return "همین حالا";

  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه پیش`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${toPersianDigits(hours)} ساعت پیش`;

  const days = Math.floor(hours / 24);
  return days === 1 ? "دیروز" : `${toPersianDigits(days)} روز پیش`;
};

/** نمایش مختصات جغرافیایی با چهار رقم اعشار فارسی */
export const formatCoordinate = (value: number): string =>
  toPersianDigits(value.toFixed(4).replace(".", "٫"));

/** اعتبارسنجی کد ملی ۱۰ رقمی ایران */
export const isValidNationalCode = (code: string): boolean => {
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;
  const checksum = Number(code[9]);
  const sum = Array.from({ length: 9 }).reduce<number>(
    (total, _, index) => total + Number(code[index]) * (10 - index),
    0
  );
  const remainder = sum % 11;
  return remainder < 2 ? checksum === remainder : checksum === 11 - remainder;
};

/** اعتبارسنجی شماره همراه ایران (بدون صفر ابتدایی) */
export const isValidMobile = (digits: string): boolean => /^9\d{9}$/.test(digits);

/** اعتبارسنجی کد پستی ۱۰ رقمی */
export const isValidPostalCode = (digits: string): boolean =>
  /^\d{10}$/.test(digits) && !/^(\d)\1{9}$/.test(digits);
