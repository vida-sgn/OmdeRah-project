// app/(main)/product/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  Check,
  Clock,
  Maximize2,
  Share2,
  TrendingDown,
  TrendingUp,
  Truck,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";
import Tabs, { type TabItem } from "@/components/ui/Tabs";
import Toast from "@/components/ui/Toast";
import {
  ApiError,
  apiErrorMessage,
  authFetch,
  badgeVariantOf,
  buyerErrorMessage,
  getJSON,
  getToken,
  postJSON,
  type ApiBuyerNegotiationInput,
  type ApiNegotiation,
  type ApiProduct,
  type ApiSavedProduct,
  type ListEnvelope,
} from "@/lib/api";
import { faNumber, toEnglishDigits, toPersianDigits } from "@/lib/format";
import { site } from "@/lib/site";

type VolumeTier = "tier1" | "tier2" | "tier3";
type ProductTab = "suppliers" | "priceHistory" | "specs";
type StockType = "ready" | "limited" | "custom";

type Supplier = {
  id: number;
  name: string;
  shortName: string;
  location: string;
  verified: boolean;
  prices: Record<VolumeTier, number>;
  available: Record<VolumeTier, boolean>;
  stockType: StockType;
  stockLabel: string;
  stockDetail: string;
};

const GALLERY = [
  "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=900&q=80",
];

const SUPPLIERS: Supplier[] = [
  {
    id: 1,
    name: "شالیکوبی خوشه طلایی",
    shortName: "خوشه طلایی",
    location: "مازندران · بابل",
    verified: true,
    prices: { tier1: 132000, tier2: 130000, tier3: 128000 },
    available: { tier1: true, tier2: true, tier3: true },
    stockType: "ready",
    stockLabel: "آماده ارسال",
    stockDetail: "۲۰ تن · ارسال ۲ روزه",
  },
  {
    id: 2,
    name: "بازرگانی برنج شمال",
    shortName: "برنج شمال",
    location: "گیلان · رشت",
    verified: true,
    prices: { tier1: 135000, tier2: 132000, tier3: 129000 },
    available: { tier1: true, tier2: true, tier3: true },
    stockType: "ready",
    stockLabel: "آماده ارسال",
    stockDetail: "۱۲ تن · ارسال ۳ روزه",
  },
  {
    id: 3,
    name: "عمده‌فروشی دانه سبز",
    shortName: "دانه سبز",
    location: "تهران · بازار مولوی",
    verified: true,
    prices: { tier1: 138000, tier2: 134000, tier3: 134000 },
    available: { tier1: true, tier2: true, tier3: false },
    stockType: "limited",
    stockLabel: "موجودی محدود",
    stockDetail: "۲ تن · ارسال امروز",
  },
  {
    id: 4,
    name: "تعاونی شالیکاران خزر",
    shortName: "شالیکاران خزر",
    location: "مازندران · آمل",
    verified: true,
    prices: { tier1: 134000, tier2: 131000, tier3: 128500 },
    available: { tier1: true, tier2: true, tier3: true },
    stockType: "custom",
    stockLabel: "تأمین سفارشی",
    stockDetail: "۳۰ تن · تأمین ۷ روزه",
  },
];

const TIER_COLUMNS: { key: VolumeTier; header: string }[] = [
  { key: "tier1", header: "۵۰۰ تا ۹۹۹ کیلو" },
  { key: "tier2", header: "۱,۰۰۰–۴,۹۹۹ کیلو" },
  { key: "tier3", header: "۵ تن و بیشتر" },
];

const TIER_CONFIG: Record<VolumeTier, { label: string; weightKg: number }> = {
  tier1: { label: "سفارش ۵۰۰ کیلو · ۵۰ کیسه", weightKg: 500 },
  tier2: { label: "سفارش ۱ تن · ۱۰۰ کیسه", weightKg: 1000 },
  tier3: { label: "سفارش ۵ تن · ۵۰۰ کیسه", weightKg: 5000 },
};

const STOCK_BADGE: Record<
  StockType,
  { variant: BadgeVariant; icon?: React.ReactNode }
> = {
  ready: { variant: "info", icon: <Truck className="h-3 w-3" /> },
  limited: { variant: "warning", icon: <Clock className="h-3 w-3" /> },
  custom: { variant: "neutral" },
};

const PRICE_HISTORY = [
  { month: "تیر ۱۴۰۵", avg: "۱۳۴,۰۰۰", change: "+۲٪", up: true },
  { month: "مرداد ۱۴۰۵", avg: "۱۳۲,۵۰۰", change: "-۱.۱٪", up: false },
  { month: "شهریور ۱۴۰۵", avg: "۱۳۰,۰۰۰", change: "-۱.۸٪", up: false },
  { month: "مهر ۱۴۰۵ (جاری)", avg: "۱۲۸,۰۰۰", change: "-۱.۵٪", up: false },
];

const SPECIFICATIONS = [
  { key: "کشت", value: "کشت اول (فریدونکنار و بابل)" },
  { key: "درصد شکستگی (نیم‌دانه)", value: "زیر ۲ درصد (سورتینگ لیزری)" },
  { key: "حداکثر رطوبت دانه", value: "۱۲ درصد (استاندارد انبارداری)" },
  { key: "نوع بسته‌بندی عمده", value: "کیسه پلی‌پروپیلن لمینت‌دار ۱۰ و ۵۰ کیلویی" },
  { key: "شرایط ارسال نمونه", value: "امکان ارسال بسته نمونه ۱ کیلوگرمی پیش از تسویه" },
  { key: "گواهی بهداشت و سیب سلامت", value: "دارد (قابل استعلام در پیش‌فاکتور)" },
];

const TABS: TabItem<ProductTab>[] = [
  { id: "suppliers", label: "تأمین‌کنندگان" },
  { id: "priceHistory", label: "تغییرات قیمت" },
  { id: "specs", label: "مشخصات کالا" },
];

/** قاب مشترک حالت‌های بارگذاری، خطا و ۴۰۴ صفحه کالا */
function ProductPageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <main className="mx-auto max-w-[1280px] px-6 py-6">
        <Breadcrumbs
          className="mb-3"
          items={[{ label: "عمده‌راه", href: "/" }, { label: "کالای عمده" }]}
        />
        {children}
      </main>
    </div>
  );
}

/** شناسه کالا در آدرس می‌آید: /product?id=1 */
export default function ProductComparePage() {
  return (
    <Suspense
      fallback={
        <ProductPageFrame>
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
            در حال دریافت کالا...
          </p>
        </ProductPageFrame>
      }
    >
      <ProductDetail />
    </Suspense>
  );
}

function ProductDetail() {
  const router = useRouter();
  const productId = useSearchParams().get("id");
  const [product, setProduct] = useState<ApiProduct | null>(null);
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "missing" | "error">(
    "loading"
  );
  // شناسه‌ای که وضعیت بالا به آن تعلق دارد؛ با تغییر آدرس، وضعیت کهنه نادیده گرفته می‌شود
  const [loadStatusId, setLoadStatusId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");

  const [selectedSupplierId, setSelectedSupplierId] = useState(1);
  const [selectedTier, setSelectedTier] = useState<VolumeTier>("tier3");
  const [activeTab, setActiveTab] = useState<ProductTab>("suppliers");
  const [onlyVerified, setOnlyVerified] = useState(true);
  const [onlyReadyToShip, setOnlyReadyToShip] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isTogglingSaved, setIsTogglingSaved] = useState(false);
  const [savedError, setSavedError] = useState("");
  const [copiedToast, setCopiedToast] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [chatError, setChatError] = useState("");

  // شناسه کالا از آدرس خوانده می‌شود؛ شناسه نامعتبر مستقیم به EmptyState می‌رسد
  const numericProductId = Number(toEnglishDigits(productId ?? ""));
  const hasValidProductId = Number.isInteger(numericProductId) && numericProductId > 0;

  // کالا از GET /api/products/{id} خوانده می‌شود؛ ۴۰۴ به EmptyState می‌رسد
  useEffect(() => {
    if (!hasValidProductId) return;

    let cancelled = false;

    getJSON<ApiProduct>(`/api/products/${numericProductId}`)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setLoadStatus("ready");
        setLoadStatusId(numericProductId);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 404) {
          setLoadStatus("missing");
        } else {
          setLoadError(apiErrorMessage(error));
          setLoadStatus("error");
        }
        setLoadStatusId(numericProductId);
      });

    return () => {
      cancelled = true;
    };
  }, [hasValidProductId, numericProductId]);

  // وضعیت «ذخیره» از فهرست ذخیره‌های همین خریدار خوانده می‌شود؛ بدون توکن پرسشی نمی‌رود
  useEffect(() => {
    if (!hasValidProductId || !getToken()) return;

    let cancelled = false;

    authFetch<ListEnvelope<ApiSavedProduct>>("/api/buyer/saved-products?per_page=100")
      .then((data) => {
        if (cancelled) return;
        setIsSaved(data.items.some((item) => item.id === numericProductId));
      })
      .catch(() => {
        // خطای این پرسش نشان دکمه را نمی‌شکند؛ کالا ذخیره‌نشده فرض می‌شود
      });

    return () => {
      cancelled = true;
    };
  }, [hasValidProductId, numericProductId]);

  const filteredSuppliers = SUPPLIERS.filter((supplier) => {
    if (onlyVerified && !supplier.verified) return false;
    if (onlyReadyToShip && supplier.stockType !== "ready") return false;
    return true;
  });

  const selectedSupplier = SUPPLIERS.find((supplier) => supplier.id === selectedSupplierId) ?? SUPPLIERS[0];

  const activeTier: VolumeTier =
    selectedTier === "tier3" && !selectedSupplier.available.tier3 ? "tier2" : selectedTier;

  const unitPrice = selectedSupplier.prices[activeTier];
  const formattedTotal = faNumber(unitPrice * TIER_CONFIG[activeTier].weightKg);

  // گفت‌وگو با تأمین‌کننده: رشته مذاکره برای همین کالا ساخته می‌شود و گفتگو باز می‌شود
  const startNegotiation = async () => {
    if (!product || isStartingChat) return;

    setIsStartingChat(true);
    setChatError("");

    try {
      const body: ApiBuyerNegotiationInput = { product_id: product.id };
      const negotiation = await postJSON<ApiNegotiation>("/api/buyer/negotiations", body, {
        withToken: true,
      });
      router.push(`/chat?id=${negotiation.id}`);
    } catch (error) {
      // ۴۰۹ یعنی نام تأمین‌کننده به هیچ حساب فروشنده‌ای وصل نیست؛ تکرار درخواست کمکی نمی‌کند
      setChatError(
        error instanceof ApiError && error.status === 409
          ? "این تأمین‌کننده هنوز حساب فروشنده ندارد؛ فعلاً امکان گفتگو با او نیست."
          : buyerErrorMessage(error, "شروع گفتگو ممکن نشد؛ دوباره تلاش کنید.")
      );
      setIsStartingChat(false);
    }
  };

  // ذخیره یا حذف کالا از فهرست خریدار؛ بدون ورود، کاربر به صفحه ورود می‌رود
  const toggleSaved = async () => {
    if (!product || isTogglingSaved) return;

    if (!getToken()) {
      router.push("/login");
      return;
    }

    setIsTogglingSaved(true);
    setSavedError("");

    try {
      if (isSaved) {
        await authFetch<null>(`/api/buyer/saved-products/${product.id}`, { method: "DELETE" });
        setIsSaved(false);
      } else {
        await postJSON<ApiSavedProduct>(
          "/api/buyer/saved-products",
          { product_id: product.id },
          { withToken: true }
        );
        setIsSaved(true);
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push("/login");
        return;
      }
      setSavedError(buyerErrorMessage(error, "ذخیره کالا ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsTogglingSaved(false);
    }
  };

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2500);
    } catch {
      // دسترسی به کلیپ‌بورد در برخی مرورگرها بدون HTTPS ممکن نیست
    }
  };

  const selectTier = (supplier: Supplier, tier: VolumeTier) => {
    setSelectedSupplierId(supplier.id);
    if (supplier.available[tier]) setSelectedTier(tier);
  };

  // حالت‌های بارگذاری، خطا و ۴۰۴ پیش از رندر جزییات کالا
  const pageStatus: "loading" | "ready" | "missing" | "error" = !hasValidProductId
    ? "missing"
    : loadStatusId === numericProductId
      ? loadStatus
      : "loading";

  if (pageStatus !== "ready" || !product) {
    return (
      <ProductPageFrame>
        {pageStatus === "error" ? (
          <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-10 text-center text-[12px] font-medium text-[#D92D43]">
            {loadError}
          </p>
        ) : pageStatus === "missing" ? (
          <EmptyState
            title="کالای مورد نظر پیدا نشد!"
            description="ممکن است این کالا حذف شده باشد یا نشانی صفحه نادرست باشد."
            action={
              <Button variant="primary" size="sm" href="/search">
                مشاهده همه کالاها
              </Button>
            }
          />
        ) : (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
            در حال دریافت کالا...
          </p>
        )}
      </ProductPageFrame>
    );
  }

  // تصویر کالا از API؛ دو تصویر نمونه صفحه فقط برای گالری نمایشی می‌مانند
  const galleryImages = product.image_url
    ? [product.image_url, ...GALLERY.filter((image) => image !== product.image_url)].slice(0, 3)
    : GALLERY;

  const productSpecs = [
    { label: "تأمین‌کننده", value: product.supplier_name },
    { label: "مبدأ عرضه", value: product.province ? `${product.province}، ایران` : "—" },
    { label: "حداقل سفارش", value: product.min_order_label },
    { label: "واحد مقایسه قیمت", value: product.unit },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <Toast show={copiedToast}>لینک صفحه محصول در حافظه کپی شد!</Toast>

      <Modal
        open={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        size="xl"
        hideClose={false}
        ariaLabel="نمایش بزرگ تصویر محصول"
        className="p-3"
      >
        <div className="relative aspect-[3/2] max-h-[72vh] w-full overflow-hidden rounded-[8px] bg-[#F2F4F7]">
          <Image
            src={galleryImages[activeImage]}
            alt={product.title}
            fill
            sizes="760px"
            className="object-cover"
          />
        </div>
        <div className="flex items-center justify-center gap-3 pt-3">
          {galleryImages.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveImage(index)}
              aria-label={`تصویر ${toPersianDigits(index + 1)}`}
              className={`relative h-12 w-16 cursor-pointer overflow-hidden rounded-[6px] border-2 ${
                activeImage === index ? "border-[#D92D43]" : "border-transparent opacity-60"
              }`}
            >
              <Image src={image} alt="" fill sizes="70px" className="object-cover" />
            </button>
          ))}
        </div>
      </Modal>

      <main className="mx-auto max-w-[1280px] px-6 py-6">
        <Breadcrumbs
          className="mb-3"
          items={[
            { label: "عمده‌راه", href: "/" },
            { label: "کشاورزی و غذایی", href: "/search" },
            { label: product.title },
          ]}
        />

        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <h1 className="text-[24px] font-bold text-[#1D2433]">{product.title}</h1>
              {product.badge && (
                <Badge variant={badgeVariantOf(product.badge_variant) ?? "neutral"}>
                  {product.badge}
                </Badge>
              )}
            </div>
            <p className="text-[13px] text-[#687385]">
              {product.supplier_name} · {product.supplier_location} · مقایسه{" "}
              {toPersianDigits(filteredSuppliers.length)} تأمین‌کننده
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <Button
              variant="outline-brand"
              size="sm"
              onClick={() => void toggleSaved()}
              isLoading={isTogglingSaved}
              loadingText="در حال ذخیره..."
              aria-pressed={isSaved}
              rightIcon={
                <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-[#D92D43]" : ""}`} />
              }
              className={isSaved ? "border-[#D92D43] bg-[#FFF0F2]" : ""}
            >
              {isSaved ? "ذخیره شد" : "ذخیره کالا"}
            </Button>

            <Button
              variant="outline-brand"
              size="sm"
              onClick={handleShare}
              rightIcon={<Share2 className="h-3.5 w-3.5" />}
            >
              اشتراک‌گذاری
            </Button>
          </div>
        </div>

        {savedError && (
          <p className="mb-4 rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
            {savedError}
          </p>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-8">
            <Tabs
              className="mb-5"
              ariaLabel="بخش‌های اطلاعات کالا"
              items={TABS.map((tab) =>
                tab.id === "suppliers"
                  ? {
                      ...tab,
                      label: `تأمین‌کنندگان (${toPersianDigits(filteredSuppliers.length)})`,
                    }
                  : tab
              )}
              value={activeTab}
              onChange={setActiveTab}
            />

            {activeTab === "suppliers" && (
              <>
                <div className="mb-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-[16px] font-bold text-[#1D2433]">
                      مقایسه قیمت و شرایط تأمین
                    </h2>
                    <span className="text-[11px] text-[#687385]">
                      آخرین به‌روزرسانی: امروز، ۱۰:۳۰
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Chip
                        size="xs"
                        active={onlyVerified}
                        removable={onlyVerified}
                        onClick={() => setOnlyVerified((value) => !value)}
                      >
                        فقط تأییدشده
                      </Chip>
                      <Chip
                        size="xs"
                        active={onlyReadyToShip}
                        removable={onlyReadyToShip}
                        onClick={() => setOnlyReadyToShip((value) => !value)}
                      >
                        آماده ارسال
                      </Chip>
                    </div>

                    <span className="text-[12px] text-[#687385]">
                      همه قیمت‌ها: تومان / کیلوگرم · حداقل سفارش: ۵۰۰ کیلوگرم
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto thin-scrollbar">
                  <div className="min-w-[760px] space-y-2.5">
                    <div className="grid grid-cols-12 items-center rounded-[8px] bg-[#F7F8FA] px-4 py-2.5 text-[11px] font-medium text-[#687385]">
                      <div className="col-span-3 text-right">تأمین‌کننده / محل عرضه</div>
                      {TIER_COLUMNS.map((column) => (
                        <div key={column.key} className="col-span-2 text-center">
                          {column.header}
                        </div>
                      ))}
                      <div className="col-span-1 text-center">انتخاب</div>
                      <div className="col-span-2 text-left">موجودی عمده</div>
                    </div>

                    {filteredSuppliers.map((supplier) => {
                      const isSelected = supplier.id === selectedSupplierId;
                      const stock = STOCK_BADGE[supplier.stockType];

                      return (
                        <div
                          key={supplier.id}
                          onClick={() => setSelectedSupplierId(supplier.id)}
                          className={`grid cursor-pointer grid-cols-12 items-center rounded-[10px] border px-4 py-3.5 transition-all ${
                            isSelected
                              ? "border-[#D92D43] bg-[#FFF5F6] shadow-2xs"
                              : "border-[#DFE3EB] bg-white hover:border-[#98A2B3] hover:bg-[#FAFBFD]"
                          }`}
                        >
                          <div className="col-span-3 space-y-1 text-right">
                            <div className="text-[13px] font-bold text-[#1D2433]">{supplier.name}</div>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#687385]">
                              <span>{supplier.location}</span>
                              {supplier.verified && (
                                <Badge
                                  variant="success"
                                  size="sm"
                                  rounded="md"
                                  icon={<Check className="h-2.5 w-2.5" />}
                                >
                                  تأییدشده
                                </Badge>
                              )}
                            </div>
                          </div>

                          {TIER_COLUMNS.map((column) => {
                            const isAvailable = supplier.available[column.key];
                            const isChosen = isSelected && activeTier === column.key;

                            return (
                              <button
                                key={column.key}
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  selectTier(supplier, column.key);
                                }}
                                disabled={!isAvailable}
                                aria-pressed={isChosen}
                                className={`col-span-2 rounded py-1 text-center transition-colors ${
                                  isAvailable
                                    ? `cursor-pointer text-[13px] font-bold ${
                                        isChosen
                                          ? "text-[#D92D43]"
                                          : "text-[#1D2433] hover:text-[#D92D43]"
                                      }`
                                    : "cursor-not-allowed"
                                }`}
                              >
                                {isAvailable ? (
                                  <span className="space-y-0.5">
                                    <span className="block">{faNumber(supplier.prices[column.key])}</span>
                                    {column.key === "tier3" && (
                                      <span className="block text-[10px] font-normal text-[#687385]">
                                        تومان / کیلوگرم
                                      </span>
                                    )}
                                  </span>
                                ) : (
                                  <span className="block space-y-0.5">
                                    <span className="block text-[13px] font-bold text-[#687385]">—</span>
                                    <span className="block text-[10px] text-[#687385]">
                                      ناموجود در این حجم
                                    </span>
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          <div className="col-span-1 flex justify-center">
                            <Button
                              variant={isSelected ? "primary" : "secondary"}
                              size="xs"
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedSupplierId(supplier.id);
                              }}
                              className={!isSelected ? "bg-[#F7F8FA]" : ""}
                            >
                              {isSelected ? "منتخب" : "انتخاب"}
                            </Button>
                          </div>

                          <div className="col-span-2 flex flex-col items-end gap-1">
                            <Badge variant={stock.variant} icon={stock.icon} size="sm">
                              {supplier.stockLabel}
                            </Badge>
                            <span className="text-[10px] text-[#687385]">{supplier.stockDetail}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === "priceHistory" && (
              <div className="space-y-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-[15px] font-bold text-[#1D2433]">
                    روند تغییرات میانگین قیمت عمده (۶ ماه اخیر)
                  </h3>
                  <Badge variant="success" icon={<TrendingDown className="h-3.5 w-3.5" />}>
                    ۱.۵٪ کاهش نسبت به ماه گذشته
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                  {PRICE_HISTORY.map((item) => (
                    <div
                      key={item.month}
                      className="space-y-1 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] p-3.5"
                    >
                      <div className="text-[11px] text-[#687385]">{item.month}</div>
                      <div className="text-[15px] font-bold text-[#1D2433]">
                        {item.avg} <span className="text-[10px] font-normal">تومان</span>
                      </div>
                      <div
                        className={`flex items-center gap-1 text-[11px] font-semibold ${
                          item.up ? "text-[#D92D43]" : "text-[#169B62]"
                        }`}
                      >
                        {item.up ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        <span>{item.change}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="space-y-3 py-3">
                <h3 className="text-[15px] font-bold text-[#1D2433]">
                  مشخصات فنی و استانداردهای کیفی برنج طارم هاشمی
                </h3>
                <dl className="grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-2">
                  {SPECIFICATIONS.map((row) => (
                    <div
                      key={row.key}
                      className="flex items-center justify-between gap-2 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] p-3"
                    >
                      <dt className="text-[#687385]">{row.key}</dt>
                      <dd className="text-left font-bold text-[#1D2433]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] p-4 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="text-[13px] font-bold text-[#1D2433]">
                  منتخب: {selectedSupplier.shortName} · {TIER_CONFIG[activeTier].label}
                </div>
                <p className="text-[11px] text-[#687385]">
                  مذاکره مستقیم با تأمین‌کننده یا کمک دستیار هوشمند
                </p>
                <p className="text-[11px] text-[#687385]">هزینه ارسال در پیش‌فاکتور محاسبه می‌شود.</p>
              </div>

              <div className="flex w-full flex-col items-end gap-2.5 md:w-auto">
                <div className="flex items-baseline gap-1.5 text-[12px] text-[#687385]">
                  <span>برآورد کل:</span>
                  <span className="text-[18px] font-bold text-[#1D2433]">{formattedTotal}</span>
                  <span>تومان</span>
                </div>

                <div className="flex w-full items-center gap-2.5 md:w-auto">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => void startNegotiation()}
                    isLoading={isStartingChat}
                    loadingText="در حال شروع گفتگو..."
                    className="flex-1 px-7 md:flex-initial"
                  >
                    گفت‌وگو و مذاکره
                  </Button>
                  <Button
                    variant="outline-brand"
                    size="md"
                    href="/buyer/negotiations"
                    className="flex-1 md:flex-initial"
                  >
                    درخواست پیش‌فاکتور
                  </Button>
                </div>

                {chatError && (
                  <p className="w-full rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
                    {chatError}
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card className="space-y-4 lg:col-span-4">
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="group relative block h-[220px] w-full cursor-pointer overflow-hidden rounded-[10px] bg-[#F2F4F7]"
              aria-label="بزرگ‌نمایی تصویر محصول"
            >
              <Image
                src={galleryImages[activeImage]}
                alt={product.title}
                fill
                sizes="(min-width: 1024px) 33vw, 92vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-[6px] bg-white/90 text-[#1D2433] shadow-xs backdrop-blur-xs">
                <Maximize2 className="h-4 w-4" />
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {galleryImages.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`تصویر ${toPersianDigits(index + 1)}`}
                  className={`relative h-[46px] w-[60px] cursor-pointer overflow-hidden rounded-[8px] border-2 transition-all ${
                    activeImage === index
                      ? "scale-105 border-[#D92D43]"
                      : "border-[#DFE3EB] opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={image} alt="" fill sizes="60px" className="object-cover" />
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-[10px] border border-[#F5D0D6] bg-[#FFF5F6] p-3.5">
              <div className="space-y-0.5 text-right">
                <div className="text-[12px] font-bold text-[#1D2433]">حداقل سفارش</div>
                <div className="text-[11px] text-[#687385]">{product.supplier_name}</div>
              </div>
              <div className="text-[15px] font-bold text-[#D92D43]">{product.min_order_label}</div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-[14px] font-bold text-[#1D2433]">مشخصات کالا</h3>

              <dl className="divide-y divide-[#F1F3F7] text-[12px]">
                {productSpecs.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-[#687385]">{row.label}</dt>
                    <dd className="text-left font-bold text-[#1D2433]">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="border-t border-[#F1F3F7] pt-2 text-left text-[11px] text-[#687385]">
                امکان درخواست نمونه پیش از خرید عمده
              </p>
            </div>
          </Card>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#DFE3EB] pt-4 text-[11px] text-[#687385] sm:flex-row">
          <span>قیمت و موجودی نهایی پس از تأیید تأمین‌کننده در پیش‌فاکتور ثبت می‌شود.</span>
          <span>مشاوره خرید: {site.phone}</span>
        </div>
      </main>
    </div>
  );
}
