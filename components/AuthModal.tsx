// components/AuthModal.tsx
"use client";

import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import Logo from "@/components/ui/Logo";
import AuthForm, { type AuthRole } from "@/components/auth/AuthForm";
import type { AccountRole } from "@/lib/api";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: AuthRole;
}

export default function AuthModal({ isOpen, onClose, defaultRole = "buyer" }: AuthModalProps) {
  const router = useRouter();

  // نقش از پاسخ API خوانده می‌شود (تب تأمین‌کننده با نقش seller برمی‌گردد)
  const handleSuccess = (role: AccountRole) => {
    onClose();
    if (role === "admin") {
      router.push("/admin");
      return;
    }
    router.push(role === "buyer" ? "/buyer/dashboard" : "/seller/dashboard");
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="md"
      ariaLabel="ورود یا ثبت‌نام"
      hideClose={false}
      className="p-6 sm:p-8"
    >
      <div className="flex items-center justify-center gap-2 pb-6 pt-1">
        <Logo size="sm" href={null} />
      </div>

      <AuthForm defaultRole={defaultRole} onSuccess={handleSuccess} />
    </Modal>
  );
}
