// components/register/DocumentUpload.tsx
"use client";

import { useRef, useState } from "react";
import { Contact, FileText, Trash2, Upload } from "lucide-react";
import { formatFileSize, toPersianDigits } from "@/lib/format";

export type UploadedDoc = { title: string; subtitle: string };

export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024; // ۱۰ مگابایت

export const validateDocument = (file: File): string | null => {
  const isImage = ["image/jpeg", "image/png", "image/webp"].includes(file.type);
  const isPdf = file.type === "application/pdf";
  if (!isImage && !isPdf) return "فرمت فایل مجاز نیست؛ فقط تصویر یا پی‌دی‌اف.";
  if (file.size > MAX_DOCUMENT_SIZE) return "حجم فایل بیش از ۱۰ مگابایت است.";
  return null;
};

export const describeDocument = (file: File): UploadedDoc => ({
  title: file.name,
  subtitle: `۱ صفحه · ${formatFileSize(file.size)} · بارگذاری‌شده`,
});

interface DocumentUploadProps {
  title: string;
  helperText: string;
  doc: UploadedDoc | null;
  iconType: "license" | "idcard";
  error?: string;
  onSelectFile: (file: File) => void;
  onClear: () => void;
}

/** باکس کشیدن و رهاکردن فایل مدارک با پیش‌نمایش فایل انتخاب‌شده */
export default function DocumentUpload({
  title,
  helperText,
  doc,
  iconType,
  error,
  onSelectFile,
  onClear,
}: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="space-y-2.5 text-right">
      <label className="block text-[12px] font-bold text-[#1D2433]">
        {title} <span className="text-[#D92D43]">*</span>
      </label>

      <div
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        aria-label={`انتخاب فایل ${title}`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const dropped = event.dataTransfer.files?.[0];
          if (dropped) onSelectFile(dropped);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed p-6 text-center transition-all ${
          error || isDragging
            ? "border-[#D92D43] bg-[#FFF5F6]"
            : "border-[#CBD5E1] bg-[#FAFBFD] hover:border-[#D92D43]"
        }`}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-white text-[#D92D43] shadow-2xs">
          <Upload className="h-4 w-4" />
        </span>

        <span className="space-y-1 pt-0.5">
          <span className="block text-[12px] font-bold text-[#1D2433]">
            فایل را اینجا بکشید و رها کنید
          </span>
          <span className="block text-[11px] text-[#687385]">یا از دستگاه خود انتخاب کنید</span>
        </span>

        <span className="mt-1 flex h-[32px] cursor-pointer items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-white px-4 text-[12px] font-bold text-[#D92D43] transition-colors hover:border-[#D92D43]">
          انتخاب فایل
        </span>

        <span className="pt-0.5 text-[10px] text-[#98A2B3]">
          تصویر یا پی‌دی‌اف · حداکثر {toPersianDigits(10)} مگابایت
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="hidden"
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (selected) onSelectFile(selected);
          event.target.value = "";
        }}
      />

      {error ? (
        <p className="text-[11px] font-medium text-[#D92D43]">{error}</p>
      ) : (
        <p className="text-[11px] text-[#687385]">{helperText}</p>
      )}

      {doc && (
        <div className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#DFE3EB] bg-white px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#DFE3EB] bg-[#F7F8FA] text-[#475467]">
                {iconType === "license" ? (
                  <FileText className="h-4 w-4" />
                ) : (
                  <Contact className="h-4 w-4" />
                )}
              </span>
              <span className="min-w-0 space-y-0.5 text-right">
                <span className="block truncate text-[12px] font-bold text-[#1D2433]">{doc.title}</span>
                <span className="block truncate text-[10px] text-[#687385]">{doc.subtitle}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onClear();
              }}
              aria-label={`حذف فایل ${doc.title}`}
              title="حذف فایل"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#687385] transition-colors hover:bg-[#FFF0F2] hover:text-[#D92D43]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex justify-end">
            <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[10px] font-semibold text-[#475467]">
              فایل انتخاب‌شده
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
