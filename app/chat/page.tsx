"use client";

import { useState } from "react";
import Header from "../../components/Header";
import Link from "next/link";
import {
  CheckCircle2,
  Paperclip,
  Search,
  Check,
  MessageSquare,
  Clock,
  Truck,
  ArrowLeft,
} from "lucide-react";

export default function ChatPage() {
  const [inputText, setInputText] = useState("");
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [extraMessages, setExtraMessages] = useState<
    { text: string; time: string }[]
  >([]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setExtraMessages([
      ...extraMessages,
      {
        text: inputText,
        time: new Date().toLocaleTimeString("fa-IR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setInputText("");
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] flex flex-col" dir="rtl">
      <Header />

      {/* ================= ۱. نوار سفید زیر هدر (اطلاعات فروشنده و بازگشت به کالا) ================= */}
      <div className="w-full bg-white border-b border-[#DFE3EB]">
        <div className="max-w-[1280px] mx-auto px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* سمت راست: آواتار قرمز و مشخصات شالیکوبی */}
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-[#D92D43] text-white flex items-center justify-center font-bold text-[16px] shrink-0">
              خ
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[15px] font-bold text-[#1D2433]">
                  شالیکوبی خوشه طلایی
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFF4FF] text-[#2E6BE6] text-[11px] font-semibold">
                  <Truck className="w-3.5 h-3.5" />
                  آنلاین
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#687385]">
                <span>مازندران · بابل · مدیر فروش: حسین رضایی</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[11px] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  هویت تأییدشده
                </span>
              </div>
            </div>
          </div>

          {/* سمت چپ: دکمه بازگشت به کالا */}
          <Link
            href="/product"
            className="h-[36px] px-4 rounded-[8px] bg-[#FAFBFD] border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold flex items-center justify-center transition-colors self-start sm:self-auto"
          >
            بازگشت به کالا
          </Link>
        </div>
      </div>

      {/* ================= ۲. گرید اصلی چت و خلاصه معامله ================= */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* -------- ستون راست: پنجره گفتگو (۹ ستون از ۱۲ مطابق نسبت تصویر فیگما) -------- */}
          <div className="lg:col-span-9 bg-white rounded-[12px] border border-[#DFE3EB] flex flex-col overflow-hidden">
            {/* هدر چت */}
            <div className="px-5 py-3.5 border-b border-[#DFE3EB] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#D92D43] flex items-center justify-center text-white shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="space-y-0.5 text-right">
                  <h3 className="text-[14px] font-bold text-[#1D2433]">
                    گفتگو با عمده‌فروش
                  </h3>
                  <p className="text-[11px] text-[#687385]">
                    سفارش ۵ تن · شالیکوبی خوشه طلایی · گفتگوی مستقیم با فروشنده
                  </p>
                </div>
              </div>

              {/* تب‌های بالای چت (خلاصه گفتگو سفید، تاریخچه گفتگو قرمز) */}
              <div className="flex items-center gap-2">
                <button className="h-[32px] px-3.5 rounded-full bg-white border border-[#DFE3EB] text-[#1D2433] text-[11px] font-semibold cursor-pointer hover:border-[#98A2B3]">
                  خلاصه گفتگو
                </button>
                <button className="h-[32px] px-3.5 rounded-[8px] bg-[#FFF0F2] text-[#D92D43] text-[11px] font-bold cursor-pointer">
                  تاریخچه گفتگو
                </button>
              </div>
            </div>

            {/* بدنه پیام‌ها */}
            <div className="p-5 space-y-4 bg-[#FAFBFD]">
              {/* پیام ۱: پیام شما (باکس صورتی در سمت چپ) */}
              <div className="flex justify-end">
                <div className="w-full max-w-[540px] rounded-[12px] bg-[#FFF5F6] border border-[#F5D0D6] px-4 py-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#1D2433]">شما</span>
                    <span className="text-[#687385]">۱۰:۳۲</span>
                  </div>
                  <p className="text-[13px] font-semibold text-[#1D2433] text-right">
                    برای ۵ تن برنج، قیمت هر کیلو ۱۲۶,۰۰۰ تومان و تحویل تهران در ۲ روز امکان دارد؟
                  </p>
                </div>
              </div>

              {/* پیام‌های جدیدی که کاربر تایپ و ارسال می‌کند */}
              {extraMessages.map((m, idx) => (
                <div key={idx} className="flex justify-end">
                  <div className="w-full max-w-[540px] rounded-[12px] bg-[#FFF5F6] border border-[#F5D0D6] px-4 py-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#1D2433]">شما</span>
                      <span className="text-[#687385]">{m.time}</span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#1D2433] text-right">
                      {m.text}
                    </p>
                  </div>
                </div>
              ))}

              {/* پیام ۲: پاسخ فروشنده + عکس انبار + پیام صوتی + کارت پیشنهاد (به همراه آواتار سرمه‌ای «خ» در سمت راست پایین) */}
              <div className="flex items-end gap-2.5">
                {/* آواتار دایره‌ای سرمه‌ای «خ» در بیرون گوشه پایین راست */}
                <div className="w-8 h-8 rounded-full bg-[#1D2433] text-white text-[12px] font-bold flex items-center justify-center shrink-0 mb-1">
                  خ
                </div>

                {/* کانتینر پیام فروشنده و کارت پیشنهاد */}
                <div className="flex-1 space-y-3">
                  {/* باکس پیام متنی، عکس و ویس */}
                  <div className="bg-white rounded-[12px] border border-[#DFE3EB] p-4 space-y-3">
                    {/* ردیف نام فروشنده و ساعت */}
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#1D2433] text-[12px]">
                          حسین رضایی · شالیکوبی خوشه طلایی
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          تأییدشده
                        </span>
                      </div>
                      <span className="text-[#687385]">۱۰:۳۳</span>
                    </div>

                    {/* متن پیام فروشنده */}
                    <p className="text-[13px] text-[#1D2433] text-right">
                      سلام! موجودی ۲۰ تن آماده داریم. قیمت ۱۲۶,۰۰۰ تومان برای شما ممکنه. عکس انبار رو برای اطمینان فرستادم.
                    </p>

                    {/* عکس انبار (سمت راست) */}
                    <div className="flex justify-start">
                      <div className="w-[260px] h-[165px] rounded-[10px] overflow-hidden border border-[#DFE3EB]">
                        <img
                          src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"
                          alt="عکس انبار برنج"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {/* کپسول پیام صوتی (زیر عکس در سمت راست) */}
                    <div className="flex justify-start">
                      <div className="inline-flex items-center gap-2.5 bg-[#F7F8FA] border border-[#DFE3EB] rounded-full px-3.5 py-1.5">
                        <span className="text-[11px] font-bold text-[#1D2433]">
                          پیام صوتی
                        </span>
                        <button
                          type="button"
                          className="w-6 h-6 rounded-full bg-[#D92D43] text-white flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        {/* خطوط موج صوتی (نصف قرمز، نصف خاکستری مطابق عکس) */}
                        <div className="flex items-center gap-[3px] px-1">
                          {[8, 14, 10, 18, 12, 8, 14, 6, 10, 14, 8].map(
                            (h, i) => (
                              <span
                                key={i}
                                style={{ height: `${h}px` }}
                                className={`w-[2px] rounded-full ${
                                  i < 5 ? "bg-[#D92D43]" : "bg-[#CBD5E1]"
                                }`}
                              ></span>
                            )
                          )}
                        </div>
                        <span className="text-[11px] text-[#687385]">۰:۴۲</span>
                      </div>
                    </div>
                  </div>

                  {/* باکس پیشنهاد مستقیم فروشنده (عریض در پایین پیام) */}
                  <div className="bg-[#FAFBFD] rounded-[12px] border border-[#DFE3EB] p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      {/* سمت راست: عنوان و وزن قرمز */}
                      <div className="space-y-1 text-right">
                        <div className="text-[13px] font-bold text-[#1D2433]">
                          پیشنهاد مستقیم فروشنده
                        </div>
                        <div className="text-[11px] text-[#687385]">
                          ۱۲۶,۰۰۰ تومان/کیلو
                        </div>
                        <div className="text-[13px] font-bold text-[#D92D43]">
                          ۵,۰۰۰ کیلوگرم
                        </div>
                      </div>

                      {/* سمت چپ: بج زرد و جمع کل */}
                      <div className="space-y-1 text-left flex flex-col items-end">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF4ED] text-[#B45309] text-[11px] font-bold">
                          <Clock className="w-3.5 h-3.5" />
                          پیشنهاد عمده‌فروش
                        </span>
                        <div className="text-[11px] text-[#687385] pt-0.5">
                          + حمل ۳,۰۰۰,۰۰۰ تومان
                        </div>
                        <div className="text-[12px] font-bold text-[#1D2433]">
                          جمع کل: ۶۳۳,۰۰۰,۰۰۰ تومان
                        </div>
                      </div>
                    </div>

                    {/* دکمه‌های پذیرش پیشنهاد (راست - قرمز) و پیشنهاد متقابل (چپ - سفید) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setProposalAccepted(!proposalAccepted)}
                        className={`h-[38px] rounded-[8px] text-white text-[12px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                          proposalAccepted
                            ? "bg-[#169B62]"
                            : "bg-[#D92D43] hover:bg-[#BC2338]"
                        }`}
                      >
                        {proposalAccepted ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>پیشنهاد پذیرفته شد</span>
                          </>
                        ) : (
                          <span>پذیرش پیشنهاد</span>
                        )}
                      </button>

                      <button
                        type="button"
                        className="h-[38px] rounded-[8px] bg-white border border-[#DFE3EB] hover:border-[#D92D43] text-[#D92D43] text-[12px] font-bold transition-colors cursor-pointer"
                      >
                        پیشنهاد متقابل
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* دکمه‌های ابزار پایین چت + باکس ارسال پیام */}
            <div className="p-4 border-t border-[#DFE3EB] bg-white space-y-3">
              {/* چیپ‌های پیشنهاد سریع در سمت چپ (justify-end در RTL) */}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInputText("لطفاً هزینه دقیق حمل تا تهران را برآورد کنید.")}
                  className="h-[30px] px-3.5 rounded-full bg-white border border-[#DFE3EB] text-[#1D2433] text-[11px] font-medium hover:border-[#D92D43] transition-colors cursor-pointer"
                >
                  برآورد هزینه حمل
                </button>
                <button
                  type="button"
                  onClick={() => setInputText("امکان ارسال ویدیوی انبار و بارگیری وجود دارد؟")}
                  className="h-[30px] px-3.5 rounded-full bg-white border border-[#DFE3EB] text-[#1D2433] text-[11px] font-medium hover:border-[#D92D43] transition-colors cursor-pointer"
                >
                  ویدیوی انبار
                </button>
                <button
                  type="button"
                  onClick={() => setInputText("در صورت خرید نقدی، امکان اعمال ۵٪ تخفیف دارید؟")}
                  className="h-[30px] px-3.5 rounded-full bg-white border border-[#DFE3EB] text-[#1D2433] text-[11px] font-medium hover:border-[#D92D43] transition-colors cursor-pointer"
                >
                  درخواست ۵٪ تخفیف
                </button>
              </div>

              {/* کادر یکپارچه ورودی پیام (متن در راست، آیکون‌ها و دکمه ارسال در چپ) */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center justify-between gap-2 h-[46px] px-2 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] focus-within:border-[#D92D43] focus-within:bg-white transition-colors"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="پیام، شرایط پیشنهادی یا سفارش خرید..."
                  className="flex-1 bg-transparent px-3 text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none text-right"
                />

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#687385] hover:text-[#1D2433] cursor-pointer"
                    title="پیوست فایل"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#687385] hover:text-[#1D2433] cursor-pointer"
                    title="جستجو در گفتگو"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    className="h-[32px] px-4 rounded-[6px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[12px] font-bold flex items-center justify-center transition-colors cursor-pointer"
                  >
                    ارسال
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* -------- ستون چپ: خلاصه معامله (۳ ستون از ۱۲) -------- */}
          <div className="lg:col-span-3 bg-white rounded-[12px] border border-[#DFE3EB] overflow-hidden">
            {/* هدر سرمه‌ای تمام‌عرض بالای کارت */}
            <div className="bg-[#1D2433] px-4 py-3.5 flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-white">خلاصه معامله</h3>
              <span className="text-[11px] font-bold text-[#D92D43] bg-[#FFF0F2] px-2.5 py-1 rounded-[6px]">
                پیشنهاد عمده‌فروش
              </span>
            </div>

            <div className="p-4 space-y-3.5">
              {/* مشخصات محصول (متن در راست، عکس در چپ مطابق فیگما) */}
              <div className="flex items-center justify-between gap-2.5 pb-1">
                <div className="space-y-1 text-right">
                  <h4 className="text-[13px] font-bold text-[#1D2433]">
                    برنج طارم هاشمی درجه یک
                  </h4>
                  <p className="text-[11px] text-[#687385]">
                    کیسه ۱۰ کیلوگرمی · مازندران
                  </p>
                  <p className="text-[10px] text-[#98A2B3] font-mono">
                    SKU: TH-GRADE1-MAZ-001
                  </p>
                </div>
                <div className="w-14 h-12 rounded-[8px] bg-gray-100 overflow-hidden shrink-0 border border-[#DFE3EB]">
                  <img
                    src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80"
                    alt="برنج طارم"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* میانگین بازار (نمونه) */}
              <div className="p-3 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-between">
                <div className="text-right space-y-0.5">
                  <div className="text-[11px] text-[#687385]">
                    میانگین بازار (نمونه)
                  </div>
                  <div className="text-[10px] text-[#98A2B3]">
                    به‌روزرسانی ۱۴۰۵/۰۷/۱۳
                  </div>
                </div>
                <div className="text-left">
                  <span className="text-[14px] font-bold text-[#1D2433]">
                    ۱۳۱,۰۰۰
                  </span>{" "}
                  <span className="text-[10px] text-[#687385]">تومان/کیلو</span>
                </div>
              </div>

              {/* قیمت عمده پلکانی */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#1D2433]">
                    قیمت عمده پلکانی
                  </span>
                  <span className="text-[#687385] text-[10px]">
                    تومان / کیلوگرم
                  </span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-center px-3 py-2 rounded-[6px] bg-white border border-[#DFE3EB]">
                    <span className="text-[#687385]">۵۰۰ تا ۹۹۹ کیلوگرم</span>
                    <span className="font-bold text-[#1D2433]">۱۳۲,۰۰۰</span>
                  </div>
                  <div className="flex justify-between items-center px-3 py-2 rounded-[6px] bg-white border border-[#DFE3EB]">
                    <span className="text-[#687385]">
                      ۱,۰۰۰ تا ۴,۹۹۹ کیلوگرم
                    </span>
                    <span className="font-bold text-[#1D2433]">۱۳۰,۰۰۰</span>
                  </div>
                  <div className="flex justify-between items-center px-3 py-2 rounded-[6px] bg-[#FFF5F6] border border-[#D92D43]">
                    <span className="font-bold text-[#1D2433]">
                      ۵ تن و بیشتر
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#169B62] text-[10px] font-bold flex items-center gap-0.5">
                        <Check className="w-3 h-3" />
                        منتخب
                      </span>
                      <span className="font-bold text-[#D92D43]">۱۲۸,۰۰۰</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* پیشنهاد عمده‌فروش (باکس خاکستری روشن با قیمت قرمز بزرگ و متن صرفه‌جویی سبز) */}
              <div className="p-3 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center justify-between">
                <div className="text-right space-y-0.5">
                  <div className="text-[11px] font-bold text-[#1D2433]">
                    پیشنهاد عمده‌فروش
                  </div>
                  <div className="text-[10px] font-bold text-[#169B62]">
                    صرفه‌جویی ۱۰,۰۰۰,۰۰۰ تومان
                  </div>
                </div>
                <div className="text-left">
                  <span className="text-[16px] font-bold text-[#D92D43]">
                    ۱۲۶,۰۰۰
                  </span>{" "}
                  <span className="text-[10px] text-[#687385]">تومان/کیلو</span>
                </div>
              </div>

              {/* حداقل سفارش */}
              <div className="p-3 rounded-[8px] bg-white border border-[#DFE3EB] flex items-center justify-between text-[11px]">
                <div className="text-right space-y-0.5">
                  <div className="text-[#687385]">حداقل سفارش</div>
                  <div className="text-[10px] text-[#687385]">
                    + حمل ۳,۰۰۰,۰۰۰ تومان
                  </div>
                </div>
                <div className="text-left space-y-0.5">
                  <div className="font-bold text-[#1D2433] text-[13px]">
                    ۵,۰۰۰ کیلو
                  </div>
                  <div className="text-[10px] text-[#687385]">
                    ۵۰۰ کیسه · ۵ تن
                  </div>
                </div>
              </div>

              {/* برآورد کل پیشنهادی (باکس سرمه‌ای افقی دوطرفه مطابق فیگما) */}
              <div className="p-3.5 rounded-[8px] bg-[#1D2433] text-white flex items-center justify-between">
                <div className="text-right space-y-0.5">
                  <div className="text-[11px] font-semibold text-gray-200">
                    برآورد کل پیشنهادی
                  </div>
                  <div className="text-[10px] text-gray-400">
                    منتظر تأیید عمده‌فروش
                  </div>
                </div>
                <div className="text-left text-[13px] font-bold text-white">
                  ۶۳۳,۰۰۰,۰۰۰ تومان
                </div>
              </div>

              {/* مشخصات تأمین‌کننده (دایره قرمز «خ» در سمت راست) */}
              <div className="p-3 rounded-[8px] bg-[#F7F8FA] border border-[#DFE3EB] flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#D92D43] text-white flex items-center justify-center font-bold text-[13px] shrink-0">
                  خ
                </div>
                <div className="space-y-1 flex-1 text-right">
                  <h4 className="text-[12px] font-bold text-[#1D2433]">
                    شالیکوبی خوشه طلایی
                  </h4>
                  <p className="text-[10px] text-[#687385]">
                    مازندران · موجودی ۲۰ تن · ارسال ۲ روزه
                  </p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF3] text-[#169B62] text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    هویت تأییدشده
                  </span>
                </div>
              </div>

              {/* دکمه نهایی صدور پیش‌فاکتور رسمی */}
              <Link
                href="/buyer/negotiations"
                className="w-full h-[42px] rounded-[8px] bg-[#D92D43] hover:bg-[#BC2338] text-white text-[13px] font-bold flex items-center justify-center transition-colors shadow-xs"
              >
                صدور پیش‌فاکتور رسمی
              </Link>
            </div>
          </div>
        </div>

        {/* ================= ۳. نوار باریک فوتر پایین این صفحه ================= */}
        <div className="mt-6 pt-3 border-t border-[#DFE3EB] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#687385] gap-2">
          <span>
            قیمت، موجودی و شرایط معامله مستقیماً با عمده‌فروش توافق می‌شود.
          </span>
          <span>مشاوره خرید: ۰۲۱-۹۱۰۸۲۰۰۰</span>
        </div>
      </main>
    </div>
  );
}