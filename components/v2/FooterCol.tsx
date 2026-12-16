"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "./Icon";
import { alignTop } from "@/lib/align-top";
import { useT } from "./LangProvider";

// Coluna de links do rodapé. No celular (abaixo de 768 px) o título é um bloco branco que abre os links, também em blocos (2 por linha);
// a partir do tablet fica sempre aberta, como antes. Só uma fica aberta por vez: abrir uma fecha a outra.
const OPENED = "footer-col";
export default function FooterCol({ title: title0, children }: { title: string; children: ReactNode }) {
  const T = useT();
  const title = T(title0);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const other = (e: Event) => { if ((e as CustomEvent<HTMLElement>).detail !== box.current) setOpen(false); };
    addEventListener(OPENED, other);
    return () => removeEventListener(OPENED, other);
  }, []);
  const toggle = () => {
    const nav = box.current;
    if (open || !nav) return setOpen(false);
    // a que estava aberta acima fecha junto: a rolagem já desconta a altura dela
    const before = [...(nav.parentElement?.querySelectorAll<HTMLElement>("nav > button[aria-expanded=true]") ?? [])].find((b) => b.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING);
    const shrink = (before?.nextElementSibling as HTMLElement | null)?.offsetHeight ?? 0;
    dispatchEvent(new CustomEvent(OPENED, { detail: nav }));
    setOpen(true);
    alignTop(nav, shrink);
  };
  return (
    <nav ref={box} aria-label={title} className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className="flex w-full items-center justify-between text-left max-md:rounded-[14px] max-md:bg-white max-md:px-[18px] max-md:py-[15px] md:pointer-events-none md:cursor-default"
      >
        <span className={`font-heavy text-[17px] leading-[24px] ${open ? "max-md:text-azul md:text-v-ink" : "text-v-ink"}`}>{title}</span>
        <span className={`text-v-muted transition-transform duration-300 md:hidden ${open ? "rotate-180" : ""}`}><Icon name="chevron" size={18} /></span>
      </button>
      <div className={`grid transition-[grid-template-rows,visibility] duration-500 motion-reduce:transition-none md:visible md:grid-rows-[1fr] ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden"><div className="pt-[10px] md:pt-[14px]">{children}</div></div>
      </div>
    </nav>
  );
}
