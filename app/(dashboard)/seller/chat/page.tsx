// app/(dashboard)/seller/chat/page.tsx
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bot, MessageSquare } from "lucide-react";
import MessageBubble from "@/components/chat/MessageBubble";
import ProposalCard from "@/components/chat/ProposalCard";
import Badge, { type BadgeVariant } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Toast from "@/components/ui/Toast";
import {
  authFetch,
  sellerErrorMessage,
  type ApiNegotiation,
  type ApiNegotiationDetail,
  type ApiNegotiationMessage,
  type ApiNegotiationProposal,
  type ApiNegotiationStatus,
  type ListEnvelope,
} from "@/lib/api";
import { faClock, faNumber, faRelativeTime, onlyDigits, toEnglishDigits } from "@/lib/format";

/** نشان وضعیت هر پرونده؛ همان وضعیت زنده‌ای که در status_label می‌آید */
const STATUS_BADGE: Record<ApiNegotiationStatus, { label: string; variant: BadgeVariant }> = {
  negotiating: { label: "در حال مذاکره", variant: "warning" },
  agreed: { label: "توافق‌شده", variant: "success" },
  expired: { label: "منقضی", variant: "neutral" },
};

type ChatStatus = "loading" | "ready" | "empty" | "error";

/** گفتگوی سمت فروشنده؛ صفحه خریدار فقط برای حساب خریدار است و برای فروشنده ۴۰۳ می‌دهد */
export default function SellerChatPage() {
  return (
    <Suspense
      fallback={
        <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
          در حال دریافت گفتگوها...
        </p>
      }
    >
      <SellerChat />
    </Suspense>
  );
}

function SellerChat() {
  const requestedId = useSearchParams().get("id");

  const [threads, setThreads] = useState<ApiNegotiation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<ChatStatus>("loading");
  const [loadError, setLoadError] = useState("");

  // تاریخچه گفتگو، پیشنهادها و پیش‌فاکتور از GET /api/seller/negotiations/{id} خوانده می‌شود
  const [messages, setMessages] = useState<ApiNegotiationMessage[]>([]);
  const [proposals, setProposals] = useState<ApiNegotiationProposal[]>([]);
  const [historyThreadId, setHistoryThreadId] = useState<number | null>(null);
  const [historyError, setHistoryError] = useState("");
  const [actionError, setActionError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const [inputText, setInputText] = useState("");
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [proposalPrice, setProposalPrice] = useState("");
  const [proposalVolume, setProposalVolume] = useState("");
  const [isSendingProposal, setIsSendingProposal] = useState(false);

  const proposalInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 3000);
  };

  // فهرست مذاکرات فروشنده از GET /api/seller/negotiations خوانده می‌شود و تاریخچه
  // پرونده انتخاب‌شده از GET /api/seller/negotiations/{id}
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await authFetch<ListEnvelope<ApiNegotiation>>(
          "/api/seller/negotiations?per_page=100"
        );
        if (cancelled) return;

        setThreads(data.items);
        if (data.items.length === 0) {
          setStatus("empty");
          return;
        }

        const fromUrl = Number(toEnglishDigits(requestedId ?? ""));
        const initial =
          data.items.find((thread) => thread.id === fromUrl) ?? data.items[0];
        setSelectedId(initial.id);
        setProposalVolume(initial.unit_weight_label);

        const detail = await authFetch<ApiNegotiationDetail>(
          `/api/seller/negotiations/${initial.id}`
        );
        if (cancelled) return;

        setMessages(detail.messages);
        setProposals(detail.proposals);
        setHistoryThreadId(detail.id);
        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setLoadError(sellerErrorMessage(error, "دریافت گفتگوها ممکن نشد."));
        setStatus("error");
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [requestedId]);

  const selectedThread = threads.find((thread) => thread.id === selectedId) ?? null;

  // تاریخچه هر پرونده فقط هنگام انتخاب آن خوانده می‌شود؛ تاریخچه قبلی هم می‌آید
  const loadHistory = async (id: number) => {
    try {
      const detail = await authFetch<ApiNegotiationDetail>(`/api/seller/negotiations/${id}`);
      setMessages(detail.messages);
      setProposals(detail.proposals);
      setHistoryThreadId(detail.id);
    } catch (error) {
      setHistoryError(sellerErrorMessage(error, "دریافت تاریخچه پرونده ممکن نشد."));
    }
  };

  const selectThread = (thread: ApiNegotiation) => {
    setSelectedId(thread.id);
    setMessages([]);
    setProposals([]);
    setHistoryThreadId(null);
    setHistoryError("");
    setActionError("");
    setProposalPrice("");
    setProposalVolume(thread.unit_weight_label);

    void loadHistory(thread.id);
  };

  const handleSendMessage = async (event: React.FormEvent) => {
    event.preventDefault();
    const body = inputText.trim();
    if (!selectedThread || !body || isSendingMessage) return;

    setIsSendingMessage(true);
    setActionError("");

    try {
      const message = await authFetch<ApiNegotiationMessage>(
        `/api/seller/negotiations/${selectedThread.id}/messages`,
        { method: "POST", body: { body } }
      );
      setMessages((current) => [...current, message]);
      setInputText("");
    } catch (error) {
      setActionError(sellerErrorMessage(error, "ارسال پیام ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleSendProposal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedThread || isSendingProposal) return;

    const price = Number(onlyDigits(proposalPrice));
    if (!price) {
      setActionError("قیمت پیشنهادی را به تومان و با عدد وارد کنید.");
      return;
    }

    const quantityLabel = proposalVolume.trim() || selectedThread.unit_weight_label;
    setIsSendingProposal(true);
    setActionError("");

    try {
      const proposal = await authFetch<ApiNegotiationProposal>(
        `/api/seller/negotiations/${selectedThread.id}/proposals`,
        { method: "POST", body: { price, quantity_label: quantityLabel } }
      );
      setProposals((current) => [...current, proposal]);
      setThreads((current) =>
        current.map((thread) =>
          thread.id === selectedThread.id ? { ...thread, last_offer_price: proposal.price } : thread
        )
      );
      setProposalPrice("");
      showToast("پیشنهاد قیمت شما برای خریدار ثبت شد.");
    } catch (error) {
      setActionError(sellerErrorMessage(error, "ثبت پیشنهاد قیمت ممکن نشد؛ دوباره تلاش کنید."));
    } finally {
      setIsSendingProposal(false);
    }
  };

  if (status === "loading") {
    return (
      <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-10 text-center text-[12px] text-[#687385]">
        در حال دریافت گفتگوها...
      </p>
    );
  }

  if (status === "error") {
    return (
      <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-10 text-center text-[12px] font-medium text-[#D92D43]">
        {loadError}
      </p>
    );
  }

  if (status === "empty" || !selectedThread) {
    return (
      <Card className="space-y-3 text-center">
        <h1 className="text-[16px] font-bold text-[#1D2433]">گفتگو با خریداران</h1>
        <p className="text-[12px] text-[#687385]">
          هنوز مذاکره‌ای برای این حساب فروشنده ثبت نشده است؛ استعلام‌های تازه در همین صفحه ظاهر
          می‌شوند.
        </p>
      </Card>
    );
  }

  const threadStatus = STATUS_BADGE[selectedThread.status];

  return (
    <div className="space-y-5" dir="rtl">
      <Toast show={Boolean(toastMessage)} tone="success">
        {toastMessage}
      </Toast>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1 text-right">
          <h1 className="text-[18px] font-bold text-[#1D2433]">گفتگو با خریداران</h1>
          <p className="text-[12px] text-[#687385]">
            هر پرونده را انتخاب کنید و کنترل مذاکره را از ربات تحویل بگیرید.
          </p>
        </div>

        <Button
          variant="outline-brand"
          size="sm"
          href="/seller/dashboard"
          leftIcon={<Bot className="h-3.5 w-3.5" />}
        >
          بازگشت به داشبورد
        </Button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* فهرست مذاکرات فروشنده */}
        <Card padding="none" className="overflow-hidden lg:col-span-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#DFE3EB] px-4 py-3">
            <h2 className="text-[13px] font-bold text-[#1D2433]">مذاکرات فروشگاه</h2>
            <Badge variant="info" size="sm">
              {faNumber(threads.length)} پرونده
            </Badge>
          </div>

          <ul className="divide-y divide-[#F1F3F7]">
            {threads.map((thread) => {
              const badge = STATUS_BADGE[thread.status];
              const isActive = thread.id === selectedThread.id;

              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => selectThread(thread)}
                    aria-current={isActive ? "true" : undefined}
                    className={`w-full space-y-2 px-4 py-3 text-right transition-colors cursor-pointer ${
                      isActive ? "bg-[#FFF5F6]" : "bg-white hover:bg-[#FAFBFD]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[12px] font-bold text-[#1D2433]">
                        {thread.product_title}
                      </span>
                      <Badge variant={badge.variant} size="sm">
                        {thread.status_label || badge.label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-[#98A2B3]">
                      <span className="font-mono">{thread.code}</span>
                      <span>{faRelativeTime(thread.updated_at || thread.created_at)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* گفتگو و پیشنهادها */}
        <div className="space-y-5 lg:col-span-8">
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE3EB] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D92D43] text-white">
                  <MessageSquare className="h-4 w-4" />
                </span>
                <div className="space-y-0.5 text-right">
                  <h2 className="text-[14px] font-bold text-[#1D2433]">
                    {selectedThread.product_title}
                  </h2>
                  <p className="text-[11px] text-[#687385]">
                    {selectedThread.unit_weight_label} · {selectedThread.location} ·{" "}
                    <span className="font-mono">{selectedThread.code}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={threadStatus.variant}>{selectedThread.status_label}</Badge>
                <span className="text-[11px] text-[#687385]">
                  آخرین پیشنهاد {faNumber(selectedThread.last_offer_price)} تومان
                </span>
              </div>
            </div>

            <div className="thin-scrollbar max-h-[420px] space-y-4 overflow-y-auto bg-[#FAFBFD] p-5">
              {historyError ? (
                <p className="rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-6 py-8 text-center text-[12px] font-medium text-[#D92D43]">
                  {historyError}
                </p>
              ) : historyThreadId !== selectedThread.id ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                  در حال دریافت تاریخچه پرونده...
                </p>
              ) : messages.length === 0 && proposals.length === 0 ? (
                <p className="rounded-[12px] border border-[#DFE3EB] bg-white px-6 py-8 text-center text-[12px] text-[#687385]">
                  هنوز پیامی رد و بدل نشده است؛ اولین پاسخ یا پیشنهاد قیمت را بفرستید.
                </p>
              ) : (
                <>
                  {messages.map((message) =>
                    message.sender_role === "seller" ? (
                      <MessageBubble
                        key={message.id}
                        from="me"
                        author="شما"
                        time={faClock(message.created_at)}
                        badge={
                          <Badge variant="success" size="sm">
                            فروشنده
                          </Badge>
                        }
                      >
                        <p>{message.body}</p>
                      </MessageBubble>
                    ) : (
                      <MessageBubble
                        key={message.id}
                        from="seller"
                        author="خریدار"
                        time={faClock(message.created_at)}
                        avatar={
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D2433] text-[12px] font-bold text-white">
                            خ
                          </span>
                        }
                        badge={
                          <Badge variant="info" size="sm">
                            خریدار
                          </Badge>
                        }
                      >
                        <p>{message.body}</p>
                      </MessageBubble>
                    )
                  )}

                  {proposals.map((proposal) => (
                    <ProposalCard
                      key={proposal.id}
                      unitPrice={faNumber(proposal.price)}
                      volume={proposal.quantity_label}
                      shipping={faNumber(selectedThread.shipping_cost)}
                      total={faNumber(proposal.price)}
                      accepted={proposal.status === "accepted"}
                      canAccept={false}
                      onToggleAccepted={() => undefined}
                    />
                  ))}
                </>
              )}
            </div>

            <div className="space-y-3 border-t border-[#DFE3EB] bg-white p-4">
              <form onSubmit={handleSendProposal} className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="seller-proposal-price"
                  ref={proposalInputRef}
                  value={proposalPrice}
                  onChange={(event) => setProposalPrice(event.target.value)}
                  placeholder="قیمت پیشنهادی هر کیلوگرم (تومان)"
                  aria-label="قیمت پیشنهادی هر کیلوگرم"
                  inputSize="sm"
                  containerClassName="flex-1"
                  className="text-right"
                  disabled={isSendingProposal}
                />

                <Input
                  id="seller-proposal-volume"
                  value={proposalVolume}
                  onChange={(event) => setProposalVolume(event.target.value)}
                  placeholder="مقدار سفارش"
                  aria-label="مقدار سفارش پیشنهادی"
                  inputSize="sm"
                  containerClassName="flex-1"
                  className="text-right"
                  disabled={isSendingProposal}
                />

                <Button
                  type="submit"
                  variant="outline-brand"
                  size="sm"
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

              <form
                onSubmit={handleSendMessage}
                className="flex h-[46px] items-center justify-between gap-2 rounded-[10px] border border-[#DFE3EB] bg-[#F7F8FA] px-2 transition-colors focus-within:border-[#D92D43] focus-within:bg-white"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(event) => setInputText(event.target.value)}
                  placeholder="پاسخ به خریدار، شرایط تأمین یا پیشنهاد قیمت..."
                  aria-label="متن پیام"
                  className="flex-1 bg-transparent px-3 text-right text-[12px] text-[#1D2433] placeholder-[#98A2B3] focus:outline-none"
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="xs"
                  className="px-4"
                  isLoading={isSendingMessage}
                  loadingText="در حال ارسال..."
                >
                  ارسال
                </Button>
              </form>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-[13px] font-bold text-[#1D2433]">خلاصه پرونده</h3>
            <div className="grid grid-cols-1 gap-3 text-[12px] sm:grid-cols-2">
              {[
                { label: "کد مذاکره", value: selectedThread.code },
                { label: "پیش‌فاکتور", value: selectedThread.invoice_code },
                { label: "خریدار", value: `#${faNumber(selectedThread.buyer_id)}` },
                { label: "مبدأ", value: selectedThread.location },
                { label: "حداقل سفارش", value: selectedThread.unit_weight_label },
                { label: "قیمت پایه", value: `${faNumber(selectedThread.base_price)} تومان` },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] p-3"
                >
                  <span className="text-[#687385]">{row.label}</span>
                  <span className="font-bold text-[#1D2433]">{row.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
