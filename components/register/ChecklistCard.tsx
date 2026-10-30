// components/register/ChecklistCard.tsx
import React from "react";
import { Check } from "lucide-react";
import Card from "@/components/ui/Card";

export type ChecklistItem = { text: string; done: boolean };

interface ChecklistCardProps {
  title: string;
  description: string;
  items: ChecklistItem[];
  footer?: React.ReactNode;
}

/** کارت کنار فرم با چک‌لیست راهنما؛ در هر چهار مرحله ثبت‌نام استفاده می‌شود */
export default function ChecklistCard({
  title,
  description,
  items,
  footer,
}: ChecklistCardProps) {
  return (
    <Card className="space-y-4">
      <div className="space-y-2 text-right">
        <h3 className="text-[14px] font-bold text-[#1D2433]">{title}</h3>
        <p className="text-[12px] leading-6 text-[#687385]">{description}</p>
      </div>

      <ul className="space-y-3 border-t border-[#F1F3F7] pt-3.5">
        {items.map((item) => (
          <li key={item.text} className="flex items-start gap-2 text-right text-[11px]">
            <Check
              aria-hidden="true"
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                item.done ? "text-[#169B62]" : "text-[#CBD5E1]"
              }`}
            />
            <span
              className={`leading-5 ${item.done ? "font-medium text-[#475467]" : "text-[#98A2B3]"}`}
            >
              {item.text}
            </span>
          </li>
        ))}
      </ul>

      {footer && <div className="border-t border-[#F1F3F7] pt-3">{footer}</div>}
    </Card>
  );
}
