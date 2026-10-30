// components/InvoicePreviewModal.tsx
"use client";

import { Clock, FileText } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal, { ModalFooter, ModalHeader } from "@/components/ui/Modal";

export type NegotiationItem = {
  id: number;
  code: string;
  invoiceCode: string;
  categoryGroup: "active" | "archived";
  title: string;
  supplier: string;
  repName: string;
  location: string;
  lastOffer: string;
  basePrice: string;
  unitWeight: string;
  bagsText: string;
  statusType: "agreed" | "negotiating" | "expired";
  statusLabel: string;
  timeText: string;
  discountPercent: string;
  savingsAmount: string;
  goodsTotal: string;
  shippingCost: string;
  finalAmount: string;
  image: string;
};

interface InvoicePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: NegotiationItem;
}

export default function InvoicePreviewModal({ isOpen, onClose, item }: InvoicePreviewModalProps) {
  const quantity = item.unitWeight.replace(/\s*کیلوگرم/, "");

  return (
    <Modal open={isOpen} onClose={onClose} size="lg" ariaLabel="پیش‌نمایش پیش‌فاکتور رسمی">
      <ModalHeader
        icon={<FileText className="h-[18px] w-[18px]" />}
        title="پیش‌نمایش پیش‌فاکتور رسمی"
        description={`صادرشده توسط ${item.supplier} · نسخه نمایشی`}
        onClose={onClose}
      />

      <div className="space-y-4 p-6 text-right">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-1">
            <h4 className="text-[18px] font-bold text-[#1D2433]">پیش‌فاکتور فروش</h4>
            <p className="text-[12px] font-bold text-[#1D2433]">{item.supplier}</p>
            <p className="text-[11px] text-[#687385]">
              عرضه عمده برنج ایرانی · {item.location}
            </p>
          </div>

          <div className="space-y-1 text-right text-[11px] text-[#687385] sm:text-left">
            <div>
              شماره: <strong className="font-bold text-[#1D2433]">{item.invoiceCode}</strong>
            </div>
            <div>
              تاریخ صدور: <strong className="font-bold text-[#1D2433]">۱۴۰۵/۰۷/۱۳ · ۱۰:۴۵</strong>
            </div>
            <div>
              پرونده مذاکره: <strong className="font-bold text-[#1D2433]">{item.code}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-4 py-2.5 text-right text-[11px] text-[#1D2433]">
          <span className="font-bold text-[#D92D43]">نمونه نمایشی و فاقد اعتبار حقوقی؛</span> سند
          واقعی، امضا یا مهر قانونی نیست.
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {[
            {
              title: "فروشنده و صادرکننده",
              name: item.supplier,
              meta: `نماینده فروش: ${item.repName} · ${item.location.split("·")[1]?.trim() ?? ""}`,
            },
            {
              title: "خریدار",
              name: "بازرگانی سپهر · حساب نمونه",
              meta: "محل تحویل: انبار سپهر، تهران",
            },
          ].map((party) => (
            <div
              key={party.title}
              className="space-y-1 rounded-[10px] border border-[#DFE3EB] bg-white p-3.5"
            >
              <div className="text-[10px] text-[#98A2B3]">{party.title}</div>
              <div className="text-[13px] font-bold text-[#1D2433]">{party.name}</div>
              <div className="text-[11px] text-[#687385]">{party.meta}</div>
              <div className="text-[10px] text-[#98A2B3]">شناسه مالیاتی: در این نمونه درج نشده</div>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-[10px] border border-[#DFE3EB]">
          <div className="grid grid-cols-12 border-b border-[#DFE3EB] bg-[#F7F8FA] px-4 py-2.5 text-[11px] font-medium text-[#687385]">
            <div className="col-span-1 text-right">ردیف</div>
            <div className="col-span-5 text-right">شرح کالا</div>
            <div className="col-span-2 text-center">مقدار · کیلوگرم</div>
            <div className="col-span-2 text-center">قیمت توافق · هر کیلو</div>
            <div className="col-span-2 text-left">مبلغ کالا · تومان</div>
          </div>
          <div className="grid grid-cols-12 items-center bg-white px-4 py-3.5 text-[12px]">
            <div className="col-span-1 font-bold text-[#1D2433]">۱</div>
            <div className="col-span-5 space-y-0.5">
              <div className="font-bold text-[#1D2433]">{item.title}</div>
              <div className="text-[10px] text-[#98A2B3]">{item.bagsText}</div>
            </div>
            <div className="col-span-2 text-center font-bold text-[#1D2433]">{quantity}</div>
            <div className="col-span-2 text-center font-bold text-[#1D2433]">{item.lastOffer}</div>
            <div className="col-span-2 text-left font-bold text-[#1D2433]">{item.goodsTotal}</div>
          </div>
        </div>

        <p className="text-right text-[10px] text-[#98A2B3]">
          قیمت پایه هر کیلوگرم: {item.basePrice} تومان · تخفیف توافق‌شده: {item.discountPercent} ·
          کسر کل: {item.savingsAmount} تومان
        </p>

        <div className="grid grid-cols-1 items-start gap-5 border-t border-[#F1F3F7] pt-2 sm:grid-cols-12">
          <div className="space-y-1.5 text-[11px] text-[#475467] sm:col-span-7">
            <div className="text-[12px] font-bold text-[#1D2433]">شرایط تحویل مورد توافق</div>
            <div>مبدأ: {item.location} · مقصد: تهران</div>
            <div>ارسال حداکثر ۲ روز کاری پس از پرداخت امانی</div>
            <div>حمل با هماهنگی فروشنده؛ هزینه با خریدار و در مبلغ نهایی منظور شده است.</div>
          </div>

          <div className="space-y-2 text-[11px] sm:col-span-5">
            <div className="flex justify-between gap-2">
              <span className="text-[#687385]">جمع کالا پس از تخفیف</span>
              <span className="font-bold text-[#1D2433]">{item.goodsTotal}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#687385]">هزینه حمل</span>
              <span className="font-bold text-[#1D2433]">{item.shippingCost}</span>
            </div>
            <div className="flex items-center justify-between rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] p-2.5">
              <span className="font-bold text-[#1D2433]">مبلغ نهایی · تومان</span>
              <span className="text-[13px] font-bold text-[#1D2433]">{item.finalAmount}</span>
            </div>
            <div className="text-left text-[10px] text-[#98A2B3]">
              مبلغ اضافی در این نمونه منظور نشده است.
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-[#F1F3F7] pt-3">
          <div className="text-[12px] font-bold text-[#1D2433]">شرایط پرداخت و اعتبار پیش‌فاکتور</div>
          <div className="text-[11px] font-medium text-[#1D2433]">
            پرداخت کل مبلغ به‌صورت امانی تا ۱۴ مهر ۱۴۰۵ ساعت ۱۰:۳۰ · پس از پایان مهلت، تأیید مجدد
            تأمین‌کننده لازم است.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4ED] px-2.5 py-0.5 text-[10px] font-bold text-[#B45309]">
              <Clock className="h-3 w-3" />
              پرداخت‌نشده
            </span>
            <span className="text-[10px] text-[#98A2B3]">
              این پیش‌فاکتور رسید پرداخت نیست؛ ارسال هنوز آغاز نشده است.
            </span>
          </div>

          <div className="pt-1 text-[10px] text-[#98A2B3]">
            صدور و تأیید پیش‌فاکتور با تأمین‌کننده است؛ دستیار هوش مصنوعی صرفاً سوابق مذاکره را ثبت
            می‌کند.
          </div>
        </div>
      </div>

      <ModalFooter>
        <span className="text-[11px] text-[#98A2B3]">پیش‌فاکتور نمونه · ۱ صفحه</span>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Button variant="outline-brand" size="sm" onClick={onClose}>
            بازگشت به معامله
          </Button>
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            دریافت پرونده پی‌دی‌اف
          </Button>
        </div>
      </ModalFooter>
    </Modal>
  );
}
