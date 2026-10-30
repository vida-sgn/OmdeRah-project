// components/register/RegisterSection.tsx
import React from "react";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/cn";

interface RegisterSectionProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/** بخش سفید فرم‌های ثبت‌نام با تیتر و توضیح یکسان */
export default function RegisterSection({
  title,
  description,
  actions,
  children,
  className,
}: RegisterSectionProps) {
  return (
    <Card as="section" padding="lg" className={cn("space-y-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 text-right">
          <h2 className="text-[15px] font-bold text-[#1D2433]">{title}</h2>
          {description && <p className="text-[11px] text-[#687385]">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </Card>
  );
}
