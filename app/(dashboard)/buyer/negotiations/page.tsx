// app/(dashboard)/buyer/negotiations/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import InvoicePreviewModal, { type NegotiationItem } from "@/components/InvoicePreviewModal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Tabs from "@/components/ui/Tabs";
import {
  authFetch,
  buyerErrorMessage,
  type ApiNegotiation,
  type ListEnvelope,
} from "@/lib/api";
import { faNumber, faRelativeTime, toPersianDigits } from "@/lib/format";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Search,
  SlidersHorizontal,
} from "lucide-react";

type NegotiationTab = "active" | "archived";

/** مذاکره API → قالب NegotiationItem که کارت‌ها و مودال پیش‌فاکتور می‌خوانند */
const toNegotiationItem = (negotiation: ApiNegotiation): NegotiationItem => ({
  id: negotiation.id,
  code: negotiation.code,
  invoiceCode: negotiation.invoice_code,
  categoryGroup: negotiation.category_group,
  title: negotiation.product_title,
  supplier: negotiation.supplier_name,
  repName: negotiation.rep_name,
  location: negotiation.location,
  lastOffer: faNumber(negotiation.last_offer_price),
  basePrice: faNumber(negotiation.base_price),
  unitWeight: negotiation.unit_weight_label,
  bagsText: negotiation.bags_text,
  statusType: negotiation.status,
  statusLabel: negotiation.status_label,
  timeText: faRelativeTime(negotiation.updated_at || negotiation.created_at),
  discountPercent: negotiation.discount_percent,
  savingsAmount: faNumber(negotiation.savings_amount),
  goodsTotal: faNumber(negotiation.goods_total),
  shippingCost: faNumber(negotiation.shipping_cost),
  finalAmount: faNumber(negotiation.final_amount),
  image: negotiation.image_url,
});

export default function BuyerNegotiationsPage() {
  const [activeTab, setActiveTab] = useState<NegotiationTab>("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState<NegotiationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedInvoiceItem, setSelectedInvoiceItem] = useState<NegotiationItem | null>(null);
  // شمار مذاکرات فعال براي عنوان تب؛ null یعنی هنوز خوانده نشده است
  const [activeTotal, setActiveTotal] = useState<number | null>(null);

  // تعداد تب فعال جداگانه خوانده می‌شود تا با فیلتر جستجو یا تب آرشیو جابه‌جا نشود
  useEffect(() => {
    let cancelled = false;

    authFetch<ListEnvelope<ApiNegotiation>>("/api/buyer/negotiations?tab=active&per_page=1")
      .then((data) => {
        if (!cancelled) setActiveTotal(data.total);
      })
      .catch(() => {
        if (!cancelled) setActiveTotal(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // تب و جستجو مستقیم به ?tab= و ?q= همان مسیر می‌روند؛ تایپ با یک تأخیر کوتاه جستجو می‌شود
  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({ tab: activeTab, per_page: "100" });
        const query = searchQuery.trim();
        if (query) params.set("q", query);

        const data = await authFetch<ListEnvelope<ApiNegotiation>>(
          `/api/buyer/negotiations?${params.toString()}`
        );
        if (cancelled) return;
        setItems(data.items.map(toNegotiationItem));
        setLoadError("");
      } catch (error) {
        if (cancelled) return;
        setItems([]);
        setLoadError(buyerErrorMessage(error, "دریافت مذاکرات ممکن نشد."));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeTab, searchQuery]);

  return (
    <div className="space-y-6" dir="rtl">
      <DashboardPageHeader
        title="مذاکرات و پیش‌فاکتورها"
        description="مدیریت گفتگوهای هوش مصنوعی، توافق‌ها و پیش‌فاکتورهای رسمی صادرشده"
        actions={
          <Tabs
            variant="pill"
            ariaLabel="دسته‌بندی مذاکرات"
            items={[
              {
                id: "active",
                label:
                  activeTotal === null
                    ? "مذاکرات فعال"
                    : `مذاکرات فعال (${toPersianDigits(activeTotal)})`,
              },
              { id: "archived", label: "آرشیو توافق‌ها" },
            ]}
            value={activeTab}
            onChange={setActiveTab}
          />
        }
      />

      <Card padding="sm" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="relative w-full max-w-md flex-1">
          <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687385]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="جستجو بر اساس نام کالا، تأمین‌کننده یا کد پرونده..."
            aria-label="جستجوی مذاکرات"
            className="h-[40px] w-full rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] pl-4 pr-10 text-right text-[12px] text-[#1D2433] placeholder-[#98A2B3] transition-colors focus:border-[#D92D43] focus:bg-white focus:outline-none"
          />
        </div>

        <Button
          variant="secondary"
          size="xs"
          leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
          className="self-end sm:self-auto"
        >
          فیلتر پیشرفته
        </Button>
      </Card>

      <div className="space-y-4">
        {isLoading ? (
          <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
            در حال دریافت مذاکرات...
          </p>
        ) : loadError ? (
          <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
            {loadError}
          </p>
        ) : items.length === 0 ? (
          <EmptyState
            title="موردی یافت نشد!"
            description="هیچ مذاکره‌ای با این مشخصات در این بخش وجود ندارد."
            icon={<Inbox className="h-5 w-5" />}
            action={
              <Button variant="secondary" size="sm" onClick={() => setSearchQuery("")}>
                پاک کردن جستجو
              </Button>
            }
          />
        ) : (
          items.map((item) => (
            <Card key={item.id} interactive className="hover:border-[#D92D43]">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[10px] border border-[#DFE3EB] bg-[#F2F4F7]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-1 text-right">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-bold text-[#1D2433]">{item.title}</h3>
                      <span className="rounded border border-[#DFE3EB] bg-[#F7F8FA] px-2 py-0.5 font-mono text-[11px] text-[#98A2B3]">
                        {item.code}
                      </span>
                    </div>

                    <p className="text-[12px] text-[#687385]">
                      تأمین‌کننده: <strong className="text-[#1D2433]">{item.supplier}</strong> (
                      {item.location})
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#98A2B3]">
                      <span>
                        حجم: <strong className="text-[#475467]">{item.unitWeight}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        آخرین پیشنهاد:{" "}
                        <strong className="text-[#D92D43]">{item.lastOffer} تومان/کیلو</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-4 border-t border-[#F1F3F7] pt-4 sm:flex-row sm:items-center lg:border-t-0 lg:pt-0">
                  <div className="space-y-1 text-right sm:text-left">
                    <Badge
                      variant={item.statusType === "agreed" ? "success" : "warning"}
                      icon={
                        item.statusType === "agreed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )
                      }
                    >
                      {item.statusLabel}
                    </Badge>
                    <div className="text-[10px] text-[#98A2B3]">{item.timeText}</div>
                  </div>

                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <Button
                      variant="outline-brand"
                      size="sm"
                      leftIcon={<FileText className="h-4 w-4" />}
                      onClick={() => setSelectedInvoiceItem(item)}
                    >
                      پیش‌فاکتور رسمی
                    </Button>

                    <Button
                      variant="primary"
                      size="sm"
                      href={`/chat?id=${item.id}`}
                      leftIcon={<ArrowLeft className="h-4 w-4" />}
                    >
                      ادامه گفتگو
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {selectedInvoiceItem && (
        <InvoicePreviewModal
          isOpen
          onClose={() => setSelectedInvoiceItem(null)}
          item={selectedInvoiceItem}
        />
      )}
    </div>
  );
}
