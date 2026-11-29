// components/dashboard/DashboardSidebar.tsx
"use client";

import Link from "next/link";
import { CheckCircle2, Building2, Settings, ArrowUpRight } from "lucide-react";
import Logo from "@/components/ui/Logo";
import Badge from "@/components/ui/Badge";
import { cn } from "@/lib/cn";

export type SidebarItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  href?: string;
};

interface DashboardSidebarProps {
  tone?: "light" | "dark";
  panelTitle: string;
  businessName: string;
  businessMeta: string;
  verified?: boolean;
  items: SidebarItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  supportTitle: string;
  supportText: string;
  supportAction: React.ReactNode;
  backLabel?: string;
  settingsHref?: string;
  className?: string;
}

/** سایدبار مشترک پنل خریدار (روشن) و فروشنده (تیره) */
export default function DashboardSidebar({
  tone = "light",
  panelTitle,
  businessName,
  businessMeta,
  verified = false,
  items,
  activeId,
  onSelect,
  supportTitle,
  supportText,
  supportAction,
  backLabel = "بازگشت به بازار",
  settingsHref,
  className,
}: DashboardSidebarProps) {
  const isDark = tone === "dark";

  const mutedText = isDark ? "text-gray-400" : "text-[#687385]";

  const itemBase = "relative flex h-[40px] w-full items-center justify-between rounded-[8px] px-3 text-[12px] transition-colors cursor-pointer";
  const itemActive = isDark
    ? "bg-white/10 font-bold text-white"
    : "bg-[#FFF0F2] font-bold text-[#D92D43]";
  const itemIdle = isDark
    ? "font-medium text-gray-300 hover:bg-white/5 hover:text-white"
    : "font-medium text-[#475467] hover:bg-[#F7F8FA]";

  const renderItem = (item: SidebarItem) => {
    const Icon = item.icon;
    const isActive = item.id === activeId;

    const content = (
      <>
        {isActive && isDark && (
          <span className="absolute bottom-2 right-0 top-2 w-1 rounded-l-full bg-[#D92D43]" />
        )}

        <span className={cn("flex items-center gap-2.5", isDark && "pr-1")}>
          <Icon
            className={cn(
              "h-4 w-4",
              isActive ? "text-[#D92D43]" : isDark ? "text-gray-400" : "text-[#687385]"
            )}
          />
          <span>{item.label}</span>
        </span>

        {item.badge &&
          (isDark ? (
            <span className="text-[11px] font-medium text-gray-400">{item.badge}</span>
          ) : (
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                isActive ? "bg-white text-[#D92D43]" : "bg-[#F2F4F7] text-[#475467]"
              )}
            >
              {item.badge}
            </span>
          ))}
      </>
    );

    if (onSelect || !item.href) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect?.(item.id)}
          className={cn(itemBase, isActive ? itemActive : itemIdle)}
          aria-current={isActive ? "page" : undefined}
        >
          {content}
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        className={cn(itemBase, isActive ? itemActive : itemIdle)}
        aria-current={isActive ? "page" : undefined}
      >
        {content}
      </Link>
    );
  };

  const renderSettings = (id: string, label: string, Icon: typeof Building2, href?: string) => {
    const isActive = activeId === id;
    const classes = cn(
      "flex h-[38px] w-full items-center gap-2.5 rounded-[8px] px-3 text-[12px] font-medium transition-colors cursor-pointer",
      isActive
        ? itemActive
        : isDark
          ? "text-gray-300 hover:bg-white/5 hover:text-white"
          : "text-[#475467] hover:bg-[#F7F8FA]"
    );

    if (href) {
      return (
        <Link key={id} href={href} className={classes} aria-current={isActive ? "page" : undefined}>
          <Icon className={cn("h-4 w-4", isActive ? "text-[#D92D43]" : isDark ? "text-gray-400" : "text-[#687385]")} />
          <span>{label}</span>
        </Link>
      );
    }

    return (
      <button
        key={id}
        type="button"
        onClick={() => onSelect?.(id)}
        className={classes}
      >
        <Icon className={cn("h-4 w-4", isDark ? "text-gray-400" : "text-[#687385]")} />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <aside
      className={cn(
        "flex w-full shrink-0 flex-col justify-between p-5 lg:min-h-screen lg:w-[250px]",
        isDark ? "bg-[#1D2433] text-white" : "border-l border-[#DFE3EB] bg-white",
        className
      )}
    >
      <div className="space-y-6">
        <div className="px-2 space-y-3 text-right">
          <Logo size="sm" href="/" inverted={isDark} />

          <div
            className={cn(
              "space-y-1 pt-2",
              isDark ? "border-t border-white/10" : "border-t border-[#F1F3F7]"
            )}
          >
            <div className={cn("flex items-center justify-between text-[11px]", mutedText)}>
              <span>{panelTitle}</span>
              {verified && (
                <Badge
                  variant="success"
                  size="sm"
                  icon={<CheckCircle2 className="h-3 w-3" />}
                >
                  تأییدشده
                </Badge>
              )}
            </div>
            <h2 className="text-[14px] font-bold">{businessName}</h2>
            <p className={cn("text-[11px]", mutedText)}>{businessMeta}</p>
          </div>
        </div>

        <nav className="space-y-1" aria-label="منوی پنل">
          {items.map(renderItem)}
        </nav>

        <div
          className={cn(
            "space-y-1 pt-4",
            isDark ? "border-t border-white/10" : "border-t border-[#F1F3F7]"
          )}
        >
          {isDark && (
            <div className={cn("px-3 pb-1 text-right text-[10px]", mutedText)}>
              حساب و کسب‌وکار
            </div>
          )}
          {renderSettings("business-info", "اطلاعات کسب‌وکار", Building2)}
          {renderSettings("settings", "تنظیمات حساب", Settings, settingsHref)}
        </div>
      </div>

      <div className="space-y-4 pt-8">
        <div
          className={cn(
            "space-y-2.5 rounded-[12px] p-4 text-right",
            isDark ? "border border-white/10 bg-white/5" : "border border-[#DFE3EB] bg-[#F7F8FA]"
          )}
        >
          <div className={cn("text-[12px] font-bold", isDark ? "text-white" : "text-[#1D2433]")}>
            {supportTitle}
          </div>
          <p className={cn("text-[10px] leading-5", mutedText)}>{supportText}</p>
          {supportAction}
        </div>

        <Link
          href="/"
          className={cn(
            "flex items-center justify-center gap-1.5 py-1 text-[12px] font-medium transition-colors",
            isDark ? "text-gray-400 hover:text-white" : "text-[#687385] hover:text-[#1D2433]"
          )}
        >
          <span>{backLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
