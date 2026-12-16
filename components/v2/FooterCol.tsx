"use client";

import { useState, type ReactNode } from "react";
import Icon from "./Icon";
import { alignTop } from "@/lib/align-top";
import { useT } from "./LangProvider";

// Coluna de links do rodapé. No celular (abaixo de 768 px) o título vira toggle e os links abrem embaixo dele;
// a partir do tablet fica sempre aberta, como antes.
export default function FooterCol({ title: title0, children }: { title: string; children: ReactNode }) {
  const T = useT();
  const title = T(title0);
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label={title} className="flex flex-col max-md:py-[16px]">
      <button
        type="button"
        aria-expanded={open}
        onClick={(e) => { const nav = e.currentTarget.parentElement; setOpen(!open); if (!open) alignTop(nav); }}
        className="flex w-full items-center justify-between text-left md:pointer-events-none md:cursor-default"
      >
        <span className="font-heavy text-[17px] leading-[24px] text-v-ink">{title}</span>
        <span className={`text-v-muted transition-transform duration-300 md:hidden ${open ? "rotate-180" : ""}`}><Icon name="chevron" size={18} /></span>
      </button>
      <div className={`grid transition-[grid-template-rows,visibility] duration-500 motion-reduce:transition-none md:visible md:grid-rows-[1fr] ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
        <div className="min-h-0 overflow-hidden"><div className="pt-[14px]">{children}</div></div>
      </div>
    </nav>
  );
}
