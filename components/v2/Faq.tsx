"use client";

import { useRef } from "react";
import Icon from "@/components/v2/Icon";

/** Perguntas frequentes (componente geral): abre e fecha; ao abrir uma, a que estava aberta fecha. */
export default function Faq({ items, className = "" }: { items: { q: string; a: string }[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const toggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const d = e.currentTarget;
    if (!d.open) return;
    ref.current?.querySelectorAll("details[open]").forEach((o) => { if (o !== d) (o as HTMLDetailsElement).open = false; });
  };
  return (
    <div ref={ref} className={`grid gap-[10px] ${className}`}>
      {items.map((f) => (
        <details key={f.q} onToggle={toggle} className="group rounded-[16px] bg-[#f4f7fb] px-[clamp(20px,2.2vw,32px)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-[16px] py-[clamp(16px,1.6vw,22px)] font-heavy text-[clamp(16px,1.3vw,19px)] leading-[1.3] text-v-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="shrink-0 text-azul transition-transform duration-300 group-open:rotate-45"><Icon name="plus" size={22} /></span>
          </summary>
          <p className="max-w-[860px] pb-[clamp(16px,1.6vw,22px)] text-[15px] leading-[1.6] text-v-text">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
