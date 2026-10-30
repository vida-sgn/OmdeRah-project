// app/(dashboard)/buyer/negotiations/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import DashboardPageHeader from "@/components/dashboard/PageHeader";
import InvoicePreviewModal, { type NegotiationItem } from "@/components/InvoicePreviewModal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Tabs from "@/components/ui/Tabs";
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

const NEGOTIATIONS: NegotiationItem[] = [
  {
    id: 1,
    code: "NEGO-1405-01",
    invoiceCode: "INV-1405-8821",
    categoryGroup: "active",
    title: "برنج طارم هاشمی درجه یک",
    supplier: "شالیکوبی خوشه طلایی",
    repName: "حسین رضایی",
    location: "مازندران · بابل",
    lastOffer: "۱۲۶,۰۰۰",
    basePrice: "۱۳۰,۰۰۰",
    unitWeight: "۵,۰۰۰ کیلوگرم",
    bagsText: "۵۰۰ کیسه ۱۰ کیلوگرمی",
    statusType: "negotiating",
    statusLabel: "در حال مذاکره",
    timeText: "۱۰ دقیقه پیش",
    discountPercent: "۳٪",
    savingsAmount: "۲۰,۰۰۰,۰۰۰",
    goodsTotal: "۶۳۰,۰۰۰,۰۰۰",
    shippingCost: "۳,۰۰۰,۰۰۰",
    finalAmount: "۶۳۳,۰۰۰,۰۰۰",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 2,
    code: "NEGO-1405-02",
    invoiceCode: "INV-1405-8815",
    categoryGroup: "active",
    title: "پسته اکبری صادراتی",
    supplier: "خشکبار سبز کرمان",
    repName: "رضا کریمی",
    location: "کرمان",
    lastOffer: "۸۲۰,۰۰۰",
    basePrice: "۸۴۰,۰۰۰",
    unitWeight: "۱۰۰ کیلوگرم",
    bagsText: "۱۰ کیسه ۱۰ کیلوگرمی",
    statusType: "agreed",
    statusLabel: "توافق‌شده · آماده پیش‌فاکتور",
    timeText: "۲ ساعت پیش",
    discountPercent: "۲.۳٪",
    savingsAmount: "۲,۰۰۰,۰۰۰",
    goodsTotal: "۸۲,۰۰۰,۰۰۰",
    shippingCost: "۲,۰۰۰,۰۰۰",
    finalAmount: "۸۴,۰۰۰,۰۰۰",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 3,
    code: "NEGO-1405-03",
    invoiceCode: "INV-1405-8790",
    categoryGroup: "active",
    title: "برنج فجر سورت‌شده",
    supplier: "تعاونی شالیکاران خزر",
    repName: "محسن صادقی",
    location: "مازندران · آمل",
    lastOffer: "۹۵,۰۰۰",
    basePrice: "۹۸,۰۰۰",
    unitWeight: "۵۰۰ کیلوگرم",
    bagsText: "۵۰ کیسه ۱۰ کیلوگرمی",
    statusType: "negotiating",
    statusLabel: "در انتظار پاسخ فروشنده",
    timeText: "دیروز",
    discountPercent: "۳٪",
    savingsAmount: "۱,۵۰۰,۰۰۰",
    goodsTotal: "۴۷,۵۰۰,۰۰۰",
    shippingCost: "۱,۵۰۰,۰۰۰",
    finalAmount: "۴۹,۰۰۰,۰۰۰",
    image: "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=300&q=80",
  },
];

export default function BuyerNegotiationsPage() {
  const [activeTab, setActiveTab] = useState<NegotiationTab>("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceItem, setSelectedInvoiceItem] = useState<NegotiationItem | null>(null);

  const filteredItems = NEGOTIATIONS.filter((item) => {
    if (activeTab === "active" && item.categoryGroup !== "active") return false;
    if (activeTab === "archived" && item.categoryGroup !== "archived") return false;
    if (
      searchQuery &&
      !item.title.includes(searchQuery) &&
      !item.supplier.includes(searchQuery) &&
      !item.code.includes(searchQuery)
    ) {
      return false;
    }
    return true;
  });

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
              { id: "active", label: "مذاکرات فعال (۳)" },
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
        {filteredItems.length === 0 ? (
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
          filteredItems.map((item) => (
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
                      href="/chat"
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
