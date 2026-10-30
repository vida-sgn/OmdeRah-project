// app/(main)/chat/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, CheckCircle2, MessageSquare } from "lucide-react";
import MessageBubble from "@/components/chat/MessageBubble";
import ProposalCard from "@/components/chat/ProposalCard";
import SummaryRow from "@/components/chat/SummaryRow";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { site } from "@/lib/site";

const QUICK_REPLIES = [
  { label: "برآورد هزینه حمل", text: "لطفاً هزینه دقیق حمل تا تهران را برآورد کنید." },
  { label: "ویدیوی انبار", text: "امکان ارسال ویدیوی انبار و بارگیری وجود دارد؟" },
  { label: "درخواست ۵٪ تخفیف", text: "در صورت خرید نقدی، امکان اعمال ۵٪ تخفیف دارید؟" },
];

const PRICE_TIERS = [
  { range: "۵۰۰ تا ۹۹۹ کیلوگرم", price: "۱۳۲,۰۰۰", selected: false },
  { range: "۱,۰۰۰ تا ۴,۹۹۹ کیلوگرم", price: "۱۳۰,۰۰۰", selected: false },
  { range: "۵ تن و بیشتر", price: "۱۲۸,۰۰۰", selected: true },
];

export default function ChatPage() {
  const [inputText, setInputText] = useState("");
  const [proposalAccepted, setProposalAccepted] = useState(false);
  const [extraMessages, setExtraMessages] = useState<{ text: string; time: string }[]>([]);

  const handleSendMessage = (event: React.FormEvent) => {
    event.preventDefault();
    if (!inputText.trim()) return;

    setExtraMessages((current) => [
      ...current,
      {
        text: inputText.trim(),
        time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setInputText("");
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA]" dir="rtl">
      {/* نوار سفید زیر هدر */}
      <div className="w-full border-b border-[#DFE3EB] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-6 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-[16px] font-bold text-white">
              خ
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[15px] font-bold text-[#1D2433]">شالیکوبی خوشه طلایی</h1>
                <Badge variant="info">آنلاین</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#687385]">
                <span>مازندران · بابل · مدیر فروش: حسین رضایی</span>
                <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                  هویت تأییدشده
                </Badge>
              </div>
            </div>
          </div>

          <Button
            variant="outline-brand"
            size="sm"
            href="/product"
            className="self-start bg-[#FAFBFD] sm:self-auto"
          >
            بازگشت به کالا
          </Button>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-5">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* ستون گفتگو */}
          <Card padding="none" className="flex flex-col overflow-hidden lg:col-span-9">
            <div className="flex items-center justify-between gap-3 border-b border-[#DFE3EB] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-white">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <div className="space-y-0.5 text-right">
                  <h2 className="text-[14px] font-bold text-[#1D2433]">گفتگو با عمده‌فروش</h2>
                  <p className="text-[11px] text-[#687385]">
                    سفارش ۵ تن · شالیکوبی خوشه طلایی · گفتگوی مستقیم با فروشنده
                  </p>
                </div>
              </div>
            </div>

            <div className="thin-scrollbar max-h-[540px] space-y-4 overflow-y-auto bg-[#FAFBFD] p-5">
              <MessageBubble from="me" author="شما" time="۱۰:۳۲">
                <p>برای ۵ تن برنج، قیمت هر کیلو ۱۲۶,۰۰۰ تومان و تحویل تهران در ۲ روز امکان دارد؟</p>
              </MessageBubble>

              {extraMessages.map((message, index) => (
                <MessageBubble key={`${message.time}-${index}`} from="me" author="شما" time={message.time}>
                  <p>{message.text}</p>
                </MessageBubble>
              ))}

              <MessageBubble
                from="seller"
                author="حسین رضایی · شالیکوبی خوشه طلایی"
                time="۱۰:۳۳"
                avatar={
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D2433] text-[12px] font-bold text-white">
                    خ
                  </span>
                }
                badge={
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="h-3 w-3" />}>
                    تأییدشده
                  </Badge>
                }
              >
                <p>
                  سلام! موجودی ۲۰ تن آماده داریم. قیمت ۱۲۶,۰۰۰ تومان برای شما ممکنه. عکس انبار رو
                  برای اطمینان فرستادم.
                </p>

                <div className="flex justify-start">
                  <div className="relative h-[165px] w-[260px] overflow-hidden rounded-[10px] border border-[#DFE3EB]">
                    <Image
                      src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80"
                      alt="عکس انبار برنج"
                      fill
                      sizes="260px"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2.5 rounded-full border border-[#DFE3EB] bg-[#F7F8FA] px-3.5 py-1.5">
                    <span className="text-[11px] font-bold text-[#1D2433]">پیام صوتی</span>
                    <button
                      type="button"
                      aria-label="پخش پیام صوتی"
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D92D43] text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex items-center gap-[3px] px-1" aria-hidden="true">
                      {[8, 14, 10, 18, 12, 8, 14, 6, 10, 14, 8].map((height, index) => (
                        <span
                          key={index}
                          style={{ height: `${height}px` }}
                          className={`w-[2px] rounded-full ${
                            index < 5 ? "bg-[#D92D43]" : "bg-[#CBD5E1]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#687385]">۰:۴۲</span>
                  </div>
                </div>

                <ProposalCard
                  unitPrice="۱۲۶,۰۰۰"
                  volume="۵,۰۰۰ کیلوگرم"
                  shipping="۳,۰۰۰,۰۰۰"
                  total="۶۳۳,۰۰۰,۰۰۰"
                  accepted={proposalAccepted}
                  onToggleAccepted={() => setProposalAccepted((value) => !value)}
                />
              </MessageBubble>
            </div>

            <div className="space-y-3 border-t border-[#DFE3EB] bg-white p-4">
              <div className="flex flex-wrap items-center justify-end gap-2">
                {QUICK_REPLIES.map((reply) => (
                  <Button
                    key={reply.label}
                    type="button"
                    variant="secondary"
                    size="xs"
                    className="rounded-full font-medium"
                    onClick={() => setInputText(reply.text)}
                  >
                    {reply.label}
                  </Button>
                ))}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex h-[46px] items-center justify-between gap-2 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] px-2 transition-colors focus-within:border-[#D92D43] focus-within:bg-white"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(event) => setInputText(event.target.value)}
                  placeholder="پیام، شرایط پیشنهادی یا سفارش خرید..."
                  aria-label="متن پیام"
                  className="flex-1 bg-transparent px-3 text-right text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none"
                />

                <Button type="submit" variant="primary" size="xs" className="px-4">
                  ارسال
                </Button>
              </form>
            </div>
          </Card>

          {/* خلاصه معامله */}
          <Card padding="none" className="overflow-hidden lg:col-span-3">
            <div className="flex items-center justify-between gap-2 bg-[#1D2433] px-4 py-3.5">
              <h2 className="text-[13px] font-bold text-white">خلاصه معامله</h2>
              <Badge variant="danger" rounded="md">
                پیشنهاد عمده‌فروش
              </Badge>
            </div>

            <div className="space-y-3.5 p-4">
              <div className="flex items-center justify-between gap-2.5 pb-1">
                <div className="space-y-1 text-right">
                  <h3 className="text-[13px] font-bold text-[#1D2433]">برنج طارم هاشمی درجه یک</h3>
                  <p className="text-[11px] text-[#687385]">کیسه ۱۰ کیلوگرمی · مازندران</p>
                  <p className="font-mono text-[10px] text-[#98A2B3]">SKU: TH-GRADE1-MAZ-001</p>
                </div>
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-[8px] border border-[#DFE3EB] bg-[#F2F4F7]">
                  <Image
                    src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80"
                    alt="برنج طارم"
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
              </div>

              <SummaryRow
                label="میانگین بازار (نمونه)"
                labelHint="به‌روزرسانی ۱۴۰۵/۰۷/۱۳"
                value="۱۳۱,۰۰۰"
                valueHint="تومان/کیلو"
              />

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[#1D2433]">قیمت عمده پلکانی</span>
                  <span className="text-[10px] text-[#687385]">تومان / کیلوگرم</span>
                </div>

                <ul className="space-y-1.5 text-[11px]">
                  {PRICE_TIERS.map((tier) => (
                    <li
                      key={tier.range}
                      className={`flex items-center justify-between gap-2 rounded-[6px] border px-3 py-2 ${
                        tier.selected
                          ? "border-[#D92D43] bg-[#FFF5F6]"
                          : "border-[#DFE3EB] bg-white"
                      }`}
                    >
                      <span className={tier.selected ? "font-bold text-[#1D2433]" : "text-[#687385]"}>
                        {tier.range}
                      </span>
                      <span className="flex items-center gap-1.5">
                        {tier.selected && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold text-[#169B62]">
                            <Check className="h-3 w-3" />
                            منتخب
                          </span>
                        )}
                        <span
                          className={`font-bold ${
                            tier.selected ? "text-[#D92D43]" : "text-[#1D2433]"
                          }`}
                        >
                          {tier.price}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <SummaryRow
                tone="surface"
                label="پیشنهاد عمده‌فروش"
                labelHint={<span className="font-bold text-[#169B62]">صرفه‌جویی ۱۰,۰۰۰,۰۰۰ تومان</span>}
                value={<span className="text-[16px] text-[#D92D43]">۱۲۶,۰۰۰</span>}
                valueHint="تومان/کیلو"
              />

              <SummaryRow
                tone="surface"
                label="حداقل سفارش"
                labelHint="+ حمل ۳,۰۰۰,۰۰۰ تومان"
                value="۵,۰۰۰ کیلو"
                valueHint="۵۰۰ کیسه · ۵ تن"
              />

              <SummaryRow
                tone="dark"
                label="برآورد کل پیشنهادی"
                labelHint="منتظر تأیید عمده‌فروش"
                value="۶۳۳,۰۰۰,۰۰۰ تومان"
              />

              <div className="flex items-center gap-2.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-[13px] font-bold text-white">
                  خ
                </div>
                <div className="flex-1 space-y-1 text-right">
                  <h4 className="text-[12px] font-bold text-[#1D2433]">شالیکوبی خوشه طلایی</h4>
                  <p className="text-[10px] text-[#687385]">
                    مازندران · موجودی ۲۰ تن · ارسال ۲ روزه
                  </p>
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="h-3 w-3" />}>
                    هویت تأییدشده
                  </Badge>
                </div>
              </div>

              <Button variant="primary" size="lg" fullWidth href="/buyer/negotiations">
                صدور پیش‌فاکتور رسمی
              </Button>
            </div>
          </Card>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#DFE3EB] pt-3 text-[11px] text-[#687385] sm:flex-row">
          <span>قیمت، موجودی و شرایط معامله مستقیماً با عمده‌فروش توافق می‌شود.</span>
          <span>مشاوره خرید: {site.phone}</span>
        </div>
      </main>
    </div>
  );
}
