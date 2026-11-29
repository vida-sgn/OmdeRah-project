// components/admin/adminLabels.ts
import type { BadgeVariant } from "@/components/ui/Badge";
import type { AccountRole, ApiOrderStatus, ApiProductStatus, ApiRegistrationStatus } from "@/lib/api";

export const REGISTRATION_STATUS_META: Record<
  ApiRegistrationStatus,
  { label: string; variant: BadgeVariant }
> = {
  draft: { label: "پیش‌نویس", variant: "neutral" },
  submitted: { label: "در انتظار بررسی", variant: "warning" },
  under_review: { label: "در حال بررسی", variant: "info" },
  approved: { label: "تأییدشده", variant: "success" },
  rejected: { label: "ردشده", variant: "danger" },
  suspended: { label: "تعلیق‌شده", variant: "danger" },
};

export const PRODUCT_STATUS_META: Record<
  ApiProductStatus,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "در انتظار تأیید", variant: "warning" },
  approved: { label: "تأییدشده", variant: "success" },
  hidden: { label: "مخفی", variant: "neutral" },
};

export const ORDER_STATUS_META: Record<
  ApiOrderStatus,
  { label: string; variant: BadgeVariant }
> = {
  producing: { label: "در حال تولید", variant: "warning" },
  loaded: { label: "بارگیری‌شده", variant: "danger" },
  transit: { label: "در مسیر", variant: "info" },
  delivered: { label: "تحویل‌شده", variant: "success" },
};

export const ROLE_LABELS: Record<AccountRole, string> = {
  buyer: "خریدار",
  seller: "تأمین‌کننده",
  admin: "مدیر",
};
