// lib/orders.ts
// نگاشت‌های مشترک مرحله‌های سفارش؛ مقدارهای ذخیره‌شده در بک‌اند همان
// statusType جدول سفارش‌های خریدار است و برچسب فارسی در فرانت ساخته می‌شود.

import type { ApiOrderStatus } from "@/lib/api";
import type { BadgeVariant } from "@/components/ui/Badge";

/** ترتیب مرحله‌های تحویل؛ هر سفارش فقط یک پله به جلو می‌رود */
export const ORDER_STAGES: ApiOrderStatus[] = ["producing", "loaded", "transit", "delivered"];

/** برچسب فارسی هر مرحله؛ همان متن‌های جدول سفارش‌های خریدار */
export const ORDER_STATUS_LABELS: Record<ApiOrderStatus, string> = {
  producing: "در حال تولید",
  loaded: "بارگیری‌شده",
  transit: "در مسیر",
  delivered: "تحویل‌شده",
};

/** رنگ نشان هر مرحله؛ مثل نقشه صفحه سفارش‌های خریدار */
export const ORDER_STATUS_VARIANTS: Record<ApiOrderStatus, BadgeVariant> = {
  producing: "warning",
  loaded: "danger",
  transit: "info",
  delivered: "success",
};

/** برچسب دکمه انتقال به مرحله بعد؛ null یعنی سفارش تحویل شده است */
export const NEXT_ORDER_LABELS: Record<ApiOrderStatus, string | null> = {
  producing: "ثبت بارگیری",
  loaded: "ارسال به مسیر",
  transit: "ثبت تحویل",
  delivered: null,
};

/** مرحله بعدی سفارش؛ null برای آخرین مرحله یا مقدار ناشناخته */
export const nextOrderStatus = (status: ApiOrderStatus): ApiOrderStatus | null => {
  const index = ORDER_STAGES.indexOf(status);
  return index >= 0 && index < ORDER_STAGES.length - 1 ? ORDER_STAGES[index + 1] : null;
};
