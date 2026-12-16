// components/layout/LogoutDialog.tsx
"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/providers/ToastProvider";
import { useT } from "@/components/providers/LangProvider";
import { endSession } from "@/lib/auth";

/** Confirmation before ending the session; used by the sidebar and the user menu. */
export function LogoutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const T = useT();
  const router = useRouter();
  const toast = useToast();

  const confirm = async () => {
    try {
      await endSession();
    } catch {
      toast({ title: T("Não foi possível sair"), description: T("Tente novamente."), tone: "error" });
      return;
    }
    onClose();
    toast({ title: T("Sessão encerrada"), description: T("Até logo! Você saiu da Acquafy Account."), tone: "info" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={T("Sair da conta?")}
      description={T("Você precisará entrar novamente para acessar o portal.")}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {T("Cancelar")}
          </Button>
          <Button onClick={confirm}>
            <LogOut className="size-4" aria-hidden="true" />
            {T("Sair")}
          </Button>
        </>
      }
    >
      <p className="text-[14.5px] text-ink-soft">{T("Seus dados continuam seguros. Suas preferências ficam salvas neste navegador.")}</p>
    </Modal>
  );
}
