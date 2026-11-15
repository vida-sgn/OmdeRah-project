// components/search/SearchResults.tsx
"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Search } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import FilterSection from "@/components/search/FilterSection";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import EmptyState from "@/components/ui/EmptyState";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import {
  apiErrorMessage,
  badgeVariantOf,
  getJSON,
  type ApiProduct,
  type ListEnvelope,
} from "@/lib/api";
import { faNumber, toEnglishDigits, toPersianDigits } from "@/lib/format";

const PROVINCES = [
  { name: "مازندران", count: "۲۲" },
  { name: "گیلان", count: "۱۶" },
  { name: "تهران", count: "۱۰" },
  { name: "گلستان", count: "۵" },
  { name: "فارس", count: "۳" },
];

const MIN_ORDER_OPTIONS = [
  { id: "100", label: "۱۰۰ کیلوگرم" },
  { id: "500", label: "۵۰۰ کیلوگرم" },
  { id: "1000", label: "۱ تن" },
  { id: "none", label: "بدون محدودیت" },
];

const SORT_OPTIONS = [
  { value: "relevant", label: "مرتبط‌ترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "rating", label: "بالاترین امتیاز" },
];

const PER_PAGE = 12;

/** کالای API → داده کارت؛ قیمت پایه و حداقل سفارش متن آماده بک‌اند هستند */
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
  rating: product.rating_value > 0 ? toPersianDigits(product.rating_value.toFixed(1)) : undefined,
  ctaLabel: "استعلام سریع قیمت",
  ctaHref: "/chat",
  href: `/product?id=${product.id}`,
  image: product.image_url,
});

export default function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q } = use(searchParams);
  // کوئری ممکن است از هدر یا صفحه اصلی بیاید؛ «q» و «query» هر دو پذیرفته می‌شوند
  const rawQuery = (Array.isArray(q) ? q[0] : q) ?? "";
  const query = rawQuery.trim();

  const router = useRouter();

  const [minPriceInput, setMinPriceInput] = useState("80000");
  const [maxPriceInput, setMaxPriceInput] = useState("180000");
  const [appliedPrice, setAppliedPrice] = useState<{ min: number; max: number } | null>({
    min: 80000,
    max: 180000,
  });

  const [selectedMinOrder, setSelectedMinOrder] = useState("500");
  const [selectedProvinces, setSelectedProvinces] = useState<string[]>([]);
  const [provinceSearch, setProvinceSearch] = useState("");
  const [showAllProvinces, setShowAllProvinces] = useState(false);
  const [onlyReadyToShip, setOnlyReadyToShip] = useState(true);

  const [bookmarkedIds, setBookmarkedIds] = useState<Array<string | number>>([]);
  const [sortBy, setSortBy] = useState("relevant");
  const [currentPage, setCurrentPage] = useState(1);

  const [items, setItems] = useState<ProductCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [openSections, setOpenSections] = useState({
    price: true,
    minOrder: true,
    province: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((previous) => ({ ...previous, [section]: !previous[section] }));
  };

  const toggleBookmark = (id: string | number) => {
    setBookmarkedIds((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    );
  };

  const toggleProvince = (province: string) => {
    setCurrentPage(1);
    setSelectedProvinces((previous) =>
      previous.includes(province)
        ? previous.filter((item) => item !== province)
        : [...previous, province]
    );
  };

  // ورودی قیمت ممکن است رقم فارسی داشته باشد؛ قبل از پارس به لاتین تبدیل می‌شود
  const parsePriceInput = (value: string): number => {
    const parsed = parseInt(toEnglishDigits(value).replace(/[^\d]/g, ""), 10);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const handleApplyPrice = () => {
    const min = parsePriceInput(minPriceInput);
    const max = parsePriceInput(maxPriceInput) || 1_000_000;
    setCurrentPage(1);
    setAppliedPrice({ min, max });
  };

  const clearAllFilters = () => {
    setCurrentPage(1);
    setAppliedPrice(null);
    setMinPriceInput("");
    setMaxPriceInput("");
    setSelectedMinOrder("none");
    setSelectedProvinces([]);
    setOnlyReadyToShip(false);
  };

  const clearQuery = () => {
    setCurrentPage(1);
    router.replace("/search");
  };

  // فیلترها همان پارامترهای GET /api/products هستند؛ هر تغییر فیلتر یک درخواست تازه می‌فرستد
  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams();
    if (query) params.set("q", query);
    // بک‌اند یک استان را دقیق می‌پذیرد؛ بقیه انتخاب‌ها هم فرستاده می‌شوند و اولی اعمال می‌شود
    selectedProvinces.forEach((province) => params.append("province", province));
    if (appliedPrice?.min) params.set("min_price", String(appliedPrice.min));
    if (appliedPrice?.max) params.set("max_price", String(appliedPrice.max));
    if (selectedMinOrder !== "none") params.set("min_order", selectedMinOrder);
    if (onlyReadyToShip) params.set("ready_to_ship", "1");
    params.set("sort", sortBy);
    params.set("page", String(currentPage));
    params.set("per_page", String(PER_PAGE));

    const load = async () => {
      setIsLoading(true);
      try {
        const data = await getJSON<ListEnvelope<ApiProduct>>(`/api/products?${params.toString()}`);
        if (cancelled) return;
        setItems(data.items.map(toProductCard));
        setTotal(data.total);
        setTotalPages(Math.max(data.total_pages, 1));
        setLoadError("");
      } catch (error) {
        if (cancelled) return;
        setItems([]);
        setTotal(0);
        setTotalPages(1);
        setLoadError(apiErrorMessage(error));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [query, appliedPrice, selectedMinOrder, selectedProvinces, onlyReadyToShip, sortBy, currentPage]);

  const suppliersCount = new Set(items.map((product) => product.supplier)).size;

  const visibleProvinces = PROVINCES.filter((province) =>
    province.name.includes(provinceSearch)
  ).slice(0, showAllProvinces ? PROVINCES.length : 3);

  // شماره صفحه‌های قابل نمایش در نوار پایین نتایج
  const pageNumbers = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => index + 1);
  const firstShownItem = items.length === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
  const lastShownItem = (currentPage - 1) * PER_PAGE + items.length;

  const activeFilters: { key: string; label: string; onRemove: () => void }[] = [];

  if (query) {
    activeFilters.push({
      key: "query",
      label: `جستجو: ${query}`,
      onRemove: clearQuery,
    });
  }

  if (appliedPrice) {
    activeFilters.push({
      key: "price",
      label: `${faNumber(appliedPrice.min)} تا ${faNumber(appliedPrice.max)} تومان`,
      onRemove: () => {
        setCurrentPage(1);
        setAppliedPrice(null);
      },
    });
  }

  if (selectedMinOrder !== "none") {
    activeFilters.push({
      key: "minOrder",
      label:
        selectedMinOrder === "1000"
          ? "حداقل سفارش تا ۱ تن"
          : `حداقل سفارش تا ${faNumber(Number(selectedMinOrder))} کیلوگرم`,
      onRemove: () => {
        setCurrentPage(1);
        setSelectedMinOrder("none");
      },
    });
  }

  if (onlyReadyToShip) {
    activeFilters.push({
      key: "ready",
      label: "آماده ارسال",
      onRemove: () => {
        setCurrentPage(1);
        setOnlyReadyToShip(false);
      },
    });
  }

  selectedProvinces.forEach((province) => {
    activeFilters.push({
      key: `province-${province}`,
      label: `استان: ${province}`,
      onRemove: () => toggleProvince(province),
    });
  });

  const hasNoResult = !isLoading && !loadError && items.length === 0;

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]" dir="rtl">
      <main className="mx-auto max-w-[1280px] space-y-6 px-6 py-6">
        {/* ================= ۱. سربرگ و مسیر صفحه ================= */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <Breadcrumbs
              items={[
                { label: "عمده‌راه", href: "/" },
                { label: "کشاورزی و غذایی", href: "/search" },
                { label: query || "برنج" },
              ]}
            />
            <h1 className="text-[24px] font-bold text-[#1D2433]">
              {query ? (
                <>
                  نتایج جستجو برای «<span className="text-[#D92D43]">{query}</span>»
                </>
              ) : (
                "نتایج جستجو برای «برنج»"
              )}
            </h1>
          </div>

          <span className="text-[12px] text-[#687385]">
            {loadError
              ? "نتایج در دسترس نیست"
              : isLoading
                ? "در حال دریافت نتایج..."
                : hasNoResult
                  ? "هیچ کالایی پیدا نشد"
                  : `${faNumber(total)} کالای عمده از ${faNumber(suppliersCount)} تأمین‌کننده`}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* -------- ستون نتایج -------- */}
          <div className="space-y-5 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {activeFilters.length > 0 && (
                  <span className="ml-1 text-[12px] text-[#687385]">فیلترهای فعال:</span>
                )}

                {activeFilters.map((filter) => (
                  <Chip
                    key={filter.key}
                    size="xs"
                    active
                    removable
                    onClick={filter.onRemove}
                    aria-label={`حذف فیلتر ${filter.label}`}
                  >
                    {filter.label}
                  </Chip>
                ))}

                {activeFilters.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAllFilters();
                      if (query) clearQuery();
                    }}
                    className="cursor-pointer rounded-full border border-[#DFE3EB] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#687385] transition-colors hover:border-[#D92D43] hover:text-[#D92D43]"
                  >
                    حذف همه
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-[12px]">
                <span className="text-[#687385]">مرتب‌سازی:</span>
                <Select
                  id="sort"
                  aria-label="مرتب‌سازی نتایج"
                  options={SORT_OPTIONS}
                  value={sortBy}
                  onValueChange={(value) => {
                    setCurrentPage(1);
                    setSortBy(value);
                  }}
                  selectSize="sm"
                  className="w-[150px]"
                />
              </div>
            </div>

            {loadError ? (
              <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
                {loadError}
              </p>
            ) : isLoading ? (
              <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                در حال دریافت کالاها...
              </p>
            ) : hasNoResult ? (
              <EmptyState
                title={query ? `نتیجه‌ای برای «${query}» پیدا نشد!` : "کالایی با این مشخصات پیدا نشد!"}
                description="عبارت دیگری را جستجو کنید یا فیلترها را بردارید."
                icon={<Search className="h-5 w-5" />}
                action={
                  <div className="mt-1 flex items-center gap-2">
                    {query && (
                      <Button variant="outline-brand" size="sm" onClick={clearQuery}>
                        مشاهده همه کالاها
                      </Button>
                    )}
                    <Button variant="primary" size="sm" onClick={clearAllFilters}>
                      حذف همه فیلترها
                    </Button>
                  </div>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    saved={bookmarkedIds.includes(product.id)}
                    onToggleSaved={toggleBookmark}
                  />
                ))}
              </div>
            )}

            {!hasNoResult && !loadError && !isLoading && (
              <>
                <div className="flex flex-col items-center justify-between gap-4 pt-4 text-[12px] text-[#687385] sm:flex-row">
                  <span>
                    صفحه {toPersianDigits(currentPage)} از {toPersianDigits(totalPages)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {pageNumbers.map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        aria-current={currentPage === page ? "page" : undefined}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] font-bold transition-colors ${
                          currentPage === page
                            ? "bg-[#D92D43] text-white"
                            : "border border-[#DFE3EB] bg-white text-[#1D2433] hover:border-[#D92D43]"
                        }`}
                      >
                        {toPersianDigits(page)}
                      </button>
                    ))}
                    {totalPages > pageNumbers.length && (
                      <>
                        <span className="px-1 text-[#687385]">...</span>
                        <button
                          type="button"
                          onClick={() => setCurrentPage(totalPages)}
                          aria-current={currentPage === totalPages ? "page" : undefined}
                          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] font-bold transition-colors ${
                            currentPage === totalPages
                              ? "bg-[#D92D43] text-white"
                              : "border border-[#DFE3EB] bg-white text-[#1D2433] hover:border-[#D92D43]"
                          }`}
                        >
                          {toPersianDigits(totalPages)}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentPage((page) => (page < totalPages ? page + 1 : totalPages))
                      }
                      className="mr-1 flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border border-[#DFE3EB] bg-white px-3 font-bold text-[#D92D43] transition-colors hover:border-[#D92D43]"
                    >
                      <span>صفحه بعد</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span>
                    نمایش {toPersianDigits(firstShownItem)} تا {toPersianDigits(lastShownItem)} از{" "}
                    {toPersianDigits(total)} کالا
                  </span>
                </div>

                <p className="pt-1 text-right text-[11px] text-[#98A2B3]">
                  قیمت‌ها بر اساس حجم سفارش تغییر می‌کنند؛ قیمت و موجودی نهایی با تأیید تأمین‌کننده
                  معتبر است.
                </p>
              </>
            )}
          </div>

          {/* -------- ستون فیلترها -------- */}
          <aside className="space-y-5 rounded-[12px] border border-[#DFE3EB] bg-white p-5 lg:col-span-3">
            <div className="flex items-center justify-between border-b border-[#F1F3F7] pb-4">
              <h2 className="text-[16px] font-bold text-[#1D2433]">فیلترها</h2>
              <button
                type="button"
                onClick={clearAllFilters}
                className="cursor-pointer rounded-full bg-[#FFF0F2] px-3 py-1 text-[11px] font-bold text-[#D92D43] transition-colors hover:bg-[#FFE4E8]"
              >
                پاک کردن
              </button>
            </div>

            <FilterSection
              title="قیمت هر کیلوگرم"
              open={openSections.price}
              onToggle={() => toggleSection("price")}
            >
              <p className="text-[11px] text-[#98A2B3]">بازه قیمت عمده · تومان</p>

              <div className="grid grid-cols-2 gap-2 text-[12px]">
                {[
                  { id: "min", label: "از", value: minPriceInput, setter: setMinPriceInput },
                  { id: "max", label: "تا", value: maxPriceInput, setter: setMaxPriceInput },
                ].map((field) => (
                  <div
                    key={field.id}
                    className="flex h-[36px] items-center justify-center gap-1 rounded-[8px] border border-[#DFE3EB] bg-white px-2.5 focus-within:border-[#D92D43]"
                  >
                    <label htmlFor={`price-${field.id}`} className="text-[11px] text-[#687385]">
                      {field.label}
                    </label>
                    <input
                      id={`price-${field.id}`}
                      type="text"
                      inputMode="numeric"
                      value={field.value}
                      onChange={(event) => field.setter(event.target.value)}
                      className="w-full bg-transparent text-center font-bold text-[#1D2433] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <Button
                variant="outline-brand"
                size="sm"
                fullWidth
                onClick={handleApplyPrice}
                className="border-[#F5D0D6] bg-[#FFF5F6] hover:bg-[#FFE4E8]"
              >
                اعمال بازه قیمت
              </Button>
            </FilterSection>

            <FilterSection
              title="حداقل سفارش"
              open={openSections.minOrder}
              onToggle={() => toggleSection("minOrder")}
            >
              <p className="text-[11px] text-[#98A2B3]">کالاهایی با حداقل سفارش تا</p>

              <div className="space-y-2.5 pt-1 text-[12px]">
                {MIN_ORDER_OPTIONS.map((option) => {
                  const isSelected = selectedMinOrder === option.id;
                  return (
                    <label
                      key={option.id}
                      className="flex cursor-pointer select-none items-center justify-between py-0.5"
                    >
                      <span className={isSelected ? "font-bold text-[#1D2433]" : "text-[#687385]"}>
                        {option.label}
                      </span>
                      <input
                        type="radio"
                        name="min-order"
                        value={option.id}
                        checked={isSelected}
                        onChange={() => {
                          setCurrentPage(1);
                          setSelectedMinOrder(option.id);
                        }}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                          isSelected ? "border-[#D92D43] bg-[#D92D43]" : "border-[#DFE3EB] bg-white"
                        }`}
                      >
                        {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </span>
                    </label>
                  );
                })}
              </div>
            </FilterSection>

            <FilterSection
              title="استان تأمین‌کننده"
              open={openSections.province}
              onToggle={() => toggleSection("province")}
            >
              <div className="relative">
                <input
                  type="search"
                  value={provinceSearch}
                  onChange={(event) => setProvinceSearch(event.target.value)}
                  placeholder="جستجوی استان"
                  aria-label="جستجوی استان"
                  className="h-[36px] w-full rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] pl-3 pr-8 text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:border-[#D92D43] focus:outline-none"
                />
                <Search className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]" />
              </div>

              <div className="space-y-2.5 pt-1 text-[12px]">
                {visibleProvinces.map((province) => {
                  const isChecked = selectedProvinces.includes(province.name);
                  return (
                    <label
                      key={province.name}
                      className="flex cursor-pointer select-none items-center justify-between py-0.5 text-[#687385] hover:text-[#1D2433]"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleProvince(province.name)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors ${
                            isChecked
                              ? "border-[#D92D43] bg-[#D92D43] text-white"
                              : "border-[#DFE3EB] bg-white"
                          }`}
                        >
                          {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className={isChecked ? "font-bold text-[#1D2433]" : ""}>
                          {province.name}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#98A2B3]">{province.count}</span>
                    </label>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowAllProvinces((value) => !value)}
                className="block cursor-pointer pt-1 text-[11px] font-bold text-[#D92D43] hover:underline"
              >
                {showAllProvinces ? "مشاهده کمتر" : "مشاهده همه استان‌ها"}
              </button>
            </FilterSection>

            <Toggle
              id="only-ready"
              checked={onlyReadyToShip}
              onChange={(value) => {
                setCurrentPage(1);
                setOnlyReadyToShip(value);
              }}
              label="فقط آماده ارسال"
              description="موجودی تأییدشده در انبار تأمین‌کننده"
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
