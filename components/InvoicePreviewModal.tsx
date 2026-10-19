// components/InvoicePreviewModal.tsx
"use client";

import { FileText, Clock } from "lucide-react";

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

export default function InvoicePreviewModal({
  isOpen,
  onClose,
  item,
}: InvoicePreviewModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D2433]/55 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[16px] border border-[#DFE3EB] max-w-[680px] w-full overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* هدر بالای مودال پیش‌فاکتور */}
        <div className="px-6 py-4 border-b border-[#F1F3F7] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#FFF0F2] text-[#D92D43] flex items-center justify-center shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div className="text-right space-y-0.5">
              <h3 className="text-[14px] font-bold text-[#1D2433]">
                پیش‌نمایش پیش‌فاکتور رسمی
              </h3>
              <p className="text-[11px] text-[#98A2B3]">
                صادرشده توسط {item.supplier} · نسخه نمایشی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-[32px] px-3.5 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[11px] font-bold transition-colors cursor-pointer"
          >
            بستن
          </button>
        </div>

        {/* بدنه پیش‌فاکتور رسمی */}
        <div className="p-6 space-y-4 text-right">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-[18px] font-bold text-[#1D2433]">
                پیش‌فاکتور فروش
              </h4>
              <p className="text-[12px] font-bold text-[#1D2433]">
                {item.supplier}
              </p>
              <p className="text-[11px] text-[#687385]">
                عرضه عمده برنج ایرانی · مازندران، بابل
              </p>
            </div>

            <div className="text-right sm:text-left space-y-1 text-[11px] text-[#687385]">
              <div>
                شماره:{" "}
                <strong className="font-bold text-[#1D2433]">
                  {item.invoiceCode}
                </strong>
              </div>
              <div>
                تاریخ صدور:{" "}
                <strong className="font-bold text-[#1D2433]">
                  ۱۴۰۵/۰۷/۱۳ · ۱۰:۴۵
                </strong>
              </div>
              <div>
                پرونده مذاکره:{" "}
                <strong className="font-bold text-[#1D2433]">
                  {item.code}
                </strong>
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-[8px] bg-[#FFF5F6] border border-[#F5D0D6] text-[11px] text-[#1D2433] text-right">
            <span className="font-bold text-[#D92D43]">
              نمونه نمایشی و فاقد اعتبار حقوقی؛
            </span>{" "}
            سند واقعی، امضا یا مهر قانونی نیست.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-[10px] border border-[#DFE3EB] bg-white space-y-1">
              <div className="text-[10px] text-[#98A2B3]">
                فروشنده و صادرکننده
              </div>
              <div className="text-[13px] font-bold text-[#1D2433]">
                {item.supplier}
              </div>
              <div className="text-[11px] text-[#687385]">
                نماینده فروش: {item.repName} · بابل
              </div>
              <div className="text-[10px] text-[#98A2B3]">
                شناسه مالیاتی: در این نمونه درج نشده
              </div>
            </div>

            <div className="p-3.5 rounded-[10px] border border-[#DFE3EB] bg-white space-y-1">
              <div className="text-[10px] text-[#98A2B3]">خریدار</div>
              <div className="text-[13px] font-bold text-[#1D2433]">
                بازرگانی سپهر · حساب نمونه
              </div>
              <div className="text-[11px] text-[#687385]">
                محل تحویل: انبار سپهر، تهران
              </div>
              <div className="text-[10px] text-[#98A2B3]">
                شناسه مالیاتی: در این نمونه درج نشده
              </div>
            </div>
          </div>

          <div className="rounded-[10px] border border-[#DFE3EB] overflow-hidden">
            <div className="grid grid-cols-12 bg-[#F7F8FA] px-4 py-2.5 text-[11px] font-medium text-[#687385] border-b border-[#DFE3EB]">
              <div className="col-span-1 text-right">ردیف</div>
              <div className="col-span-5 text-right">شرح کالا</div>
              <div className="col-span-2 text-center">مقدار · کیلوگرم</div>
              <div className="col-span-2 text-center">قیمت توافق · هر کیلو</div>
              <div className="col-span-2 text-left">مبلغ کالا · تومان</div>
            </div>
            <div className="grid grid-cols-12 items-center px-4 py-3.5 text-[12px] bg-white">
              <div className="col-span-1 font-bold text-[#1D2433]">۱</div>
              <div className="col-span-5 space-y-0.5">
                <div className="font-bold text-[#1D2433]">{item.title}</div>
                <div className="text-[10px] text-[#98A2B3]">
                  {item.bagsText}
                </div>
              </div>
              <div className="col-span-2 text-center font-bold text-[#1D2433]">
                ۵,۰۰۰
              </div>
              <div className="col-span-2 text-center font-bold text-[#1D2433]">
                {item.lastOffer}
              </div>
              <div className="col-span-2 text-left font-bold text-[#1D2433]">
                {item.goodsTotal}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-[#98A2B3] text-right">
            قیمت پایه هر کیلوگرم: {item.basePrice} تومان · تخفیف توافق‌شده:{" "}
            {item.discountPercent} · کسر کل: {item.savingsAmount} تومان
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2 border-t border-[#F1F3F7] items-start">
            <div className="sm:col-span-7 space-y-1.5 text-[11px] text-[#475467]">
              <div className="font-bold text-[#1D2433] text-[12px]">
                شرایط تحویل مورد توافق
              </div>
              <div>مبدأ: مازندران، بابل · مقصد: تهران</div>
              <div>ارسال حداکثر ۲ روز کاری پس از پرداخت امانی</div>
              <div>
                حمل با هماهنگی فروشنده؛ هزینه با خریدار و در مبلغ نهایی منظور
                شده است.
              </div>
            </div>

            <div className="sm:col-span-5 space-y-2 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[#687385]">جمع کالا پس از تخفیف</span>
                <span className="font-bold text-[#1D2433]">
                  {item.goodsTotal}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#687385]">هزینه حمل</span>
                <span className="font-bold text-[#1D2433]">
                  {item.shippingCost}
                </span>
              </div>
              <div className="p-2.5 rounded-[8px] bg-[#FFF5F6] border border-[#F5D0D6] flex justify-between items-center">
                <span className="font-bold text-[#1D2433]">
                  مبلغ نهایی · تومان
                </span>
                <span className="text-[13px] font-bold text-[#1D2433]">
                  {item.finalAmount}
                </span>
              </div>
              <div className="text-[10px] text-[#98A2B3] text-left">
                مبلغ اضافی در این نمونه منظور نشده است.
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#F1F3F7] space-y-2">
            <div className="text-[12px] font-bold text-[#1D2433]">
              شرایط پرداخت و اعتبار پیش‌فاکتور
            </div>
            <div className="text-[11px] font-medium text-[#1D2433]">
              پرداخت کل مبلغ به‌صورت امانی تا ۱۴ مهر ۱۴۰۵ ساعت ۱۰:۳۰ · پس از
              پایان مهلت، تأیید مجدد تأمین‌کننده لازم است.
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF4ED] text-[#B45309] text-[10px] font-bold">
                <Clock className="w-3 h-3" />
                پرداخت‌نشده
              </span>
              <span className="text-[10px] text-[#98A2B3]">
                این پیش‌فاکتور رسید پرداخت نیست؛ ارسال هنوز آغاز نشده است.
              </span>
            </div>

            <div className="text-[10px] text-[#98A2B3] pt-1">
              صدور و تأیید پیش‌فاکتور با تأمین‌کننده است؛ دستیار هوش مصنوعی صرفاً
              سوابق مذاکره را ثبت می‌کند.
            </div>
          </div>
        </div>

        {/* فوتر مودال */}
        <div className="px-6 py-3.5 bg-[#FAFBFD] border-t border-[#DFE3EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11px] text-[#98A2B3]">
            پیش‌فاکتور نمونه · ۱ صفحه
          </span>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] px-5 rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold transition-colors cursor-pointer"
            >
              بازگشت به معامله
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-[38px] px-5 rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
            >
              دریافت پرونده پی‌دی‌اف
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}