// app/(dashboard)/seller/dashboard/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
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
import { faDate, faNumber, faRelativeTime, onlyDigits, toEnglishDigits, toPersianDigits } from "@/lib/format";
import {
  ApiError,
  apiErrorFields,
  authDownload,
  authFetch,
  sellerErrorMessage,
  type ApiNegotiation,
  type ApiNegotiationStatus,
  type ApiOrder,
  type ApiProduct,
  type ApiSellerChartPoint,
  type ApiSellerDashboard,
  type ApiSellerProductInput,
  type ListEnvelope,
} from "@/lib/api";
import {
  NEXT_ORDER_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_VARIANTS,
  nextOrderStatus,
} from "@/lib/orders";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Plus,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
} from "lucide-react";

type BotNegotiationRow = {
  id: number;
  buyerName: string;
  buyerMeta: string;
  inquiryText: string;
  inquirySub: string;
  productName: string;
  productVolume: string;
  botPrice: string;
  /** وضعیت زنده پرونده؛ نشان و آیکون ردیف از همین مقدار ساخته می‌شود */
  status: ApiNegotiationStatus;
  statusLabel: string;
  timeLabel: string;
  highlighted: boolean;
};

/** یک نقطه نمودار همراه با شماره روز؛ برچسب روز در API به رقم فارسی است */
type ChartPoint = ApiSellerChartPoint & { dayNumber: number };

/** آیکن هر شاخص؛ کلیدهای seller_stats ثابت‌اند و ترتیب کارت‌ها از API می‌آید */
const STAT_ICONS: Record<string, React.ReactNode> = {
  gross_sales: <Store className="h-3.5 w-3.5" />,
  bot_deals: <Bot className="h-3.5 w-3.5" />,
  torob_views: <Eye className="h-3.5 w-3.5" />,
  quote_conversion: <TrendingUp className="h-3.5 w-3.5" />,
};

/**
 * ستون‌هایی که GET /api/seller/negotiations ندارد — نام و سابقه خریدار، متن
 * استعلام و وضعیت ربات — از همین نمونه صفحه می‌آیند («نمایش نمونه استعلام‌های
 * ورودی»). ستون‌های موجود در API از پاسخ زنده پر می‌شوند.
 */
const BOT_ROW_PRESENTATION: Omit<
  BotNegotiationRow,
  "id" | "productName" | "productVolume" | "botPrice" | "status" | "statusLabel" | "timeLabel"
>[] = [
  {
    buyerName: "بازرگانی سپهر",
    buyerMeta: "تهران · خریدار تأییدشده",
    inquiryText: "درخواست تخفیف برای خرید ۵ تن",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    highlighted: true,
  },
  {
    buyerName: "پخش مواد غذایی آریا",
    buyerMeta: "اصفهان · ۳ خرید پیشین",
    inquiryText: "تحویل ۵ سه‌شنبه در انبار اصفهان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    highlighted: false,
  },
  {
    buyerName: "فروشگاه زنجیره‌ای بهار",
    buyerMeta: "شیراز · خریدار تأییدشده",
    inquiryText: "پیشنهاد خریدار: هر کیلو ۱۵۵,۰۰۰ تومان",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    highlighted: true,
  },
  {
    buyerName: "عمده‌فروشی دانه سبز",
    buyerMeta: "کرج · ۱ خرید پیشین",
    inquiryText: "استعلام موجودی و بسته‌بندی ۱۰ کیلویی",
    inquirySub: "استعلام ورودی · مذاکره با ربات",
    highlighted: false,
  },
];

/** یک ردیف مذاکره: ستون‌های API + ستون‌های نمایشی نمونه */
const botRowOf = (negotiation: ApiNegotiation, index: number): BotNegotiationRow => ({
  ...BOT_ROW_PRESENTATION[index % BOT_ROW_PRESENTATION.length],
  id: negotiation.id,
  productName: negotiation.product_title,
  productVolume: negotiation.unit_weight_label,
  botPrice: faNumber(negotiation.last_offer_price),
  status: negotiation.status,
  statusLabel: negotiation.status_label,
  timeLabel: faRelativeTime(negotiation.updated_at || negotiation.created_at),
});

/** نشان هر ردیف از وضعیت زنده مذاکره می‌آید، نه از ستون‌های نمایشی نمونه */
const NEGOTIATION_STATUS_BADGE: Record<
  ApiNegotiationStatus,
  { variant: BadgeVariant; icon: React.ReactNode }
> = {
  negotiating: { variant: "warning", icon: <Clock className="h-3 w-3" /> },
  agreed: { variant: "success", icon: <CheckCircle2 className="h-3 w-3" /> },
  expired: { variant: "neutral", icon: <AlertTriangle className="h-3 w-3" /> },
};

export default function SellerDashboardPage() {
  const [chartMode, setChartMode] = useState<"cumulative" | "daily">("cumulative");
  const [hoveredDay, setHoveredDay] = useState(7);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const [reportError, setReportError] = useState("");

  // آمار داشبورد: چهار شاخص، پنج نقطه نمودار و سه پله قیف از API
  const [dashboard, setDashboard] = useState<ApiSellerDashboard | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // مذاکرات سمت فروشنده؛ جدول ربات‌ها از همین فهرست پر می‌شود
  const [negotiations, setNegotiations] = useState<ApiNegotiation[]>([]);
  const [negotiationsTotal, setNegotiationsTotal] = useState(0);
  const [isLoadingNegotiations, setIsLoadingNegotiations] = useState(true);
  const [negotiationsError, setNegotiationsError] = useState("");

  // سفارش‌های همین فروشگاه؛ بک‌اند آن‌ها را با نام حقوقی پرونده تأمین‌کننده تطبیق می‌دهد
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [advancingOrderId, setAdvancingOrderId] = useState<number | null>(null);
  const [orderToast, setOrderToast] = useState("");

  // مودال افزودن کالای عمده
  const [productName, setProductName] = useState("");
  const [productMinOrder, setProductMinOrder] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productFieldErrors, setProductFieldErrors] = useState<{
    name?: string;
    minOrder?: string;
    price?: string;
  }>({});
  const [productError, setProductError] = useState("");
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productToast, setProductToast] = useState("");

  // آمار داشبورد
  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const data = await authFetch<ApiSellerDashboard>("/api/seller/dashboard");
        if (cancelled) return;
        setDashboard(data);
        setDashboardError("");
      } catch (error) {
        if (cancelled) return;
        setDashboardError(sellerErrorMessage(error, "دریافت آمار داشبورد ممکن نشد."));
      } finally {
        if (!cancelled) setIsLoadingDashboard(false);
      }
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  // مذاکرات فروشنده؛ ردیف‌های جدول ربات‌ها
  useEffect(() => {
    let cancelled = false;

    const loadNegotiations = async () => {
      try {
        const data = await authFetch<ListEnvelope<ApiNegotiation>>("/api/seller/negotiations");
        if (cancelled) return;
        setNegotiations(data.items);
        setNegotiationsTotal(data.total);
        setNegotiationsError("");
      } catch (error) {
        if (cancelled) return;
        setNegotiations([]);
        setNegotiationsTotal(0);
        setNegotiationsError(sellerErrorMessage(error, "دریافت مذاکرات فروشنده ممکن نشد."));
      } finally {
        if (!cancelled) setIsLoadingNegotiations(false);
      }
    };

    void loadNegotiations();

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = dashboard?.stats ?? [];
  const funnel = dashboard?.funnel ?? [];
  const botRows = useMemo(() => negotiations.map(botRowOf), [negotiations]);

  // سفارش‌های فروشنده؛ نام حقوقی پرونده در بک‌اند با supplier_name سفارش‌ها تطبیق داده می‌شود
  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const data = await authFetch<ListEnvelope<ApiOrder>>("/api/seller/orders");
        if (cancelled) return;
        setOrders(data.items);
        setOrdersTotal(data.total);
        setOrdersError("");
      } catch (error) {
        if (cancelled) return;
        setOrders([]);
        setOrdersTotal(0);
        setOrdersError(sellerErrorMessage(error, "دریافت سفارش‌های فروشگاه ممکن نشد."));
      } finally {
        if (!cancelled) setIsLoadingOrders(false);
      }
    };

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // انتقال سفارش به مرحله بعد؛ بک‌اند فقط یک پله جلو را می‌پذیرد
  const handleAdvanceOrder = async (order: ApiOrder) => {
    const next = nextOrderStatus(order.status);
    if (!next || advancingOrderId !== null) return;

    setAdvancingOrderId(order.id);
    setOrdersError("");

    try {
      const updated = await authFetch<ApiOrder>(`/api/seller/orders/${order.id}`, {
        method: "PATCH",
        body: { status: next },
      });
      setOrders((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setOrderToast(
        `سفارش ${toPersianDigits(updated.order_number)} به «${ORDER_STATUS_LABELS[updated.status]}» منتقل شد.`
      );
      window.setTimeout(() => setOrderToast(""), 3500);
    } catch (error) {
      setOrdersError(sellerErrorMessage(error, "تغییر مرحله سفارش ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setAdvancingOrderId(null);
    }
  };

  // برچسب روز API فارسی است، پس برای تطبیق با hover به رقم لاتین تبدیل می‌شود
  const chartPoints = useMemo<ChartPoint[]>(() => {
    return (dashboard?.chart ?? []).map((point) => ({
      ...point,
      dayNumber: Number(toEnglishDigits(point.day)),
    }));
  }, [dashboard]);

  // مسیر خط‌های نمودار از نقاط API ساخته می‌شود؛ x صعودی یعنی چپ به راست
  const chartPaths = useMemo(() => {
    const ordered = [...chartPoints].sort((a, b) => a.x - b.x);
    if (ordered.length === 0) return null;

    const lineOf = (yOf: (point: ChartPoint) => number) =>
      ordered.map((point) => `${point.x} ${yOf(point)}`).join(" L ");

    const mehrLine = lineOf((point) => point.mehr_y);
    const first = ordered[0];
    const last = ordered[ordered.length - 1];

    return {
      mehr: `M ${mehrLine}`,
      shahrivar: `M ${lineOf((point) => point.shahrivar_y)}`,
      area: `M ${mehrLine} L ${last.x} 164 L ${first.x} 164 Z`,
    };
  }, [chartPoints]);

  const activePoint: ChartPoint | undefined =
    chartPoints.find((point) => point.dayNumber === hoveredDay) ?? chartPoints[2];

  // گزارش CSV سفارش‌های همین فروشگاه با توکن همان جدول ساخته و دانلود می‌شود
  const handleDownloadReport = async () => {
    if (isDownloadingReport) return;

    setIsDownloadingReport(true);
    setReportError("");

    try {
      await authDownload("/api/seller/report?format=csv", "report.csv");
    } catch (error) {
      setReportError(sellerErrorMessage(error, "دریافت گزارش ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsDownloadingReport(false);
    }
  };

  const resetProductForm = () => {
    setProductName("");
    setProductMinOrder("");
    setProductPrice("");
    setProductFieldErrors({});
    setProductError("");
  };

  const closeProductModal = () => {
    setShowAddProductModal(false);
    resetProductForm();
  };

  const handleAddProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingProduct) return;

    const title = productName.trim();
    const minOrderValue = Number(onlyDigits(productMinOrder));
    const priceFrom = Number(onlyDigits(productPrice));

    const nextErrors: typeof productFieldErrors = {};
    if (!title) nextErrors.name = "نام کالا را وارد کنید.";
    if (!minOrderValue) nextErrors.minOrder = "حداقل سفارش را به کیلوگرم وارد کنید.";
    if (!priceFrom) nextErrors.price = "قیمت پایه هر کیلو را وارد کنید.";

    setProductFieldErrors(nextErrors);
    setProductError("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsSavingProduct(true);
    try {
      const body: ApiSellerProductInput = {
        title,
        min_order_value: minOrderValue,
        price_from: priceFrom,
      };
      const product = await authFetch<ApiProduct>("/api/seller/products", {
        method: "POST",
        body,
      });

      // داشبورد دوباره خوانده می‌شود تا total_products تازه شود
      const fresh = await authFetch<ApiSellerDashboard>("/api/seller/dashboard");
      setDashboard(fresh);
      setDashboardError("");

      closeProductModal();
      setProductToast(
        `کالای «${product.title}» ثبت شد؛ اکنون ${toPersianDigits(fresh.total_products)} کالا در فروشگاه شما ثبت شده است.`
      );
      window.setTimeout(() => setProductToast(""), 4000);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        const fields = apiErrorFields(error);
        setProductFieldErrors({
          name: fields.title,
          minOrder: fields.min_order_value,
          price: fields.price_from,
        });
        setProductError("اطلاعات کالا معتبر نیست؛ فیلدهای مشخص‌شده را اصلاح کنید.");
      } else if (error instanceof ApiError && error.status === 422) {
        setProductError(`ثبت کالا ممکن نشد: ${error.message}`);
      } else {
        setProductError(sellerErrorMessage(error, "ثبت کالا ممکن نشد؛ دوباره تلاش کنید."));
      }
    } finally {
      setIsSavingProduct(false);
    }
  };

  return (
    <div className="space-y-5" dir="rtl">
      <Toast show={Boolean(productToast)} tone="success">
        {productToast}
      </Toast>
      <Toast show={Boolean(orderToast)} tone="success">
        {orderToast}
      </Toast>

      <Modal
        open={showAddProductModal}
        onClose={closeProductModal}
        size="md"
        ariaLabel="افزودن کالای عمده جدید"
      >
        <ModalHeader title="افزودن کالای عمده جدید" onClose={closeProductModal} />
        <form id="new-product-form" onSubmit={handleAddProduct} noValidate>
          <ModalBody className="space-y-3">
            <Input
              id="new-product-name"
              label="نام کالای عمده"
              placeholder="مثلاً برنج طارم استخوانی ممتاز"
              value={productName}
              onChange={(event) => {
                setProductName(event.target.value);
                setProductFieldErrors((previous) => ({ ...previous, name: undefined }));
              }}
              error={productFieldErrors.name}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="new-product-min-order"
                label="حداقل سفارش (کیلوگرم)"
                placeholder="۵۰۰"
                inputMode="numeric"
                value={productMinOrder}
                onChange={(event) => {
                  setProductMinOrder(event.target.value);
                  setProductFieldErrors((previous) => ({ ...previous, minOrder: undefined }));
                }}
                error={productFieldErrors.minOrder}
              />
              <Input
                id="new-product-price"
                label="قیمت پایه هر کیلو (تومان)"
                placeholder="۱۲۸,۰۰۰"
                inputMode="numeric"
                value={productPrice}
                onChange={(event) => {
                  setProductPrice(event.target.value);
                  setProductFieldErrors((previous) => ({ ...previous, price: undefined }));
                }}
                error={productFieldErrors.price}
              />
            </div>

            {productError && (
              <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
                {productError}
              </p>
            )}
          </ModalBody>
          <ModalFooter className="sm:justify-end">
            <Button variant="secondary" size="sm" onClick={closeProductModal}>
              انصراف
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              isLoading={isSavingProduct}
              loadingText="در حال ثبت..."
            >
              ثبت کالا در فروشگاه
            </Button>
          </ModalFooter>
        </form>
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
            <Button
              variant="secondary"
              size="xs"
              onClick={() => void handleDownloadReport()}
              isLoading={isDownloadingReport}
              loadingText="در حال دریافت..."
            >
              دریافت گزارش
            </Button>
          </div>
        }
      />

      {dashboardError && (
        <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
          {dashboardError}
        </p>
      )}

      {reportError && (
        <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
          {reportError}
        </p>
      )}

      {/* شاخص‌های کلیدی */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard
            key={stat.key}
            highlight={index === 0}
            icon={STAT_ICONS[stat.key] ?? <Store className="h-3.5 w-3.5" />}
            label={stat.label}
            value={stat.value}
            unit={stat.unit}
            delta={stat.delta}
            footnote={stat.footnote}
          />
        ))}
      </div>

      {isLoadingDashboard && (
        <p className="text-right text-[11px] text-[#687385]">در حال دریافت آمار داشبورد...</p>
      )}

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

              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1="35"
                  x2={activePoint.x}
                  y2="164"
                  stroke="#F5D0D6"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {chartPaths && (
                <>
                  <path d={chartPaths.area} fill="url(#mehrAreaGrad)" />

                  <path
                    d={chartPaths.shahrivar}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                  />

                  <path d={chartPaths.mehr} fill="none" stroke="#D92D43" strokeWidth="2.4" />
                </>
              )}

              {activePoint && (
                <>
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.shahrivar_y}
                    r="3.5"
                    fill="#64748B"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={activePoint.x}
                    cy={activePoint.mehr_y}
                    r="4.5"
                    fill="#D92D43"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </>
              )}

              {chartPoints.map((point) => (
                <g
                  key={point.day}
                  className="cursor-pointer"
                  onClick={() => setHoveredDay(point.dayNumber)}
                  onMouseEnter={() => setHoveredDay(point.dayNumber)}
                >
                  <circle cx={point.x} cy={point.mehr_y} r="14" fill="transparent" />
                  <text
                    x={point.x}
                    y="186"
                    textAnchor="middle"
                    className={`text-[10px] ${
                      point.dayNumber === hoveredDay
                        ? "fill-[#1D2433] font-bold"
                        : "fill-[#98A2B3]"
                    }`}
                  >
                    {point.day}
                  </text>
                </g>
              ))}
            </svg>

            {activePoint && (
              <div
                className="pointer-events-none absolute top-[18px] space-y-1 rounded-[10px] bg-[#1D2433] p-3 text-right text-white shadow-lg transition-all duration-200"
                style={{ left: `${Math.min(Math.max((activePoint.x / 700) * 100 - 4, 15), 65)}%` }}
              >
                <div className="text-[11px] font-bold text-white">
                  روز {activePoint.day} · مقایسه هم‌زمان
                </div>
                <div className="text-[10px] text-gray-300">مهر: {activePoint.mehr_ton} تن</div>
                <div className="text-[10px] text-gray-300">
                  شهریور: {activePoint.shahrivar_ton} تن
                </div>
                <div className="pt-0.5 text-[10px] font-bold text-[#F97066]">
                  {activePoint.growth} رشد حجم فروش
                </div>
              </div>
            )}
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
              {funnel.map((step) => (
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
                ● {toPersianDigits(negotiationsTotal)} خریدار فعال ·{" "}
                {toPersianDigits(dashboard?.open_negotiations ?? 0)} نیازمند توجه
              </span>
            </div>
            <p className="text-[11px] text-[#687385]">
              کنترل هر مذاکره را با مداخله دستی از ربات تحویل بگیرید · نمایش نمونه استعلام‌های ورودی
            </p>
          </div>

          <Button
            variant="outline-brand"
            size="xs"
            href="/seller/chat"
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
              {isLoadingNegotiations ? (
                <div className="px-5 py-10 text-center text-[12px] text-[#687385]">
                  در حال دریافت مذاکرات...
                </div>
              ) : negotiationsError ? (
                <div className="px-5 py-10 text-center text-[12px] font-medium text-[#D92D43]">
                  {negotiationsError}
                </div>
              ) : botRows.length === 0 ? (
                <div className="px-5 py-10 text-center text-[12px] text-[#687385]">
                  مذاکره‌ای برای نمایش وجود ندارد.
                </div>
              ) : (
                botRows.map((row) => {
                  const status = NEGOTIATION_STATUS_BADGE[row.status];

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
                        <div className="text-[12px] font-medium text-[#1D2433]">
                          {row.inquiryText}
                        </div>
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
                        <Button
                          variant="outline-brand"
                          size="xs"
                          href={`/seller/chat?id=${row.id}`}
                        >
                          مداخله دستی
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-5 py-3 text-[10px] text-[#98A2B3]">
          <span>قیمت‌ها پیشنهادی‌اند؛ تأیید نهایی معامله با فروشنده است.</span>
          <span>نمایش {toPersianDigits(botRows.length)} مذاکره فعال</span>
        </div>
      </Card>

      {/* جدول سفارش‌های توافق‌شده فروشگاه */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
          <div className="space-y-1 text-right">
            <div className="flex flex-wrap items-center gap-2">
              <Truck className="h-4 w-4 text-[#D92D43]" />
              <h2 className="text-[15px] font-bold text-[#1D2433]">سفارش‌های در جریان فروشگاه</h2>
              <span className="text-[11px] font-bold text-[#169B62]">
                ● {toPersianDigits(ordersTotal)} سفارش
              </span>
            </div>
            <p className="text-[11px] text-[#687385]">
              سفارش‌های ثبت‌شده از پرونده‌های توافق‌شده؛ هر سفارش فقط یک مرحله به جلو می‌رود.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto thin-scrollbar">
          <div className="min-w-[900px]">
            <div className="grid grid-cols-12 items-center border-y border-[#DFE3EB] bg-[#F7F8FA] px-5 py-2.5 text-[11px] font-medium text-[#687385]">
              <div className="col-span-2 text-right">شناسه سفارش</div>
              <div className="col-span-3 text-right">کالا</div>
              <div className="col-span-2 text-center">مقدار</div>
              <div className="col-span-1 text-center">قیمت کل</div>
              <div className="col-span-2 text-center">مرحله تحویل</div>
              <div className="col-span-2 text-left">اقدام</div>
            </div>

            <div className="divide-y divide-[#F1F3F7]">
              {isLoadingOrders ? (
                <div className="px-5 py-10 text-center text-[12px] text-[#687385]">
                  در حال دریافت سفارش‌ها...
                </div>
              ) : ordersError ? (
                <div className="px-5 py-10 text-center text-[12px] font-medium text-[#D92D43]">
                  {ordersError}
                </div>
              ) : orders.length === 0 ? (
                <div className="px-5 py-10 text-center text-[12px] text-[#687385]">
                  سفارشی برای نمایش وجود ندارد.
                </div>
              ) : (
                orders.map((order) => {
                  const nextLabel = NEXT_ORDER_LABELS[order.status];

                  return (
                    <div
                      key={order.id}
                      className="grid grid-cols-12 items-center px-5 py-3.5 transition-colors hover:bg-[#FAFBFD]"
                    >
                      <div className="col-span-2 space-y-0.5 text-right">
                        <div className="text-[12px] font-bold text-[#1D2433]">
                          {toPersianDigits(order.order_number)}
                        </div>
                        <div className="text-[10px] text-[#98A2B3]">{faDate(order.created_at)}</div>
                      </div>

                      <div className="col-span-3 min-w-0 space-y-0.5 text-right">
                        <div className="truncate text-[12px] font-bold text-[#1D2433]">
                          {order.product_title}
                        </div>
                        <div className="truncate text-[10px] text-[#687385]">
                          هر کیلو {faNumber(order.unit_price)} تومان
                        </div>
                      </div>

                      <div className="col-span-2 text-center text-[12px] font-bold text-[#1D2433]">
                        {order.quantity_label}
                      </div>

                      <div className="col-span-1 space-y-0.5 text-center">
                        <div className="text-[12px] font-bold text-[#1D2433]">
                          {faNumber(order.total_price)}
                        </div>
                        <div className="text-[10px] text-[#98A2B3]">تومان</div>
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <Badge variant={ORDER_STATUS_VARIANTS[order.status]}>
                          {ORDER_STATUS_LABELS[order.status]}
                        </Badge>
                      </div>

                      <div className="col-span-2 flex justify-end">
                        {nextLabel ? (
                          <Button
                            variant="outline-brand"
                            size="xs"
                            isLoading={advancingOrderId === order.id}
                            loadingText="در حال ثبت..."
                            onClick={() => void handleAdvanceOrder(order)}
                          >
                            {nextLabel}
                          </Button>
                        ) : (
                          <span className="text-[10px] font-bold text-[#169B62]">
                            تحویل شد · پرونده بسته
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-5 py-3 text-[10px] text-[#98A2B3]">
          <span>شماره سفارش، مقدار و مبالغ از پرونده توافق خوانده می‌شوند.</span>
          <span>نمایش {toPersianDigits(orders.length)} سفارش</span>
        </div>
      </Card>

      <div className="flex flex-col items-center justify-between gap-4 pt-1 sm:flex-row">
        <span className="text-[11px] text-[#98A2B3]">
          شاخص‌ها، نمودار و قیف نمونه‌اند؛ جدول مذاکرات و سفارش‌ها از داده زنده فروشگاه خوانده می‌شود.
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
