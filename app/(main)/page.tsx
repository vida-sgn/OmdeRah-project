// app/(main)/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  CheckCircle2,
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  MessageSquare,
  BarChart3,
  Headphones,
  Wheat,
  Laptop,
  Package,
  Factory,
  Building2,
  Box,
  Shirt,
  LayoutGrid,
  Sprout,
  Layers,
  PackageOpen,
  ArrowLeft,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import SectionHeader from "@/components/SectionHeader";
import {
  apiErrorMessage,
  badgeVariantOf,
  getJSON,
  type ApiBuyRequest,
  type ApiCategory,
  type ApiProduct,
  type ApiSupplier,
  type ListEnvelope,
} from "@/lib/api";
import { faNumber, faRelativeTime, toPersianDigits } from "@/lib/format";

type Category = {
  title: string;
  count: string;
  icon: React.ComponentType<{ className?: string }>;
};

type Supplier = {
  id: number;
  name: string;
  description: string;
  responseTime: string;
  experience: string;
  productsCount: string;
  rating: string;
  image: string;
  categoryIcon: React.ComponentType<{ className?: string }>;
};

type BuyRequestIcon = React.ComponentType<{ className?: string }>;

type BuyRequest = {
  id: number;
  title: string;
  category: string;
  amount: string;
  city: string;
  time: string;
  offers: string;
  status: string;
  isUrgent: boolean;
  icon: BuyRequestIcon;
};

/** آیکون هر دسته بر اساس slug بک‌اند؛ دسته ناشناخته آیکون شبکه می‌گیرد */
const CATEGORY_ICONS: Record<string, Category["icon"]> = {
  "agriculture-food": Wheat,
  electronics: Laptop,
  "raw-materials": Package,
  "industrial-machinery": Factory,
  "construction-building": Building2,
  packaging: Box,
  "apparel-textile": Shirt,
  other: LayoutGrid,
};

const CATEGORY_FALLBACK_ICON = LayoutGrid;

/** دسته‌بندی API → کارت صفحه اصلی؛ تعداد کالا با ارقام فارسی نمایش داده می‌شود */
const toCategoryCard = (category: ApiCategory): Category => ({
  title: category.title,
  count: `${faNumber(category.product_count)} کالا`,
  icon: CATEGORY_ICONS[category.slug] ?? CATEGORY_FALLBACK_ICON,
});

const POPULAR_TAGS = ["برنج ایرانی", "پسته صادراتی", "لپ‌تاپ عمده", "گرانول پلی‌اتیلن"];

/** کالای API → داده کارت؛ قیمت و حداقل سفارش متن آماده بک‌اند هستند */
const toProductCard = (product: ApiProduct): ProductCardData => ({
  id: product.id,
  title: product.title,
  supplier: product.supplier_location
    ? `${product.supplier_name} · ${product.supplier_location}`
    : product.supplier_name,
  minOrder: product.min_order_label,
  price: faNumber(product.price_from),
  pricePrefix: "از",
  unit: product.unit,
  badge: product.badge || undefined,
  badgeVariant: badgeVariantOf(product.badge_variant),
  image: product.image_url,
  href: `/product?id=${product.id}`,
});

/**
 * آیکون هر تأمین‌کننده بر اساس شناسه؛ GET /api/suppliers فیلد آیکون ندارد،
 * پس این نگاشت سمت کلاینت می‌ماند و تأمین‌کننده ناشناخته آیکون بسته می‌گیرد.
 */
const SUPPLIER_ICONS: Record<number, Supplier["categoryIcon"]> = {
  1: Sprout,
  2: Laptop,
  3: Layers,
};

const SUPPLIER_FALLBACK_ICON = Package;

/** تأمین‌کننده API → کارت صفحه اصلی؛ تعداد کالا و امتیاز با ارقام فارسی */
const toSupplierCard = (supplier: ApiSupplier): Supplier => ({
  id: supplier.id,
  name: supplier.name,
  description: supplier.description,
  responseTime: supplier.response_time,
  experience: supplier.experience,
  productsCount: `${faNumber(supplier.products_count)} کالا`,
  rating: toPersianDigits(supplier.rating.toFixed(1)),
  image: supplier.image_url,
  categoryIcon: SUPPLIER_ICONS[supplier.id] ?? SUPPLIER_FALLBACK_ICON,
});

/** آیکون کارت درخواست خرید؛ دسته رکوردهای API برچسب فارسی است، پس با کلمه کلیدی تطبیق می‌شود */
const BUY_REQUEST_ICONS: { keyword: string; icon: BuyRequestIcon }[] = [
  { keyword: "کشاورزی", icon: Wheat },
  { keyword: "مواد اولیه", icon: Layers },
  { keyword: "بسته‌بندی", icon: PackageOpen },
  { keyword: "الکترونیک", icon: Laptop },
  { keyword: "صنعتی", icon: Factory },
  { keyword: "ساختمان", icon: Building2 },
  { keyword: "پوشاک", icon: Shirt },
];

const buyRequestIcon = (category: string): BuyRequestIcon =>
  BUY_REQUEST_ICONS.find((entry) => category.includes(entry.keyword))?.icon ?? Box;

/** درخواست خرید API → کارت صفحه اصلی؛ متن‌های فارسی از خود رکورد می‌آیند */
const toBuyRequestCard = (request: ApiBuyRequest): BuyRequest => ({
  id: request.id,
  title: request.title,
  category: request.category,
  amount: request.amount_label,
  city: request.city,
  time: faRelativeTime(request.created_at),
  offers: `${toPersianDigits(request.offers_count)} پیشنهاد`,
  status: request.status,
  isUrgent: request.is_urgent,
  icon: buyRequestIcon(request.category),
});

const VALUE_PROPS = [
  {
    icon: ShieldCheck,
    title: "تأمین‌کنندگان تأییدشده",
    description: "هویت و اطلاعات کسب‌وکار فروشندگان بررسی می‌شود.",
  },
  {
    icon: MessageSquare,
    title: "ارتباط مستقیم و بی‌واسطه",
    description: "با خود تولیدکننده یا عمده‌فروش مذاکره کنید؛ بدون هزینه واسطه.",
  },
  {
    icon: BarChart3,
    title: "مقایسه شفاف پیشنهادها",
    description: "قیمت، کیفیت و شرایط تأمین را کنار هم بررسی کنید.",
  },
  {
    icon: Headphones,
    title: "پشتیبانی در مسیر خرید",
    description: "از اولین استعلام تا انتخاب تأمین‌کننده، همراه شما هستیم.",
  },
];

const HERO_STATS = [
  { icon: Box, label: "بیش از ۱۲۰,۰۰۰ کالای عمده", tone: "text-[#169B62]" },
  { icon: CheckCircle2, label: "بیش از ۸,۵۰۰ تأمین‌کننده", tone: "text-[#169B62]" },
  { icon: MapPin, label: "پوشش سراسر ایران", tone: "text-[#D92D43]" },
];

export default function HomePage() {
  const router = useRouter();
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [activeTag, setActiveTag] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedProductIds, setSavedProductIds] = useState<Array<string | number>>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [buyRequests, setBuyRequests] = useState<BuyRequest[]>([]);
  const [isLoadingBuyRequests, setIsLoadingBuyRequests] = useState(true);
  const [buyRequestsError, setBuyRequestsError] = useState("");
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(true);
  const [suppliersError, setSuppliersError] = useState("");

  // دسته‌بندی‌ها از API خوانده می‌شوند؛ خطا فقط پیام نشان می‌دهد و صفحه نمی‌شکند
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const data = await getJSON<ApiCategory[]>("/api/categories");
        if (cancelled) return;
        setCategories(data.map(toCategoryCard));
        setCategoriesError("");
      } catch (error) {
        if (!cancelled) setCategoriesError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoadingCategories(false);
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // پیشنهادهای منتخب: صفحه اول لیست کالاها
  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const data = await getJSON<ListEnvelope<ApiProduct>>("/api/products?page=1&per_page=4");
        if (cancelled) return;
        setProducts(data.items.map(toProductCard));
        setProductsError("");
      } catch (error) {
        if (!cancelled) setProductsError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoadingProducts(false);
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // درخواست‌های خرید عمومی؛ تازه‌ترین سه رکورد، مثل چیدمان قبلی کارت‌ها
  useEffect(() => {
    let cancelled = false;

    const loadBuyRequests = async () => {
      try {
        const data = await getJSON<ListEnvelope<ApiBuyRequest>>("/api/buy-requests?per_page=3");
        if (cancelled) return;
        setBuyRequests(data.items.map(toBuyRequestCard));
        setBuyRequestsError("");
      } catch (error) {
        if (!cancelled) setBuyRequestsError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoadingBuyRequests(false);
      }
    };

    void loadBuyRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  // تأمین‌کنندگان معتبر از API؛ آیکون هر کارت از نگاشت کلاینتی می‌آید
  useEffect(() => {
    let cancelled = false;

    const loadSuppliers = async () => {
      try {
        const data = await getJSON<ListEnvelope<ApiSupplier>>("/api/suppliers");
        if (cancelled) return;
        setSuppliers(data.items.map(toSupplierCard));
        setSuppliersError("");
      } catch (error) {
        if (!cancelled) setSuppliersError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoadingSuppliers(false);
      }
    };

    void loadSuppliers();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSaveProduct = (id: string | number) => {
    setSavedProductIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    );
  };

  const selectTag = (tag: string) => {
    const isSelected = activeTag === tag;
    setActiveTag(isSelected ? "" : tag);
    setSearchQuery(isSelected ? "" : tag);
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <main className="w-full">
        {/* ================= ۱. HERO ================= */}
        <section className="border-b border-[#DFE3EB] bg-gradient-to-b from-[#FFF5F6] via-white to-white px-6 py-14">
          <div className="mx-auto max-w-[820px] space-y-5 text-center">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#D92D43]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#F5B7B1]" />
              <span>ارتباط مستقیم، فرصت‌های بزرگ‌تر</span>
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#F5B7B1]" />
            </div>

            <h1 className="text-[32px] font-bold leading-tight text-[#1D2433] md:text-[36px]">
              خرید عمده، <span className="text-[#D92D43]">یک جستجو</span> تا تأمین‌کننده
            </h1>

            <p className="text-[14px] text-[#687385]">
              کالای مورد نیاز کسب‌وکارتان را پیدا کنید؛ قیمت بگیرید و بی‌واسطه معامله کنید.
            </p>

            <form
              onSubmit={submitSearch}
              role="search"
              className="mx-auto mt-6 flex max-w-[720px] flex-col items-center gap-2 rounded-[12px] border border-[#DFE3EB] bg-white p-2 shadow-sm transition-colors focus-within:border-[#D92D43] sm:flex-row"
            >
              <div className="flex w-full flex-1 items-center px-3">
                <Search aria-hidden="true" className="ml-2.5 h-5 w-5 shrink-0 text-[#687385]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="نام کالا، دسته‌بندی یا تأمین‌کننده را جستجو کنید..."
                  aria-label="جستجوی کالای عمده"
                  className="w-full bg-transparent py-2 text-[13px] text-[#1D2433] placeholder-[#687385] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="پاک کردن جستجو"
                    className="cursor-pointer text-[#687385] hover:text-[#1D2433]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full sm:w-auto">
                جستجو
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[12px]">
              <span className="text-[#687385]">جستجوهای پرطرفدار:</span>
              {POPULAR_TAGS.map((tag) => (
                <Chip
                  key={tag}
                  size="xs"
                  active={activeTag === tag}
                  removable={activeTag === tag}
                  onClick={() => selectTag(tag)}
                >
                  {tag}
                </Chip>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-[12px] text-[#687385]">
              {HERO_STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-center gap-1.5">
                    <Icon className={`h-4 w-4 ${stat.tone}`} />
                    <span>{stat.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1280px] space-y-14 px-6 py-12">
          {/* ================= ۲. دسته‌بندی‌ها ================= */}
          <section className="space-y-5">
            <SectionHeader
              title="بازار کسب‌وکار شما"
              description="از محصولات کشاورزی تا مواد اولیه؛ همه در یک بازار"
              href="/search"
              linkLabel="همه دسته‌بندی‌ها"
            />

            {isLoadingCategories ? (
              <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                در حال دریافت دسته‌بندی‌ها...
              </p>
            ) : categoriesError ? (
              <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
                {categoriesError}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {categories.map((category, index) => {
                  const Icon = category.icon;
                  const isActive = activeCategoryIdx === index;

                  return (
                    <Card
                      key={category.title}
                      as="article"
                      padding="sm"
                      interactive
                      role="button"
                      tabIndex={0}
                      aria-pressed={isActive}
                      onClick={() => setActiveCategoryIdx(index)}
                      onKeyDown={(event: React.KeyboardEvent) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setActiveCategoryIdx(index);
                        }
                      }}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-2 text-center ${
                        isActive ? "border-[#D92D43] bg-[#FFF5F6] shadow-2xs" : ""
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-[8px] transition-colors ${
                          isActive ? "bg-[#FFE4E8]" : "bg-[#F7F8FA]"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 ${isActive ? "text-[#D92D43]" : "text-[#687385]"}`}
                        />
                      </span>
                      <span className="mt-1 text-[12px] font-bold text-[#1D2433]">
                        {category.title}
                      </span>
                      <span className="text-[11px] text-[#687385]">{category.count}</span>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* ================= ۳. پیشنهادهای منتخب ================= */}
          <section className="space-y-5">
            <SectionHeader
              title="پیشنهادهای منتخب عمده"
              description="قیمت‌های رقابتی، فروشندگان معتبر و موجودی آماده تأمین"
              href="/search"
              linkLabel="مشاهده همه کالاها"
            />

            {isLoadingProducts ? (
              <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                در حال دریافت کالاها...
              </p>
            ) : productsError ? (
              <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
                {productsError}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    saved={savedProductIds.includes(product.id)}
                    onToggleSaved={toggleSaveProduct}
                  />
                ))}
              </div>
            )}
          </section>

          {/* ================= ۴. تأمین‌کنندگان معتبر ================= */}
          <section className="space-y-5">
            <SectionHeader
              title="با خیال راحت، از معتبرها خرید کنید"
              description="تأمین‌کنندگانی با هویت تأییدشده و سابقه روشن در تجارت عمده"
              href="/search"
              linkLabel="همه تأمین‌کنندگان"
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {isLoadingSuppliers ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385] md:col-span-3">
                  در حال دریافت تأمین‌کنندگان...
                </p>
              ) : suppliersError ? (
                <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43] md:col-span-3">
                  {suppliersError}
                </p>
              ) : suppliers.length === 0 ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385] md:col-span-3">
                  تأمین‌کننده‌ای برای نمایش وجود ندارد.
                </p>
              ) : (
                suppliers.map((supplier) => {
                  const CategoryIcon = supplier.categoryIcon;

                  return (
                    <Card
                    key={supplier.id}
                    as="article"
                    padding="none"
                    radius="xl"
                    interactive
                    className="flex flex-col overflow-hidden"
                  >
                    <div className="relative h-[115px] bg-[#F2F4F7]">
                      <Image
                        src={supplier.image}
                        alt={supplier.name}
                        fill
                        sizes="(min-width: 768px) 33vw, 92vw"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5 text-right">
                            <h3 className="text-[16px] font-bold text-[#1D2433]">{supplier.name}</h3>
                            <Badge
                              variant="success"
                              rounded="md"
                              icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            >
                              هویت تأییدشده
                            </Badge>
                          </div>

                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DFE3EB] bg-[#F7F8FA] text-[#169B62]">
                            <CategoryIcon className="h-5 w-5" />
                          </span>
                        </div>

                        <div className="space-y-1 pt-1 text-right">
                          <p className="text-[13px] font-medium text-[#1D2433]">
                            {supplier.description}
                          </p>
                          <p className="text-[12px] text-[#687385]">{supplier.responseTime}</p>
                        </div>
                      </div>

                      <div className="space-y-3.5 border-t border-[#F1F3F7] pt-3.5">
                        <div className="flex items-center justify-between text-[12px] text-[#687385]">
                          <span>{supplier.experience}</span>
                          <span>{supplier.productsCount}</span>
                          <span className="flex items-center gap-1 font-semibold text-[#1D2433]">
                            {supplier.rating}
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          </span>
                        </div>

                        <Button
                          variant="outline-brand"
                          size="sm"
                          fullWidth
                          href="/search"
                          className="bg-[#F9FAFB]"
                        >
                          مشاهده فروشگاه
                        </Button>
                      </div>
                    </div>
                    </Card>
                  );
                })
              )}
            </div>
          </section>

          {/* ================= ۵. درخواست‌های خرید فعال ================= */}
          <section className="space-y-5">
            <SectionHeader
              title="تقاضای واقعی، فرصت‌های تازه"
              description="درخواست‌های خرید فعال را ببینید و به مشتری بعدی‌تان پیشنهاد بدهید"
              href="/buyer/dashboard"
              linkLabel="همه درخواست‌ها"
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {isLoadingBuyRequests ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385] md:col-span-3">
                  در حال دریافت درخواست‌های خرید...
                </p>
              ) : buyRequestsError ? (
                <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43] md:col-span-3">
                  {buyRequestsError}
                </p>
              ) : buyRequests.length === 0 ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385] md:col-span-3">
                  هنوز درخواست خریدی منتشر نشده است.
                </p>
              ) : (
                buyRequests.map((request) => {
                  const RequestIcon = request.icon;

                  return (
                    <Card
                      key={request.id}
                      as="article"
                      radius="xl"
                      interactive
                      className="flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F2] text-[#D92D43]">
                            <RequestIcon className="h-5 w-5" />
                          </span>
                          <Badge
                            variant={request.isUrgent ? "warning" : "success"}
                            icon={
                              request.isUrgent ? (
                                <Clock className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )
                            }
                          >
                            {request.status}
                          </Badge>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <h3 className="text-[15px] font-bold text-[#1D2433]">{request.title}</h3>
                          <p className="text-[12px] text-[#687385]">{request.category}</p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 text-[13px]">
                          <span className="font-bold text-[#1D2433]">مقدار: {request.amount}</span>
                          <span className="flex items-center gap-1 text-[12px] text-[#687385]">
                            <MapPin className="h-3.5 w-3.5" />
                            {request.city}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 space-y-3.5 border-t border-[#F1F3F7] pt-4">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="text-[#687385]">{request.time}</span>
                          <span className="font-medium text-[#169B62]">{request.offers}</span>
                        </div>

                        <Button
                          variant="secondary"
                          size="sm"
                          fullWidth
                          href="/chat"
                          leftIcon={<ArrowLeft className="h-4 w-4" />}
                          className="bg-[#F9FAFB]"
                        >
                          ارسال پیشنهاد قیمت
                        </Button>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </section>

          {/* ================= ۶. ویژگی‌های ارزشی ================= */}
          <Card padding="lg" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#FFF0F2]">
                    <Icon className="h-4 w-4 text-[#D92D43]" />
                  </span>
                  <h4 className="text-[14px] font-bold text-[#1D2433]">{item.title}</h4>
                  <p className="text-[12px] text-[#687385]">{item.description}</p>
                </div>
              );
            })}
          </Card>

          {/* ================= ۷. بنر پایانی ================= */}
          <section className="relative grid min-h-[210px] grid-cols-1 overflow-hidden rounded-[16px] bg-[#1D2433] text-white md:grid-cols-12">
            <div className="z-10 flex flex-col justify-center space-y-3 bg-[#1D2433] p-8 md:col-span-7 md:p-10">
              <span className="text-[12px] text-gray-300">برای خرید بعدی کسب‌وکارتان</span>
              <h3 className="text-[22px] font-bold md:text-[25px]">
                شما درخواست کنید؛ بازار پیشنهاد می‌دهد.
              </h3>
              <p className="max-w-lg text-[13px] leading-6 text-gray-300">
                نیازتان را یک‌بار ثبت کنید و از چند تأمین‌کننده معتبر قیمت بگیرید. رایگان، سریع و
                بدون واسطه.
              </p>
              <div className="flex items-center gap-4 pt-2">
                <Button variant="primary" size="md" href="/buyer/dashboard">
                  ثبت رایگان درخواست خرید
                </Button>
                <span className="text-[12px] text-gray-300">ثبت در کمتر از ۲ دقیقه</span>
              </div>
            </div>

            <div className="relative min-h-[180px] md:col-span-5">
              <Image
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80"
                alt="انبار عمده‌راه"
                fill
                sizes="(min-width: 768px) 42vw, 92vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1D2433] via-[#1D2433]/30 to-transparent" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
