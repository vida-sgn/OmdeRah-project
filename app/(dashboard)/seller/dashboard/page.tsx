// app/(dashboard)/seller/dashboard/page.tsx
"use client";

import { useState } from "react";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import ProgressBar from "@/components/ui/ProgressBar";
import Toast from "@/components/ui/Toast";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calendar,
  Clock,
  Eye,
  Plus,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";

type BotStatus = "confirm_needed" | "shipping_check" | "near_floor" | "bot_replied";

type BotNegotiationRow = {
  id: number;
  buyerName: string;
  buyerMeta: string;
  inquiryText: string;
  inquirySub: string;
  productName: string;
  productVolume: string;
  botPrice: string;
  statusType: BotStatus;
  statusLabel: string;
  timeLabel: string;
  highlighted: boolean;
};

const BOT_NEGOTIATIONS: BotNegotiationRow[] = [
  {
    id: 1,
    buyerName: "بازرگانی سپهر",
    buyerMeta: "تهران · خریدار تأییدشده",
    inquiryText: "درخواست تخفیف برای خرید ۵ تن",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج طارم هاشمی",
    productVolume: "۵,۰۰۰ کیلوگرم",
    botPrice: "۱۲۶,۰۰۰",
    statusType: "confirm_needed",
    statusLabel: "نیازمند تأیید",
    timeLabel: "۱۰:۴۵ · همین حالا",
    highlighted: true,
  },
  {
    id: 2,
    buyerName: "پخش مواد غذایی آریا",
    buyerMeta: "اصفهان · ۳ خرید پیشین",
    inquiryText: "تحویل ۵ سه‌شنبه در انبار اصفهان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج فجر سورت‌شده",
    productVolume: "۲,۰۰۰ کیلوگرم",
    botPrice: "۹۸,۰۰۰",
    statusType: "shipping_check",
    statusLabel: "بررسی حمل",
    timeLabel: "۱۰:۴۲ · ۳ دقیقه پیش",
    highlighted: false,
  },
  {
    id: 3,
    buyerName: "فروشگاه زنجیره‌ای بهار",
    buyerMeta: "شیراز · خریدار تأییدشده",
    inquiryText: "پیشنهاد خریدار: هر کیلو ۱۵۵,۰۰۰ تومان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج صدری دم‌سیاه",
    productVolume: "۱,۵۰۰ کیلوگرم",
    botPrice: "۱۵۸,۰۰۰",
    statusType: "near_floor",
    statusLabel: "قیمت نزدیک کف",
    timeLabel: "۱۰:۳۸ · ۷ دقیقه پیش",
    highlighted: true,
  },
  {
    id: 4,
    buyerName: "عمده‌فروشی دانه سبز",
    buyerMeta: "کرج · ۱ خرید پیشین",
    inquiryText: "استعلام موجودی و بسته‌بندی ۱۰ کیلویی",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    productName: "برنج نیم‌دانه هاشمی",
    productVolume: "۸۰۰ کیلوگرم",
    botPrice: "۸۲,۰۰۰",
    statusType: "bot_replied",
    statusLabel: "پاسخ ربات",
    timeLabel: "۱۰:۳۱ · ۱۴ دقیقه پیش",
    highlighted: false,
  },
];

const BOT_STATUS_BADGE: Record<BotStatus, { variant: BadgeVariant; icon: React.ReactNode }> = {
  confirm_needed: { variant: "warning", icon: <Clock className="h-3 w-3" /> },
  shipping_check: { variant: "info", icon: <Truck className="h-3 w-3" /> },
  near_floor: { variant: "warning", icon: <AlertTriangle className="h-3 w-3" /> },
  bot_replied: { variant: "info", icon: <Bot className="h-3 w-3" /> },
};

const CHART_POINTS = [
  { day: "۱", x: 640, mehrY: 162, shahrivarY: 162, mehrTon: "۲٫۱", shahrivarTon: "۱٫۸", growth: "+۱۶٫۶٪" },
  { day: "۴", x: 495, mehrY: 142, shahrivarY: 148, mehrTon: "۸٫۴", shahrivarTon: "۷٫۲", growth: "+۱۶٫۷٪" },
  { day: "۷", x: 345, mehrY: 112, shahrivarY: 122, mehrTon: "۱۲٫۱", shahrivarTon: "۱۰٫۷", growth: "+۱۳٫۱٪" },
  { day: "۱۰", x: 195, mehrY: 78, shahrivarY: 96, mehrTon: "۲۱٫۵", shahrivarTon: "۱۸٫۴", growth: "+۱۶٫۸٪" },
  { day: "۱۳", x: 45, mehrY: 42, shahrivarY: 60, mehrTon: "۲۹٫۸", shahrivarTon: "۲۵٫۶", growth: "+۱۶٫۴٪" },
];

const FUNNEL = [
  { label: "ورود از ترب", value: "۳,۸۲۰", width: 100 },
  { label: "استعلام واجد شرایط", value: "۸۵۶", width: 62 },
  { label: "معامله نهایی", value: "۷۲", width: 24 },
];

export default function SellerDashboardPage() {
  const [chartMode, setChartMode] = useState<"cumulative" | "daily">("cumulative");
  const [hoveredDay, setHoveredDay] = useState(7);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [reportToast, setReportToast] = useState(false);

  const activePoint = CHART_POINTS.find((point) => Number(point.day) === hoveredDay) ?? CHART_POINTS[2];

  const handleDownloadReport = () => {
    setReportToast(true);
    window.setTimeout(() => setReportToast(false), 2500);
  };

  return (
    <div className="space-y-5" dir="rtl">
      <Toast show={reportToast}>گزارش عملکرد فروش (۱ تا ۱۳ مهر ۱۴۰۵) آماده دانلود شد.</Toast>

      <Modal
        open={showAddProductModal}
        onClose={() => setShowAddProductModal(false)}
        size="md"
        ariaLabel="افزودن کالای عمده جدید"
      >
        <ModalHeader
          title="افزودن کالای عمده جدید"
          onClose={() => setShowAddProductModal(false)}
        />
        <ModalBody className="space-y-3">
          <Input id="new-product-name" label="نام کالای عمده" placeholder="مثلاً برنج طارم استخوانی ممتاز" />
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="new-product-min-order"
              label="حداقل سفارش (کیلوگرم)"
              placeholder="۵۰۰"
              inputMode="numeric"
            />
            <Input
              id="new-product-price"
              label="قیمت پایه هر کیلو (تومان)"
              placeholder="۱۲۸,۰۰۰"
              inputMode="numeric"
            />
          </div>
        </ModalBody>
        <ModalFooter className="sm:justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAddProductModal(false)}
          >
            انصراف
          </Button>
          <Button variant="primary" size="sm" onClick={() => setShowAddProductModal(false)}>
            ثبت کالا در فروشگاه
          </Button>
        </ModalFooter>
      </Modal>

      <DashboardPageHeader
        eyebrow="پنل فروشنده / نمای کلی عملکرد"
        title="داشبورد مدیریتی فروش عمده"
        description="شالیکوبی خوشه طلایی · نبض فروش، دیده‌شدن و مذاکرات شما در یک نگاه"
        meta="دوشنبه ۱۳ مهر ۱۴۰۵ · ساعت ۱۰:۴۵"
        actions={
          <div className="flex items-center gap-2">
            <span className="flex h-[34px] items-center gap-1.5 rounded-full border border-[#DFE3EB] bg-white px-3 text-[11px] font-medium text-[#1D2433]">
              <Calendar className="h-3.5 w-3.5 text-[#687385]" />
              <span>۱ تا ۱۳ مهر ۱۴۰۵</span>
            </span>
            <Button variant="secondary" size="xs" onClick={handleDownloadReport}>
              دریافت گزارش
            </Button>
          </div>
        }
      />

      {/* شاخص‌های کلیدی */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          highlight
          icon={<Store className="h-3.5 w-3.5" />}
          label="فروش ناخالص عمده"
          value="۳٫۸۴"
          unit="میلیارد تومان"
          delta="۱۶٫۴٪ افزایش"
          footnote="پیش از کسر کارمزد و مرجوعی"
        />

        <StatCard
          icon={<Bot className="h-3.5 w-3.5" />}
          label="معاملات نهایی‌شده با ربات"
          value="۴۸"
          unit="معامله با ربات هوش مصنوعی"
          delta="۲۳٫۱٪ افزایش"
          footnote="از مجموع ۷۲ معامله"
        />

        <StatCard
          icon={<Eye className="h-3.5 w-3.5" />}
          label="نمایش کالا در ترب"
          value="۱۲۸,۴۵۰"
          unit="نمایش در مقایسه‌گر قیمت"
          delta="۱۲٫۸٪ افزایش"
          footnote="۳,۸۲۰ ورود به فروشگاه"
        />

        <StatCard
          icon={<TrendingUp className="h-3.5 w-3.5" />}
          label="نرخ تبدیل استعلام به معامله"
          value="۸٫۴٪"
          unit="از استعلام‌های واجد شرایط"
          delta="۱٫۱ واحد درصد افزایش"
          footnote="۷٫۳٪ در بازه مشابه"
        />
      </div>

      {/* نمودار + قیف فروش */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <Card className="flex flex-col justify-between gap-4 xl:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div className="space-y-1 text-right">
              <h2 className="text-[15px] font-bold text-[#1D2433]">روند حجم فروش عمده</h2>
              <p className="text-[11px] text-[#98A2B3]">حجم تجمعی فروش · تن</p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <div className="flex items-center gap-1.5">
                <Chip
                  size="xs"
                  active={chartMode === "cumulative"}
                  removable={chartMode === "cumulative"}
                  onClick={() => setChartMode("cumulative")}
                >
                  تجمعی
                </Chip>
                <Chip
                  size="xs"
                  active={chartMode === "daily"}
                  onClick={() => setChartMode("daily")}
                >
                  روزانه
                </Chip>
              </div>

              <div className="flex items-center gap-4 text-[10px] text-[#687385]">
                <div className="flex items-center gap-1.5">
                  <span className="h-[2px] w-3.5 bg-[#D92D43]" />
                  <span>مهر · روزهای ۱ تا ۱۳</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 border-b border-dashed border-[#98A2B3]" />
                  <span>شهریور · روزهای ۱ تا ۱۳</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative w-full pt-2">
            <svg viewBox="0 0 700 200" className="h-[210px] w-full overflow-visible">
              <defs>
                <linearGradient id="mehrAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D92D43" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#D92D43" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[
                { y: 35, label: "۳۰" },
                { y: 78, label: "۲۰" },
                { y: 121, label: "۱۰" },
                { y: 164, label: "۰" },
              ].map((row) => (
                <g key={row.y}>
                  <line x1="35" y1={row.y} x2="655" y2={row.y} stroke="#F1F3F7" strokeWidth="1" />
                  <text x="675" y={row.y + 4} textAnchor="middle" className="fill-[#98A2B3] text-[10px]">
                    {row.label}
                  </text>
                </g>
              ))}

              <line
                x1={activePoint.x}
                y1="35"
                x2={activePoint.x}
                y2="164"
                stroke="#F5D0D6"
                strokeWidth="1"
                strokeDasharray="3 3"
              />

              <path
                d="M 45 42 L 120 55 L 195 78 L 270 86 L 345 112 L 420 118 L 495 142 L 570 152 L 640 162 L 640 164 L 45 164 Z"
                fill="url(#mehrAreaGrad)"
              />

              <path
                d="M 45 60 L 120 75 L 195 96 L 270 112 L 345 122 L 420 132 L 495 148 L 570 156 L 640 162"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.8"
                strokeDasharray="4 4"
              />

              <path
                d="M 45 42 L 120 55 L 195 78 L 270 86 L 345 112 L 420 118 L 495 142 L 570 152 L 640 162"
                fill="none"
                stroke="#D92D43"
                strokeWidth="2.4"
              />

              <circle
                cx={activePoint.x}
                cy={activePoint.shahrivarY}
                r="3.5"
                fill="#64748B"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.mehrY}
                r="4.5"
                fill="#D92D43"
                stroke="#ffffff"
                strokeWidth="2"
              />

              {CHART_POINTS.map((point) => (
                <g
                  key={point.day}
                  className="cursor-pointer"
                  onClick={() => setHoveredDay(Number(point.day))}
                  onMouseEnter={() => setHoveredDay(Number(point.day))}
                >
                  <circle cx={point.x} cy={point.mehrY} r="14" fill="transparent" />
                  <text
                    x={point.x}
                    y="186"
                    textAnchor="middle"
                    className={`text-[10px] ${
                      Number(point.day) === hoveredDay
                        ? "fill-[#1D2433] font-bold"
                        : "fill-[#98A2B3]"
                    }`}
                  >
                    {point.day}
                  </text>
                </g>
              ))}
            </svg>

            <div
              className="pointer-events-none absolute top-[18px] space-y-1 rounded-[10px] bg-[#1D2433] p-3 text-right text-white shadow-lg transition-all duration-200"
              style={{ left: `${Math.min(Math.max((activePoint.x / 700) * 100 - 4, 15), 65)}%` }}
            >
              <div className="text-[11px] font-bold text-white">
                روز {activePoint.day} · مقایسه هم‌زمان
              </div>
              <div className="text-[10px] text-gray-300">مهر: {activePoint.mehrTon} تن</div>
              <div className="text-[10px] text-gray-300">شهریور: {activePoint.shahrivarTon} تن</div>
              <div className="pt-0.5 text-[10px] font-bold text-[#F97066]">
                {activePoint.growth} رشد حجم فروش
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F1F3F7] pt-2 text-[10px] text-[#98A2B3]">
            <span>مقایسه ۱۳ روز سپری‌شده از هر ماه · پایان مهر: ۲۹٫۸ تن</span>
            <span>← روز ماه</span>
          </div>
        </Card>

        <Card className="flex flex-col justify-between gap-4 xl:col-span-4">
          <div className="space-y-4">
            <div className="space-y-1 text-right">
              <h2 className="text-[15px] font-bold text-[#1D2433]">از دیده‌شدن تا معامله</h2>
              <p className="text-[11px] text-[#98A2B3]">مسیر خریداران · ۱ تا ۱۳ مهر</p>
            </div>

            <div className="space-y-4 pt-1">
              {FUNNEL.map((step) => (
                <ProgressBar
                  key={step.label}
                  value={step.width}
                  label={step.label}
                  valueLabel={step.value}
                  trackClassName="bg-[#F1F3F7]"
                  valueClassName="text-[#1D2433]"
                />
              ))}
            </div>
          </div>

          <div className="space-y-1 rounded-[10px] border border-[#F5D0D6] bg-[#FFF5F6] p-3.5 text-right">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#D92D43]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>۶۷٪ معاملات با کمک ربات</span>
            </div>
            <p className="text-[11px] leading-5 text-[#687385]">
              ۴۸ معامله نهایی از ۷۲ معامله؛ ۲ مذاکره اکنون نیازمند توجه شماست.
            </p>
          </div>
        </Card>
      </div>

      {/* جدول مذاکرات ربات */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1 text-right">
            <div className="flex flex-wrap items-center gap-2">
              <Bot className="h-4 w-4 text-[#D92D43]" />
              <h2 className="text-[15px] font-bold text-[#1D2433]">
                خریداران در حال مذاکره با ربات
              </h2>
              <span className="text-[11px] font-bold text-[#169B62]">
                ● ۶ خریدار فعال · ۲ نیازمند توجه
              </span>
            </div>
            <p className="text-[11px] text-[#687385]">
              کنترل هر مذاکره را با مداخله دستی از ربات تحویل بگیرید · نمایش نمونه استعلام‌های ورودی
            </p>
          </div>

          <Button
            variant="outline-brand"
            size="xs"
            href="/chat"
            leftIcon={<ArrowLeft className="h-3 w-3" />}
            className="self-start bg-[#FAFBFD] sm:self-auto"
          >
            همه مذاکرات
          </Button>
        </div>

        <div className="overflow-x-auto thin-scrollbar">
          <div className="min-w-[900px]">
            <div className="grid grid-cols-12 items-center border-y border-[#DFE3EB] bg-[#F7F8FA] px-5 py-2.5 text-[11px] font-medium text-[#687385]">
              <div className="col-span-2 text-right">خریدار</div>
              <div className="col-span-3 text-right">استعلام ورودی</div>
              <div className="col-span-2 text-center">کالا / حجم سفارش</div>
              <div className="col-span-2 text-center">پیشنهاد فعلی ربات</div>
              <div className="col-span-2 text-center">وضعیت / آخرین پیام</div>
              <div className="col-span-1 text-left">کنترل اضطراری</div>
            </div>

            <div className="divide-y divide-[#F1F3F7]">
              {BOT_NEGOTIATIONS.map((row) => {
                const status = BOT_STATUS_BADGE[row.statusType];

                return (
                  <div
                    key={row.id}
                    className={`grid grid-cols-12 items-center px-5 py-3.5 transition-colors ${
                      row.highlighted
                        ? "bg-[#FFF5F6]/70 hover:bg-[#FFF5F6]"
                        : "bg-white hover:bg-[#FAFBFD]"
                    }`}
                  >
                    <div className="col-span-2 space-y-0.5 text-right">
                      <div className="text-[12px] font-bold text-[#1D2433]">{row.buyerName}</div>
                      <div className="text-[10px] text-[#98A2B3]">{row.buyerMeta}</div>
                    </div>

                    <div className="col-span-3 space-y-0.5 text-right">
                      <div className="text-[12px] font-medium text-[#1D2433]">{row.inquiryText}</div>
                      <div className="text-[10px] text-[#98A2B3]">{row.inquirySub}</div>
                    </div>

                    <div className="col-span-2 space-y-0.5 text-center">
                      <div className="text-[12px] font-bold text-[#1D2433]">{row.productName}</div>
                      <div className="text-[10px] text-[#98A2B3]">{row.productVolume}</div>
                    </div>

                    <div className="col-span-2 space-y-0.5 text-center">
                      <div className="text-[12px] font-bold text-[#1D2433]">{row.botPrice}</div>
                      <div className="text-[10px] text-[#98A2B3]">تومان / کیلوگرم</div>
                    </div>

                    <div className="col-span-2 flex flex-col items-center gap-1">
                      <Badge variant={status.variant} icon={status.icon}>
                        {row.statusLabel}
                      </Badge>
                      <span className="text-[10px] text-[#98A2B3]">{row.timeLabel}</span>
                    </div>

                    <div className="col-span-1 flex justify-end">
                      <Button variant="outline-brand" size="xs" href="/chat">
                        مداخله دستی
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-5 py-3 text-[10px] text-[#98A2B3]">
          <span>قیمت‌ها پیشنهادی‌اند؛ تأیید نهایی معامله با فروشنده است.</span>
          <span>نمایش ۴ مذاکره فعال</span>
        </div>
      </Card>

      <div className="flex flex-col items-center justify-between gap-4 pt-1 sm:flex-row">
        <span className="text-[11px] text-[#98A2B3]">
          همه ارقام و استعلام‌ها نمونه‌اند؛ این نما به داده زنده متصل نیست.
        </span>

        <Button
          variant="primary"
          size="md"
          rightIcon={<Plus className="h-4 w-4" />}
          onClick={() => setShowAddProductModal(true)}
        >
          افزودن کالای عمده جدید
        </Button>
      </div>
    </div>
  );
}
