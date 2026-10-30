// components/chat/MessageBubble.tsx
import React from "react";
import { cn } from "@/lib/cn";

interface MessageBubbleProps {
  from: "me" | "seller";
  author: string;
  time: string;
  badge?: React.ReactNode;
  avatar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** حباب پیام گفتگو؛ پیام خریدار راست‌چین و پیام فروشنده با آواتار */
export default function MessageBubble({
  from,
  author,
  time,
  badge,
  avatar,
  children,
  className,
}: MessageBubbleProps) {
  const isMe = from === "me";

  if (isMe) {
    return (
      <div className="flex justify-end">
        <div
          className={cn(
            "w-full max-w-[540px] space-y-2 rounded-[12px] border border-[#F5D0D6] bg-[#FFF5F6] px-4 py-3",
            className
          )}
        >
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-[#1D2433]">{author}</span>
            <span className="text-[#687385]">{time}</span>
          </div>
          <div className="space-y-2 text-right text-[13px] font-semibold text-[#1D2433]">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2.5">
      {avatar && <div className="mb-1 shrink-0">{avatar}</div>}

      <div
        className={cn(
          "w-full max-w-[540px] space-y-3 rounded-[12px] border border-[#DFE3EB] bg-white px-4 py-3",
          className
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#1D2433]">{author}</span>
            {badge}
          </div>
          <span className="text-[#687385]">{time}</span>
        </div>

        <div className="space-y-3 text-right text-[13px] leading-6 text-[#1D2433]">{children}</div>
      </div>
    </div>
  );
}
