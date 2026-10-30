// components/register/InfoNote.tsx
import React from "react";
import { Info, Lock } from "lucide-react";

interface InfoNoteProps {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "default" | "privacy";
}

/** یادداشت راهنمای کنار فرم‌ها (نمایشی بودن اطلاعات، محرمانگی مدارک) */
export default function InfoNote({
  title,
  children,
  icon,
  tone = "default",
}: InfoNoteProps) {
  const defaultIcon =
    tone === "privacy" ? <Lock className="h-3.5 w-3.5" /> : <Info className="h-4 w-4" />;

  return (
    <div className="flex items-start gap-2 px-2 text-right">
      <span className="mt-0.5 shrink-0 text-[#687385]">{icon ?? defaultIcon}</span>
      <div className="space-y-1">
        <h4 className="text-[12px] font-bold text-[#1D2433]">{title}</h4>
        <p className="text-[11px] leading-5 text-[#687385]">{children}</p>
      </div>
    </div>
  );
}
