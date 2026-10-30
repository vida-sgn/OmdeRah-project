// app/(dashboard)/buyer/dashboard/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import ProgressBar from "@/components/ui/ProgressBar";
import Toast from "@/components/ui/Toast";
import { toPersianDigits } from "@/lib/format";
import {
  Box,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";

type OrderStatus = "producing" | "loaded" | "transit" | "delivered";

type OrderItem = {
  id: string;
  date: string;
  productTitle: string;
  unitPrice: string;
  image: string;
  supplierName: string;
  supplierLocation: string;
  quantity: string;
  totalPrice: string;
  statusType: OrderStatus;
  statusLabel: string;
};

const ORDERS: OrderItem[] = [
  {
    id: "۱۴۰۵-۰۸۴۲",
    date: "۱۲ مهر ۱۴۰۵",
    productTitle: "برنج طارم هاشمی درجه یک",
    unitPrice: "هر کیلو ۱۳۰,۰۰۰ تومان",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80",
    supplierName: "شالیکوبی خوشه طلایی",
    supplierLocation: "مازندران · بابل",
    quantity: "۱,۰۰۰ کیلوگرم",
    totalPrice: "۱۳۰,۰۰۰,۰۰۰",
    statusType: "producing",
    statusLabel: "در حال تولید",
  },
  {
    id: "۱۴۰۵-۰۸۳۹",
    date: "۱۱ مهر ۱۴۰۵",
    productTitle: "پسته اکبری صادراتی",
    unitPrice: "هر کیلو ۸۴۰,۰۰۰ تومان",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=300&q=80",
    supplierName: "خشکبار سبز کرمان",
    supplierLocation: "کرمان",
    quantity: "۱۰۰ کیلوگرم",
    totalPrice: "۸۴,۰۰۰,۰۰۰",
    statusType: "loaded",
    statusLabel: "بارگیری‌شده",
  },
  {
    id: "۱۴۰۵-۰۸۳۳",
    date: "۱۰ مهر ۱۴۰۵",
    productTitle: "برنج فجر سورت‌شده",
    unitPrice: "هر کیلو ۹۸,۰۰۰ تومان",
    image: "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
    supplierName: "تعاونی شالیکاران خزر",
    supplierLocation: "مازندران · آمل",
    quantity: "۵۰۰ کیلوگرم",
    totalPrice: "۴۹,۰۰۰,۰۰۰",
    statusType: "transit",
    statusLabel: "در مسیر",
  },
  {
    id: "۱۴۰۵-۰۸۲۱",
    date: "۸ مهر ۱۴۰۵",
    productTitle: "برنج صدری دم‌سیاه گیلان",
    unitPrice: "هر کیلو ۱۶۰,۰۰۰ تومان",
    image: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=300&q=80",
    supplierName: "بازرگانی برنج شمال",
    supplierLocation: "گیلان · رشت",
    quantity: "۳۰۰ کیلوگرم",
    totalPrice: "۴۸,۰۰۰,۰۰۰",
    statusType: "delivered",
    statusLabel: "تحویل‌شده",
  },
  {
    id: "۱۴۰۵-۰۸۱۵",
    date: "۶ مهر ۱۴۰۵",
    productTitle: "برنج نیم‌دانه هاشمی",
    unitPrice: "هر کیلو ۸۲,۰۰۰ تومان",
    image: "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
    supplierName: "عمده‌فروشی دانه سبز",
    supplierLocation: "تهران · بازار مولوی",
    quantity: "۲۰۰ کیلوگرم",
    totalPrice: "۱۶,۴۰۰,۰۰۰",
    statusType: "delivered",
    statusLabel: "تحویل‌شده",
  },
];

const STATUS_BADGES: Record<OrderStatus, { variant: BadgeVariant; icon?: React.ReactNode }> = {
  producing: { variant: "warning", icon: <Clock className="h-3 w-3" /> },
  loaded: { variant: "danger" },
  transit: { variant: "info", icon: <Truck className="h-3 w-3" /> },
  delivered: { variant: "success", icon: <CheckCircle2 className="h-3 w-3" /> },
};

const CREDIT_LIMIT = 500_000_000;
const CREDIT_USED = 180_000_000;

export default function BuyerDashboardPage() {
  const [requestText, setRequestText] = useState(
    "خرید ۱,۰۰۰ کیلوگرم برنج طارم هاشمی · تحویل در تهران"
  );
  const [activeRequestsCount, setActiveRequestsCount] = useState(8);
  const [requestPublishedToast, setRequestPublishedToast] = useState(false);
  const [creditModalOpen, setCreditModalOpen] = useState(false);

  const remainingCredit = CREDIT_LIMIT - CREDIT_USED;
  const usedPercent = Math.round((CREDIT_USED / CREDIT_LIMIT) * 100);

  const handlePublishRequest = (event: React.FormEvent) => {
    event.preventDefault();
    if (!requestText.trim()) return;

    setActiveRequestsCount((count) => count + 1);
    setRequestPublishedToast(true);
    window.setTimeout(() => setRequestPublishedToast(false), 3000);
  };

  return (
    <div className="space-y-5">
      <Toast show={requestPublishedToast}>
        درخواست خرید عمده شما با موفقیت برای تأمین‌کنندگان منتشر شد!
      </Toast>

      <Modal
        open={creditModalOpen}
        onClose={() => setCreditModalOpen(false)}
        size="sm"
        ariaLabel="جزئیات اعتبار خرید امانی"
      >
        <ModalHeader
          icon={<ShieldCheck className="h-5 w-5" />}
          title="جزئیات اعتبار خرید امانی"
          onClose={() => setCreditModalOpen(false)}
        />
        <ModalBody className="space-y-2.5 text-[12px]">
          {[
            { label: "سقف کل اعتبار مصوب", value: "۵۰۰,۰۰۰,۰۰۰ تومان", tone: "text-[#1D2433]" },
            { label: "اعتبار استفاده‌شده", value: "۱۸۰,۰۰۰,۰۰۰ تومان", tone: "text-[#D92D43]" },
            { label: "مانده قابل استفاده", value: "۳۲۰,۰۰۰,۰۰۰ تومان", tone: "text-[#169B62]" },
          ].map((row, index, rows) => (
            <div
              key={row.label}
              className={`flex justify-between gap-3 py-1.5 ${
                index < rows.length - 1 ? "border-b border-[#F1F3F7]" : ""
              }`}
            >
              <span className="text-[#687385]">{row.label}</span>
              <span className={`font-bold ${row.tone}`}>{row.value}</span>
            </div>
          ))}
        </ModalBody>
        <ModalFooter className="sm:justify-end">
          <Button variant="primary" size="md" fullWidth onClick={() => setCreditModalOpen(false)}>
            متوجه شدم
          </Button>
        </ModalFooter>
      </Modal>

      {/* مشخصات حساب + سقف اعتبار */}
      <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
        <DashboardPageHeader
          className="lg:col-span-7"
          eyebrow="حساب خریدار / نمای کلی"
          title="بازرگانی سپهر"
          description="نمای کلی خریدها، درخواست‌ها و اعتبار کسب‌وکار شما"
          badge={
            <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
              هویت تأییدشده
            </Badge>
          }
          meta={
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>دوشنبه ۱۳ مهر ۱۴۰۵ · آخرین به‌روزرسانی ۱۰:۳۰</span>
            </span>
          }
        />

        <Card className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#1D2433]">
              <ShieldCheck className="h-4 w-4 text-[#D92D43]" />
              <span>سقف اعتبار خرید امانی</span>
            </div>
            <Button variant="outline-brand" size="xs" onClick={() => setCreditModalOpen(true)}>
              جزئیات اعتبار
            </Button>
          </div>

          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-[#1D2433]">۵۰۰,۰۰۰,۰۰۰</span>
            <span className="text-[11px] text-[#687385]">تومان</span>
          </div>

          <ProgressBar
            value={usedPercent}
            label="اعتبار استفاده‌شده"
            valueLabel={`${toPersianDigits(usedPercent)}٪`}
            trackClassName="bg-[#E4E7EC]"
          />

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#687385]">استفاده‌شده: ۱۸۰ میلیون</span>
            <span className="font-bold text-[#1D2433]">
              قابل استفاده: {toPersianDigits(Math.round(remainingCredit / 1_000_000))} میلیون
            </span>
          </div>
        </Card>
      </div>

      {/* کارت‌های آماری */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <StatCard
          highlight
          icon={<ClipboardList className="h-4 w-4" />}
          label="درخواست‌های خرید فعال"
          value={toPersianDigits(activeRequestsCount)}
          footnote="در حال دریافت پیشنهاد تأمین‌کنندگان"
          actionLabel="مدیریت درخواست‌ها"
          actionHref="/buyer/dashboard"
        />

        <StatCard
          highlight
          icon={<Sparkles className="h-4 w-4" />}
          label="مذاکرات هوش مصنوعی در جریان"
          value="۳"
          footnote="در حال بررسی قیمت و شرایط تأمین"
          actionLabel="مشاهده وضعیت مذاکرات"
          actionHref="/buyer/negotiations"
        />

        <StatCard
          highlight
          icon={<FileText className="h-4 w-4" />}
          label="پیش‌فاکتورهای در انتظار"
          value="۴"
          footnote="نیازمند بررسی و تأیید شما"
          actionLabel="بررسی پیش‌فاکتورها"
          actionHref="/buyer/negotiations"
        />
      </div>

      {/* انتشار درخواست خرید */}
      <Card tone="brand" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#1D2433]">
            <PlusCircle className="h-4 w-4 text-[#D92D43]" />
            <span>درخواست خرید عمده جدید منتشر کنید</span>
          </div>
          <span className="text-[11px] text-[#687385]">رایگان و بدون واسطه</span>
        </div>

        <form onSubmit={handlePublishRequest} className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start">
          <Input
            id="quick-request"
            value={requestText}
            onChange={(event) => setRequestText(event.target.value)}
            placeholder="کالا، مقدار و مقصد را بنویسید..."
            aria-label="متن درخواست خرید"
            containerClassName="flex-1"
            rightElement={<Box className="h-4 w-4" />}
            className="text-right"
          />

          <Button type="submit" variant="primary" size="md" className="sm:mt-0">
            انتشار درخواست
          </Button>
        </form>

        <p className="text-right text-[11px] text-[#687385]">
          کالا، مقدار و مقصد را بنویسید؛ با یک کلیک درخواست شما برای تأمین‌کنندگان مرتبط منتشر
          می‌شود.
        </p>
      </Card>

      {/* سفارش‌های اخیر */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1 text-right">
            <h2 className="text-[16px] font-bold text-[#1D2433]">سفارش‌های اخیر</h2>
            <p className="text-[11px] text-[#687385]">۵ سفارش · ۳ در جریان · ۲ تحویل‌شده</p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button variant="secondary" size="xs" className="rounded-full">
              ۳۰ روز گذشته
            </Button>
            <Button variant="outline-brand" size="xs">
              همه سفارش‌ها
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto thin-scrollbar">
          <div className="min-w-[880px]">
            <div className="grid grid-cols-12 items-center border-y border-[#DFE3EB] bg-[#F7F8FA] px-5 py-2.5 text-[11px] font-medium text-[#687385]">
              <div className="col-span-2 text-right">شناسه سفارش</div>
              <div className="col-span-3 text-right">کالا</div>
              <div className="col-span-2 text-right">تأمین‌کننده</div>
              <div className="col-span-2 text-center">مقدار</div>
              <div className="col-span-1 text-center">قیمت کل</div>
              <div className="col-span-2 text-left">مرحله تحویل</div>
            </div>

            <div className="divide-y divide-[#F1F3F7]">
              {ORDERS.map((order) => {
                const status = STATUS_BADGES[order.statusType];

                return (
                  <div
                    key={order.id}
                    className="grid grid-cols-12 items-center px-5 py-3.5 transition-colors hover:bg-[#FAFBFD]"
                  >
                    <div className="col-span-2 space-y-0.5 text-right">
                      <div className="text-[12px] font-bold text-[#1D2433]">{order.id}</div>
                      <div className="text-[10px] text-[#98A2B3]">{order.date}</div>
                    </div>

                    <div className="col-span-3 flex min-w-0 items-center gap-3">
                      <div className="relative h-10 w-11 shrink-0 overflow-hidden rounded-[8px] border border-[#DFE3EB] bg-[#F2F4F7]">
                        <Image
                          src={order.image}
                          alt={order.productTitle}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-0.5 text-right">
                        <Link
                          href="/product"
                          className="block truncate text-[12px] font-bold text-[#1D2433] hover:text-[#D92D43]"
                        >
                          {order.productTitle}
                        </Link>
                        <div className="truncate text-[10px] text-[#687385]">{order.unitPrice}</div>
                      </div>
                    </div>

                    <div className="col-span-2 space-y-0.5 text-right">
                      <div className="text-[12px] font-bold text-[#1D2433]">{order.supplierName}</div>
                      <div className="text-[10px] text-[#98A2B3]">{order.supplierLocation}</div>
                    </div>

                    <div className="col-span-2 text-center text-[12px] font-bold text-[#1D2433]">
                      {order.quantity}
                    </div>

                    <div className="col-span-1 space-y-0.5 text-center">
                      <div className="text-[12px] font-bold text-[#1D2433]">{order.totalPrice}</div>
                      <div className="text-[10px] text-[#98A2B3]">تومان</div>
                    </div>

                    <div className="col-span-2 flex justify-end">
                      <Badge variant={status.variant} icon={status.icon}>
                        {order.statusLabel}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-5 py-3 text-[11px] text-[#687385]">
          <span>مبالغ کالا بدون هزینه حمل نمایش داده می‌شوند.</span>
          <span>نمایش ۵ سفارش اخیر</span>
        </div>
      </Card>
    </div>
  );
}
