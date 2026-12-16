"use client";
import { Button } from "@/components/ui/Button";
import { useT } from "@/components/providers/LangProvider";
import { Modal } from "@/components/ui/Modal";

export function LoginForgotModal({ open, onClose }: { open: boolean; initialEmail: string; onClose: () => void }) {
  const T = useT();
  return (
    <Modal open={open} onClose={onClose} title={T("Recuperar acesso")} footer={<Button onClick={onClose}>{T("Voltar ao login")}</Button>}>
      <p className="text-[14.5px] text-ink-soft">{T("Solicite a redefinição de senha ao responsável pela sua conta na Acquafy.")}</p>
    </Modal>
  );
}
