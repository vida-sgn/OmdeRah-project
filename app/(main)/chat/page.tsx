// app/(main)/chat/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Check, CheckCircle2, MessageSquare } from "lucide-react";
import MessageBubble from "@/components/chat/MessageBubble";
import ProposalCard from "@/components/chat/ProposalCard";
import SummaryRow from "@/components/chat/SummaryRow";
import InvoicePreviewModal, { type NegotiationItem } from "@/components/InvoicePreviewModal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Toast from "@/components/ui/Toast";
import { site } from "@/lib/site";
import {
  authFetch,
  buyerErrorMessage,
  type ApiBuyerOrderInput,
  type ApiNegotiation,
  type ApiNegotiationDetail,
  type ApiNegotiationInvoice,
  type ApiNegotiationMessage,
  type ApiNegotiationProposal,
  type ApiOrder,
  type ListEnvelope,
} from "@/lib/api";
import { ORDER_STATUS_LABELS, ORDER_STATUS_VARIANTS } from "@/lib/orders";
import { faClock, faNumber, onlyDigits, toPersianDigits } from "@/lib/format";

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

type ChatStatus = "loading" | "ready" | "empty" | "error";

/** پیش‌فاکتور API → قالب NegotiationItem که مودال پیش‌نمایش پیش‌فاکتور می‌خواند */
const toInvoiceItem = (invoice: ApiNegotiationInvoice, image: string): NegotiationItem => ({
  id: invoice.negotiation_id,
  code: invoice.code,
  invoiceCode: invoice.invoice_code,
  categoryGroup: "active",
  title: invoice.title,
  supplier: invoice.supplier,
  repName: invoice.rep_name,
  location: invoice.location,
  lastOffer: faNumber(invoice.last_offer),
  basePrice: faNumber(invoice.base_price),
  unitWeight: invoice.unit_weight,
  bagsText: invoice.bags_text,
  statusType: invoice.status,
  statusLabel: invoice.status_label,
  timeText: "",
  discountPercent: invoice.discount_percent,
  savingsAmount: faNumber(invoice.savings_amount),
  goodsTotal: faNumber(invoice.goods_total),
  shippingCost: faNumber(invoice.shipping_cost),
  finalAmount: faNumber(invoice.final_amount),
  image,
});

/** شناسه مذاکره از ?id=؛ بدون آن اولین پرونده فعال خریدار باز می‌شود */
async function resolveNegotiationId(): Promise<number | null> {
  const fromUrl = Number(new URLSearchParams(window.location.search).get("id"));
  if (Number.isInteger(fromUrl) && fromUrl > 0) return fromUrl;

  const list = await authFetch<ListEnvelope<ApiNegotiation>>(
    "/api/buyer/negotiations?tab=active&per_page=1"
  );
  return list.items[0]?.id ?? null;
}

export default function ChatPage() {
  const [thread, setThread] = useState<ApiNegotiationDetail | null>(null);
  const [status, setStatus] = useState<ChatStatus>("loading");
  const [loadError, setLoadError] = useState("");

  const [inputText, setInputText] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [proposalPrice, setProposalPrice] = useState("");
  const [isSendingProposal, setIsSendingProposal] = useState(false);
  const [acceptingProposalId, setAcceptingProposalId] = useState<number | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [actionError, setActionError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const [invoice, setInvoice] = useState<ApiNegotiationInvoice | null>(null);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [isOpeningInvoice, setIsOpeningInvoice] = useState(false);

  const proposalInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 3000);
  };

  // گفتگو، پیشنهادها و پیش‌فاکتور پرونده از API خوانده می‌شوند
  useEffect(() => {
    let cancelled = false;

    const loadThread = async () => {
      try {
        const id = await resolveNegotiationId();
        if (cancelled) return;
        if (!id) {
          setStatus("empty");
          return;
        }

        const detail = await authFetch<ApiNegotiationDetail>(`/api/buyer/negotiations/${id}`);
        if (cancelled) return;
        setThread(detail);
        setInvoice(detail.invoice);
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setLoadError(buyerErrorMessage(error, "دریافت گفتگو ممکن نشد."));
        setStatus("error");
      }
    };

    void loadThread();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    const body = inputText.trim();
    if (!thread || !body || isSendingMessage) return;

    setIsSendingMessage(true);
    setActionError("");

    try {
      const message = await authFetch<ApiNegotiationMessage>(
        `/api/buyer/negotiations/${thread.id}/messages`,
        { method: "POST", body: { body } }
      );
      setThread((current) =>
        current ? { ...current, messages: [...current.messages, message] } : current
      );
      setInputText("");
    } catch (error) {
      setActionError(buyerErrorMessage(error, "ارسال پیام ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleSendProposal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!thread || isSendingProposal) return;

    const price = Number(onlyDigits(proposalPrice));
    if (!price) {
      setActionError("قیمت پیشنهادی را به تومان و با عدد وارد کنید.");
      return;
    }

    setIsSendingProposal(true);
    setActionError("");

    try {
      const proposal = await authFetch<ApiNegotiationProposal>(
        `/api/buyer/negotiations/${thread.id}/proposals`,
        { method: "POST", body: { price, quantity_label: thread.unit_weight_label } }
      );
      setThread((current) =>
        current
          ? {
              ...current,
              proposals: [...current.proposals, proposal],
              last_offer_price: proposal.price,
            }
          : current
      );
      setProposalPrice("");
      showToast("پیشنهاد قیمت شما برای فروشنده ثبت شد.");
    } catch (error) {
      setActionError(buyerErrorMessage(error, "ثبت پیشنهاد قیمت ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSendingProposal(false);
    }
  };

  const handleAcceptProposal = async (proposalId: number) => {
    if (!thread || acceptingProposalId !== null) return;

    setAcceptingProposalId(proposalId);
    setActionError("");

    try {
      const updated = await authFetch<ApiNegotiationDetail>(
        `/api/buyer/negotiations/${thread.id}/proposals/${proposalId}/accept`,
        { method: "POST" }
      );
      setThread(updated);
      setInvoice(updated.invoice);
      showToast("پیشنهاد فروشنده پذیرفته شد و پرونده به توافق رسید.");
    } catch (error) {
      setActionError(buyerErrorMessage(error, "پذیرش پیشنهاد ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setAcceptingProposalId(null);
    }
  };

  // ثبت سفارش از پرونده توافق‌شده؛ شماره سفارش را بک‌اند در ادامه سری seed می‌سازد
  const handleCreateOrder = async () => {
    if (!thread || thread.order || isCreatingOrder) return;

    setIsCreatingOrder(true);
    setActionError("");

    try {
      const body: ApiBuyerOrderInput = { negotiation_id: thread.id };
      const order = await authFetch<ApiOrder>("/api/buyer/orders", { method: "POST", body });
      setThread((current) => (current ? { ...current, order } : current));
      showToast(`سفارش ${toPersianDigits(order.order_number)} ثبت شد؛ آن را در داشبورد خریدار پیگیری کنید.`);
    } catch (error) {
      setActionError(buyerErrorMessage(error, "ثبت سفارش ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // پیش‌نمایش پیش‌فاکتور: پاسخ GET .../invoice مودال را پر می‌کند
  const handleOpenInvoice = async () => {
    if (!thread || isOpeningInvoice) return;

    setIsOpeningInvoice(true);
    setActionError("");

    try {
      const data = await authFetch<ApiNegotiationInvoice>(
        `/api/buyer/negotiations/${thread.id}/invoice`
      );
      setInvoice(data);
      setInvoiceOpen(true);
    } catch (error) {
      setActionError(buyerErrorMessage(error, "دریافت پیش‌فاکتور ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsOpeningInvoice(false);
    }
  };

  const firstSellerMessageId = thread?.messages.find(
    (message) => message.sender_role === "seller"
  )?.id;
  const supplierName = thread?.supplier_name ?? "";
  // رشته‌های تازه‌ساخته (مثل گفتگوی یک کالا) مدیر فروش ندارند، پس فقط مبدأ می‌ماند
  const threadSubtitle = thread
    ? thread.rep_name
      ? `${thread.location} · مدیر فروش: ${thread.rep_name}`
      : thread.location
    : "اطلاعات فروشنده از سرور خوانده می‌شود";
  const sellerAuthor = thread
    ? thread.rep_name
      ? `${thread.rep_name} · ${thread.supplier_name}`
      : thread.supplier_name
    : "";

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FA]" dir="rtl">
      <Toast show={Boolean(toastMessage)} tone="success">
        {toastMessage}
      </Toast>

      {/* نوار سفید زیر هدر */}
      <div className="w-full border-b border-[#DFE3EB] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-6 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-[16px] font-bold text-white">
              {supplierName ? supplierName.charAt(0) : "خ"}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[15px] font-bold text-[#1D2433]">
                  {supplierName || "در حال دریافت گفتگو..."}
                </h1>
                <Badge variant="info">آنلاین</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#687385]">
                <span>
                  {threadSubtitle}
                </span>
                <Badge variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                  هویت تأییدشده
                </Badge>
              </div>
            </div>
          </div>

          <Button
            variant="outline-brand"
            size="sm"
            href={thread?.product_id ? `/product?id=${thread.product_id}` : "/product"}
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
                    {thread
                      ? `${thread.unit_weight_label} · ${thread.supplier_name} · گفتگوی مستقیم با فروشنده`
                      : "در حال دریافت اطلاعات گفتگو..."}
                  </p>
                </div>
              </div>
            </div>

            <div className="thin-scrollbar max-h-[540px] space-y-4 overflow-y-auto bg-[#FAFBFD] p-5">
              {status === "loading" ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                  در حال دریافت گفتگو...
                </p>
              ) : status === "error" ? (
                <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
                  {loadError}
                </p>
              ) : status === "empty" ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                  هنوز مذاکره‌ای برای این حساب ثبت نشده است.
                </p>
              ) : (
                thread && (
                  <>
                    {thread.messages.map((message) =>
                      message.sender_role === "buyer" ? (
                        <MessageBubble
                          key={message.id}
                          from="me"
                          author="شما"
                          time={faClock(message.created_at)}
                        >
                          <p>{message.body}</p>
                        </MessageBubble>
                      ) : (
                        <MessageBubble
                          key={message.id}
                          from="seller"
                          author={sellerAuthor}
                          time={faClock(message.created_at)}
                          avatar={
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D2433] text-[12px] font-bold text-white">
                              {supplierName ? supplierName.charAt(0) : "خ"}
                            </span>
                          }
                          badge={
                            <Badge
                              variant="success"
                              size="sm"
                              icon={<CheckCircle2 className="h-3 w-3" />}
                            >
                              تأییدشده
                            </Badge>
                          }
                        >
                          <p>{message.body}</p>

                          {/* پیوست‌های نمونه گفتگو؛ API فقط متن پیام را نگه می‌دارد */}
                          {message.id === firstSellerMessageId && (
                            <>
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
                                  <span className="text-[11px] font-bold text-[#1D2433]">
                                    پیام صوتی
                                  </span>
                                  <button
                                    type="button"
                                    aria-label="پخش پیام صوتی"
                                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D92D43] text-white"
                                  >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                  </button>
                                  <div
                                    className="flex items-center gap-[3px] px-1"
                                    aria-hidden="true"
                                  >
                                    {[8, 14, 10, 18, 12, 8, 14, 6, 10, 14, 8].map(
                                      (height, index) => (
                                        <span
                                          key={index}
                                          style={{ height: `${height}px` }}
                                          className={`w-[2px] rounded-full ${
                                            index < 5 ? "bg-[#D92D43]" : "bg-[#CBD5E1]"
                                          }`}
                                        />
                                      )
                                    )}
                                  </div>
                                  <span className="text-[11px] text-[#687385]">۰:۴۲</span>
                                </div>
                              </div>
                            </>
                          )}
                        </MessageBubble>
                      )
                    )}

                    {thread.messages.length === 0 && thread.proposals.length === 0 && (
                      <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                        هنوز پیامی رد و بدل نشده است؛ اولین پیام یا پیشنهاد قیمت را بفرستید.
                      </p>
                    )}

                    {thread.proposals.map((proposal) => (
                      <ProposalCard
                        key={proposal.id}
                        unitPrice={faNumber(proposal.price)}
                        volume={proposal.quantity_label}
                        shipping={faNumber(thread.invoice.shipping_cost)}
                        total={faNumber(thread.invoice.final_amount)}
                        accepted={proposal.status === "accepted"}
                        canAccept={proposal.offered_by === "seller" && proposal.status === "pending"}
                        isSubmitting={acceptingProposalId === proposal.id}
                        onToggleAccepted={() => void handleAcceptProposal(proposal.id)}
                        onCounter={() => proposalInputRef.current?.focus()}
                      />
                    ))}
                  </>
                )
              )}
            </div>

            <div className="space-y-3 border-t border-[#DFE3EB] bg-white p-4">
              <form onSubmit={handleSendProposal} className="flex items-center gap-2">
                <Input
                  id="proposal-price"
                  ref={proposalInputRef}
                  value={proposalPrice}
                  onChange={(event) => setProposalPrice(event.target.value)}
                  placeholder="قیمت پیشنهادی هر کیلوگرم (تومان)"
                  aria-label="قیمت پیشنهادی هر کیلوگرم"
                  inputSize="sm"
                  containerClassName="flex-1"
                  className="text-right"
                  disabled={!thread || isSendingProposal}
                />

                <Button
                  type="submit"
                  variant="outline-brand"
                  size="sm"
                  disabled={!thread}
                  isLoading={isSendingProposal}
                  loadingText="در حال ثبت..."
                >
                  ارسال پیشنهاد قیمت
                </Button>
              </form>

              {actionError && (
                <p className="rounded-[8px] border border-[#F5D0D6] bg-[#FFF5F6] px-3 py-2 text-right text-[11px] font-medium text-[#D92D43]">
                  {actionError}
                </p>
              )}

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

                <Button
                  type="submit"
                  variant="primary"
                  size="xs"
                  className="px-4"
                  disabled={!thread}
                  isLoading={isSendingMessage}
                  loadingText="در حال ارسال..."
                >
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
                  <h3 className="text-[13px] font-bold text-[#1D2433]">
                    {thread?.product_title || "در حال دریافت کالا..."}
                  </h3>
                  <p className="text-[11px] text-[#687385]">
                    {thread
                      ? thread.bags_text
                        ? `${thread.bags_text} · ${thread.location}`
                        : thread.location
                      : "—"}
                  </p>
                  <p className="font-mono text-[10px] text-[#98A2B3]">{thread?.code ?? ""}</p>
                </div>
                <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-[8px] border border-[#DFE3EB] bg-[#F2F4F7]">
                  {thread?.image_url && (
                    <Image
                      src={thread.image_url}
                      alt={thread.product_title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  )}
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
                      <span
                        className={
                          tier.selected ? "font-bold text-[#1D2433]" : "text-[#687385]"
                        }
                      >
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
                labelHint={
                  invoice && (
                    <span className="font-bold text-[#169B62]">
                      صرفه‌جویی {faNumber(invoice.savings_amount)} تومان
                    </span>
                  )
                }
                value={
                  <span className="text-[16px] text-[#D92D43]">
                    {thread ? faNumber(thread.last_offer_price) : "—"}
                  </span>
                }
                valueHint="تومان/کیلو"
              />

              <SummaryRow
                tone="surface"
                label="حداقل سفارش"
                labelHint={invoice && `+ حمل ${faNumber(invoice.shipping_cost)} تومان`}
                value={thread?.unit_weight_label ?? "—"}
                valueHint={thread?.bags_text || undefined}
              />

              <SummaryRow
                tone="dark"
                label="برآورد کل پیشنهادی"
                labelHint="منتظر تأیید عمده‌فروش"
                value={invoice ? `${faNumber(invoice.final_amount)} تومان` : "—"}
              />

              <div className="flex items-center gap-2.5 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-[13px] font-bold text-white">
                  {supplierName ? supplierName.charAt(0) : "خ"}
                </div>
                <div className="flex-1 space-y-1 text-right">
                  <h4 className="text-[12px] font-bold text-[#1D2433]">
                    {supplierName || "در حال دریافت فروشنده..."}
                  </h4>
                  <p className="text-[10px] text-[#687385]">
                    {thread ? `${thread.location} · ارسال ۲ روزه` : "—"}
                  </p>
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="h-3 w-3" />}>
                    هویت تأییدشده
                  </Badge>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!thread}
                isLoading={isOpeningInvoice}
                loadingText="در حال دریافت..."
                onClick={() => void handleOpenInvoice()}
              >
                صدور پیش‌فاکتور رسمی
              </Button>

              {/* توافق‌شده: تا سفارش ثبت نشده دکمه «ثبت سفارش»، بعد از آن شماره و مرحله */}
              {thread?.status === "agreed" &&
                (thread.order ? (
                  <div className="space-y-2 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] p-3 text-right">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#687385]">سفارش ثبت‌شده</span>
                      <Badge variant={ORDER_STATUS_VARIANTS[thread.order.status]} size="sm">
                        {ORDER_STATUS_LABELS[thread.order.status]}
                      </Badge>
                    </div>
                    <div className="font-mono text-[13px] font-bold text-[#1D2433]">
                      {toPersianDigits(thread.order.order_number)}
                    </div>
                    <Button
                      variant="outline-brand"
                      size="sm"
                      fullWidth
                      href="/buyer/dashboard"
                      leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                    >
                      پیگیری در داشبورد خریدار
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="success"
                    size="lg"
                    fullWidth
                    isLoading={isCreatingOrder}
                    loadingText="در حال ثبت سفارش..."
                    onClick={() => void handleCreateOrder()}
                  >
                    ثبت سفارش
                  </Button>
                ))}
            </div>
          </Card>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-[#DFE3EB] pt-3 text-[11px] text-[#687385] sm:flex-row">
          <span>قیمت، موجودی و شرایط معامله مستقیماً با عمده‌فروش توافق می‌شود.</span>
          <span>مشاوره خرید: {site.phone}</span>
        </div>
      </main>

      {invoiceOpen && invoice && (
        <InvoicePreviewModal
          isOpen
          onClose={() => setInvoiceOpen(false)}
          item={toInvoiceItem(invoice, thread?.image_url ?? "")}
        />
      )}
    </div>
  );
}
