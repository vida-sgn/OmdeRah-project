// components/chat/ProposalCard.tsx
"use client";

import { Check, Clock } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

interface ProposalCardProps {
  unitPrice: string;
  volume: string;
  shipping: string;
  total: string;
  accepted: boolean;
  onToggleAccepted: () => void;
  /** فقط پیشنهاد در انتظار پاسخ فروشنده قابل پذیرش است */
  canAccept?: boolean;
  /** دکمه پذیرش تا پایان درخواست غیرفعال می‌ماند */
  isSubmitting?: boolean;
  onCounter?: () => void;
  className?: string;
}

/** کارت پیشنهاد مستقیم فروشنده در گفتگو */
export default function ProposalCard({
  unitPrice,
  volume,
  shipping,
  total,
  accepted,
  onToggleAccepted,
  canAccept = true,
  isSubmitting = false,
  onCounter,
  className,
}: ProposalCardProps) {
  return (
    <div className={`space-y-3 rounded-[12px] border border-[#DFE3EB] bg-[#FAFBFD] p-4 ${className ?? ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 text-right">
          <div className="text-[13px] font-bold text-[#1D2433]">پیشنهاد مستقیم فروشنده</div>
          <div className="text-[11px] text-[#687385]">{unitPrice} تومان/کیلو</div>
          <div className="text-[13px] font-bold text-[#D92D43]">{volume}</div>
        </div>

        <div className="flex flex-col items-end gap-1 text-left">
          <Badge variant="warning" icon={<Clock className="h-3.5 w-3.5" />}>
            پیشنهاد عمده‌فروش
          </Badge>
          <div className="pt-0.5 text-[11px] text-[#687385]">+ حمل {shipping} تومان</div>
          <div className="text-[12px] font-bold text-[#1D2433]">جمع کل: {total} تومان</div>
        </div>
      </div>

      {canAccept || accepted ? (
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          <Button
            type="button"
            variant={accepted ? "success" : "primary"}
            size="sm"
            onClick={onToggleAccepted}
            disabled={accepted || !canAccept}
            isLoading={isSubmitting}
            rightIcon={accepted ? <Check className="h-4 w-4" /> : undefined}
          >
            {accepted ? "پیشنهاد پذیرفته شد" : "پذیرش پیشنهاد"}
          </Button>

          <Button type="button" variant="outline-brand" size="sm" onClick={onCounter}>
            پیشنهاد متقابل
          </Button>
        </div>
      ) : null}
    </div>
  );
}
