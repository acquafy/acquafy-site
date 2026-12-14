"use client";

import { useEffect, useState } from "react";
import { BOTTOM_BAR } from "@/lib/home";

const KEY = "acquafy-barra";

const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 5h16v11H9l-5 4V5Z" />
  </svg>
);

/** Barra flutuante no pé da tela (padrão Tesla): atalho de contato + botão de compra.
 *  Pode ser fechada; fechada, vira um botão no canto inferior direito que a reabre. */
export default function BottomBar() {
  const b = BOTTOM_BAR;
  const [open, setOpen] = useState(true);

  // Lembra a escolha enquanto a aba estiver aberta.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === "fechada") setOpen(false);
    } catch {}
  }, []);

  const set = (v: boolean) => {
    setOpen(v);
    try {
      sessionStorage.setItem(KEY, v ? "aberta" : "fechada");
    } catch {}
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => set(true)}
        aria-label="Abrir atalhos de contato e compra"
        title="Falar Conosco · Comprar Agora"
        className="fixed bottom-[16px] right-[16px] z-40 grid size-[48px] place-items-center rounded-[8px] bg-azul text-white shadow-[0_2px_16px_rgba(0,0,0,0.25)] transition-colors hover:bg-azul-hover"
      >
        <ChatIcon />
      </button>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[16px] z-40 flex justify-center px-[16px]">
      <div className="pointer-events-auto flex w-full max-w-[660px] items-stretch gap-[8px] rounded-[8px] bg-white p-[8px] shadow-[0_2px_16px_rgba(0,0,0,0.18)]">
        <a href={b.ask.href} className="flex h-[40px] min-w-0 flex-1 items-center gap-[10px] rounded-[4px] bg-t-card px-[14px] font-heavy text-[14px] text-t-title transition-colors hover:bg-[#e2e3e3]">
          <ChatIcon />
          <span className="truncate">{b.ask.label}</span>
        </a>
        <a href={b.action.href} className="t-btn t-btn-blue !min-w-0 px-[20px]">{b.action.label}</a>
        <button
          type="button"
          onClick={() => set(false)}
          aria-label="Fechar barra"
          title="Fechar"
          className="grid size-[40px] shrink-0 place-items-center rounded-[4px] text-t-title transition-colors hover:bg-t-card"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="m3.5 3.5 9 9m0-9-9 9" />
          </svg>
        </button>
      </div>
    </div>
  );
}
