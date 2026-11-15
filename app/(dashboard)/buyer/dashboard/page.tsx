// app/(dashboard)/buyer/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal, { ModalBody, ModalFooter, ModalHeader } from "@/components/ui/Modal";
import ProgressBar from "@/components/ui/ProgressBar";
import Toast from "@/components/ui/Toast";
import { faDate, faNumber, toPersianDigits } from "@/lib/format";
import {
  authFetch,
  buyerErrorMessage,
  type ApiBuyRequest,
  type ApiBuyRequestInput,
  type ApiNegotiation,
  type ApiOrder,
  type ApiOrderStatus,
  type ListEnvelope,
} from "@/lib/api";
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

type OrderStatus = ApiOrderStatus;

const STATUS_BADGES: Record<OrderStatus, { variant: BadgeVariant; icon?: React.ReactNode }> = {
  producing: { variant: "warning", icon: <Clock className="h-3 w-3" /> },
  loaded: { variant: "danger" },
  transit: { variant: "info", icon: <Truck className="h-3 w-3" /> },
  delivered: { variant: "success", icon: <CheckCircle2 className="h-3 w-3" /> },
};

/** برچسب فارسی هر مرحله؛ مپینگ صفحه است و از API نمی‌آید */
const STATUS_LABELS: Record<OrderStatus, string> = {
  producing: "در حال تولید",
  loaded: "بارگیری‌شده",
  transit: "در مسیر",
  delivered: "تحویل‌شده",
};

/** بازه‌های زمانی سربرگ جدول سفارش‌ها؛ صفر یعنی بدون فیلتر تاریخ */
const ORDER_RANGES = [
  { id: "7", days: 7, label: "۷ روز گذشته" },
  { id: "30", days: 30, label: "۳۰ روز گذشته" },
  { id: "all", days: 0, label: "همه" },
];

const isOrderStatus = (value: string | null): value is OrderStatus =>
  value === "producing" || value === "loaded" || value === "transit" || value === "delivered";

/** اعتبار خرید امانی هنوز مسیر API ندارد؛ این کارت نمایشی و دست‌نخورده می‌ماند. */
const CREDIT_LIMIT = 500_000_000;
const CREDIT_USED = 180_000_000;

export default function BuyerDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  // مرحله تحویل از ?status= خوانده می‌شود تا لینک داشبورد قابل اشتراک باشد
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "">(() => {
    if (typeof window === "undefined") return "";
    const fromUrl = new URLSearchParams(window.location.search).get("status");
    return isOrderStatus(fromUrl) ? fromUrl : "";
  });
  // بازه زمانی جدول سفارش‌ها؛ «همه» بدون from/to درخواست می‌فرستد
  const [rangeDays, setRangeDays] = useState(0);

  const [activeRequestsCount, setActiveRequestsCount] = useState(0);
  const [requestsVersion, setRequestsVersion] = useState(0);
  const [requestTitle, setRequestTitle] = useState(
    "خرید ۱,۰۰۰ کیلوگرم برنج طارم هاشمی · تحویل در تهران"
  );
  const [requestAmount, setRequestAmount] = useState("۱,۰۰۰ کیلوگرم");
  const [requestCity, setRequestCity] = useState("تهران");
  const [isPublishing, setIsPublishing] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestPublishedToast, setRequestPublishedToast] = useState(false);
  const [creditModalOpen, setCreditModalOpen] = useState(false);
  // شمار مذاکرات در جریان از مسیر مذاکرات خوانده می‌شود؛ null یعنی دریافت نشد
  const [openNegotiationsCount, setOpenNegotiationsCount] = useState<number | null>(null);

  const remainingCredit = CREDIT_LIMIT - CREDIT_USED;
  const usedPercent = Math.round((CREDIT_USED / CREDIT_LIMIT) * 100);
  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const inProgressCount = orders.length - deliveredCount;

  // سفارش‌های خریدار از API؛ فیلتر وضعیت و بازه زمانی به همان مسیر می‌روند
  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      setIsLoadingOrders(true);
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        if (rangeDays > 0) {
          // from/to همان ثانیه یونیکس created_at هستند و هر دو سر بازه شامل می‌شوند
          const now = Math.floor(Date.now() / 1000);
          params.set("from", String(now - rangeDays * 86_400));
          params.set("to", String(now));
        }
        const query = params.toString();
        const data = await authFetch<ListEnvelope<ApiOrder>>(
          `/api/buyer/orders${query ? `?${query}` : ""}`
        );
        if (cancelled) return;
        setOrders(data.items);
        setOrdersTotal(data.total);
        setOrdersError("");
      } catch (error) {
        if (cancelled) return;
        setOrders([]);
        setOrdersTotal(0);
        setOrdersError(buyerErrorMessage(error, "دریافت سفارش‌ها ممکن نشد."));
      } finally {
        if (!cancelled) setIsLoadingOrders(false);
      }
    };

    void loadOrders();

    return () => {
      cancelled = true;
    };
  }, [statusFilter, rangeDays]);

  // تعداد درخواست‌های خرید خود خریدار؛ بعد از هر انتشار دوباره خوانده می‌شود
  useEffect(() => {
    let cancelled = false;

    const loadBuyRequests = async () => {
      try {
        const data = await authFetch<ListEnvelope<ApiBuyRequest>>(
          "/api/buyer/requests?per_page=1"
        );
        if (cancelled) return;
        setActiveRequestsCount(data.total);
      } catch (error) {
        if (!cancelled) {
          setRequestError(buyerErrorMessage(error, "دریافت درخواست‌های خرید ممکن نشد."));
        }
      }
    };

    void loadBuyRequests();

    return () => {
      cancelled = true;
    };
  }, [requestsVersion]);

  // شمار مذاکرات فعال همان تب فعال صفحه مذاکرات است؛ فقط تعداد لازم است
  useEffect(() => {
    let cancelled = false;

    const loadOpenNegotiations = async () => {
      try {
        const data = await authFetch<ListEnvelope<ApiNegotiation>>(
          "/api/buyer/negotiations?tab=active&per_page=1"
        );
        if (!cancelled) setOpenNegotiationsCount(data.total);
      } catch {
        // خطای این شمار فقط «—» نشان می‌دهد و بقیه داشبورد را نمی‌شکند
        if (!cancelled) setOpenNegotiationsCount(null);
      }
    };

    void loadOpenNegotiations();

    return () => {
      cancelled = true;
    };
  }, []);

  // «همه» بازه را برمی‌دارد و فیلتر وضعیت آدرس را هم پاک می‌کند
  const selectRange = (days: number) => {
    setRangeDays(days);
    if (days !== 0) return;

    setStatusFilter("");
    if (statusFilter) router.replace("/buyer/dashboard");
  };

  const handlePublishRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isPublishing) return;

    const title = requestTitle.trim();
    const amountLabel = requestAmount.trim();
    const city = requestCity.trim();

    if (!title || !amountLabel || !city) {
      setRequestError("کالا، مقدار و مقصد را کامل بنویسید.");
      return;
    }

    setIsPublishing(true);
    setRequestError("");

    try {
      const body: ApiBuyRequestInput = {
        title,
        amount_label: amountLabel,
        city,
        is_urgent: false,
      };
      await authFetch<ApiBuyRequest>("/api/buyer/requests", { method: "POST", body });

      setRequestPublishedToast(true);
      window.setTimeout(() => setRequestPublishedToast(false), 3000);
      setRequestsVersion((version) => version + 1);
    } catch (error) {
      setRequestError(buyerErrorMessage(error, "انتشار درخواست خرید ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsPublishing(false);
    }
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
          value={openNegotiationsCount === null ? "—" : toPersianDigits(openNegotiationsCount)}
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

        <form
          onSubmit={handlePublishRequest}
          className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-start"
        >
          <Input
            id="quick-request-title"
            value={requestTitle}
            onChange={(event) => setRequestTitle(event.target.value)}
            placeholder="کالا و شرایط خرید"
            aria-label="کالای درخواستی"
            containerClassName="flex-[2]"
            rightElement={<Box className="h-4 w-4" />}
            className="text-right"
          />

          <Input
            id="quick-request-amount"
            value={requestAmount}
            onChange={(event) => setRequestAmount(event.target.value)}
            placeholder="مقدار"
            aria-label="مقدار درخواستی"
            containerClassName="flex-1"
            className="text-right"
          />

          <Input
            id="quick-request-city"
            value={requestCity}
            onChange={(event) => setRequestCity(event.target.value)}
            placeholder="مقصد"
            aria-label="مقصد تحویل"
            containerClassName="flex-1"
            className="text-right"
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="sm:mt-0"
            isLoading={isPublishing}
            loadingText="در حال انتشار..."
          >
            انتشار درخواست
          </Button>
        </form>

        {requestError && (
          <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
            {requestError}
          </p>
        )}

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
            <p className="text-[11px] text-[#687385]">
              {toPersianDigits(ordersTotal)} سفارش · {toPersianDigits(inProgressCount)} در جریان ·{" "}
              {toPersianDigits(deliveredCount)} تحویل‌شده
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {ORDER_RANGES.map((range) => (
              <Button
                key={range.id}
                variant={rangeDays === range.days ? "secondary" : "outline-brand"}
                size="xs"
                onClick={() => selectRange(range.days)}
                aria-pressed={rangeDays === range.days}
                className="rounded-full"
              >
                {range.label}
              </Button>
            ))}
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
                  const status = STATUS_BADGES[order.status];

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

                      <div className="col-span-3 flex min-w-0 items-center gap-3">
                        <div className="relative h-10 w-11 shrink-0 overflow-hidden rounded-[8px] border border-[#DFE3EB] bg-[#F2F4F7]">
                          <Image
                            src={order.image_url}
                            alt={order.product_title}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5 text-right">
                          <Link
                            href={order.product_id ? `/product?id=${order.product_id}` : "/product"}
                            className="block truncate text-[12px] font-bold text-[#1D2433] hover:text-[#D92D43]"
                          >
                            {order.product_title}
                          </Link>
                          <div className="truncate text-[10px] text-[#687385]">
                            هر کیلو {faNumber(order.unit_price)} تومان
                          </div>
                        </div>
                      </div>

                      <div className="col-span-2 space-y-0.5 text-right">
                        <div className="text-[12px] font-bold text-[#1D2433]">
                          {order.supplier_name}
                        </div>
                        <div className="text-[10px] text-[#98A2B3]">{order.supplier_location}</div>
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

                      <div className="col-span-2 flex justify-end">
                        <Badge variant={status.variant} icon={status.icon}>
                          {STATUS_LABELS[order.status]}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-5 py-3 text-[11px] text-[#687385]">
          <span>مبالغ کالا بدون هزینه حمل نمایش داده می‌شوند.</span>
          <span>نمایش {toPersianDigits(orders.length)} سفارش اخیر</span>
        </div>
      </Card>
    </div>
  );
}
