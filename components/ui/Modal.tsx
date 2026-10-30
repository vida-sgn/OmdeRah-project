// components/ui/Modal.tsx
"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "wide";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  size?: ModalSize;
  /** برای مودال‌های تصویری که هدر اختصاصی دارند */
  hideClose?: boolean;
  ariaLabel?: string;
  className?: string;
  overlayClassName?: string;
}

const sizeStyles: Record<ModalSize, string> = {
  sm: "max-w-[400px]",
  md: "max-w-[460px]",
  lg: "max-w-[680px]",
  xl: "max-w-[760px]",
  wide: "max-w-[900px]",
};

export default function Modal({
  open,
  onClose,
  children,
  size = "md",
  hideClose = true,
  ariaLabel,
  className,
  overlayClassName,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // قفل اسکرول پس‌زمینه، فوکوس اولیه روی پنل و بازیابی فوکوس به عنصر قبلی پس از بستن
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  // بستن با Escape و تله فوکوس: Tab و Shift+Tab نباید از مودال خارج شوند
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const activeElement = document.activeElement;
      const isInside = activeElement instanceof HTMLElement && panel.contains(activeElement);

      if (event.shiftKey) {
        if (!isInside || activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!isInside || activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center bg-[#1D2433]/55 p-4 backdrop-blur-[2px] animate-in fade-in duration-150",
        overlayClassName
      )}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          "relative w-full max-h-[92vh] overflow-y-auto thin-scrollbar rounded-[16px] border border-[#DFE3EB] bg-white shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-2 duration-200 focus:outline-none",
          sizeStyles[size],
          className
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="absolute left-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#687385] shadow-xs transition-colors hover:text-[#1D2433] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ModalHeader({
  title,
  description,
  icon,
  onClose,
  closeLabel = "بستن",
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 border-b border-[#F1F3F7] px-6 py-4",
        className
      )}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#FFF0F2] text-[#D92D43]">
            {icon}
          </span>
        )}
        <div className="space-y-0.5 text-right">
          <h3 className="text-[14px] font-bold text-[#1D2433]">{title}</h3>
          {description && <p className="text-[11px] text-[#98A2B3]">{description}</p>}
        </div>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-[8px] border border-[#DFE3EB] bg-[#FAFBFD] px-3 py-1.5 text-[11px] font-bold text-[#687385] transition-colors hover:border-[#D92D43] hover:text-[#D92D43] cursor-pointer"
        >
          {closeLabel}
        </button>
      )}
    </div>
  );
}

export function ModalBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("px-6 py-5", className)}>{children}</div>;
}

export function ModalFooter({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-[#DFE3EB] bg-[#FAFBFD] px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      {children}
    </div>
  );
}
