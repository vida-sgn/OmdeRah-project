// lib/cn.ts
// ترکیب کلاس‌های شرطی بدون وابستگی اضافه.
type ClassValue = string | false | null | undefined;

export function cn(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}

export default cn;
