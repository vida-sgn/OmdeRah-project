// components/Footer.tsx
import Link from "next/link";
import { ShieldCheck, Phone, Send } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { footerColumns, site, socialLinks } from "@/lib/site";

function SocialIcon({ id }: { id: (typeof socialLinks)[number]["id"] }) {
  if (id === "telegram") {
    return <Send aria-hidden="true" className="h-4 w-4" />;
  }

  if (id === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-16 w-full border-t border-[#DFE3EB] bg-white" dir="rtl">
      <div className="mx-auto max-w-[1280px] px-6 pb-8 pt-12">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F1F3F7] pb-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <Logo size="sm" />
            <p className="max-w-sm text-[13px] leading-6 text-[#687385]">{site.description}</p>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="space-y-3 md:col-span-2">
              <h4 className="text-[14px] font-bold text-[#1D2433]">{column.title}</h4>
              <ul className="space-y-2.5 text-[13px] text-[#687385]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="transition-colors hover:text-[#D92D43]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="space-y-3 md:col-span-2">
            <h4 className="text-[14px] font-bold text-[#1D2433]">در ارتباط باشیم</h4>
            <p className="text-[12px] text-[#687385]">{site.supportHours}</p>

            <a
              href={site.phoneHref}
              className="flex items-center gap-2 pt-1 text-[15px] font-bold text-[#1D2433] transition-colors hover:text-[#D92D43]"
            >
              <Phone aria-hidden="true" className="h-4 w-4 text-[#D92D43]" />
              <span>{site.phone}</span>
            </a>

            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#DFE3EB] text-[#1D2433] transition-colors hover:border-[#D92D43] hover:text-[#D92D43]"
                >
                  <SocialIcon id={social.id} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-[12px] text-[#687385] sm:flex-row">
          <p>{site.copyright}</p>
          <div className="flex items-center gap-1.5">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-[#D92D43]" />
            <span>{site.trustLine}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
