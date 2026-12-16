"use client";

import { useId, useRef, useState } from "react";
import Icon from "@/components/v2/Icon";
import { centerBlock, holdSnap } from "@/lib/align-top";

const MS = 400; // abrir/fechar e rolagem andam juntos

/** Perguntas frequentes (componente geral): uma aberta por vez; abrir e fechar animam a altura, e a página rola
 *  junto até centralizar o bloco (ou a pergunta clicada, se o bloco não couber na tela). */
export default function Faq({ items, className = "" }: { items: { q: string; a: string; link?: { label: string; href: string } }[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);

  const click = (k: number) => {
    // o encaixe da página (snap) reencaixaria a seção quando a altura muda, dando um salto: pausa antes de mudar
    holdSnap();
    const list = ref.current;
    const rows = list ? (Array.from(list.children) as HTMLElement[]) : [];
    const body = (i: number) => (rows[i]?.querySelector("[data-a]") as HTMLElement | null)?.scrollHeight ?? 0;
    const next = open === k ? null : k;
    // tamanho final (a animação ainda vai acontecer): o que abre ganha a resposta; o que estava aberto perde a dele
    const gain = next === null ? 0 : body(next);
    const lose = open === null ? 0 : body(open);
    const after = {
      block: gain - lose,
      itemTop: open !== null && open < k ? -lose : 0,
      item: next === k ? gain : -lose,
    };
    setOpen(next);
    centerBlock(list?.closest("section") ?? list, rows[k] ?? null, after);
  };

  return (
    <div ref={ref} className={`grid gap-[10px] ${className}`}>
      {items.map((f, k) => {
        const on = open === k;
        return (
          <div key={f.q} className="rounded-[16px] bg-[#f4f7fb] px-[clamp(20px,2.2vw,32px)]">
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`${id}-${k}`} onClick={() => click(k)} className="flex w-full cursor-pointer items-center justify-between gap-[16px] py-[clamp(16px,1.6vw,22px)] text-left font-heavy text-[clamp(16px,1.3vw,19px)] leading-[1.3] text-v-ink">
                {f.q}
                <span className={`shrink-0 text-azul transition-transform motion-reduce:transition-none ${on ? "rotate-45" : ""}`} style={{ transitionDuration: `${MS}ms` }}><Icon name="plus" size={22} /></span>
              </button>
            </h3>
            {/* altura animada: a linha da grade vai de 0 ao tamanho da resposta */}
            <div id={`${id}-${k}`} role="region" className="grid transition-[grid-template-rows] ease-in-out motion-reduce:transition-none" style={{ gridTemplateRows: on ? "1fr" : "0fr", transitionDuration: `${MS}ms` }}>
              <div data-a className="min-h-0 overflow-hidden" aria-hidden={!on}>
                <div className="pb-[clamp(16px,1.6vw,22px)]">
                  <p className="max-w-[860px] text-[15px] leading-[1.6] text-v-text">{f.a}</p>
                  {f.link && <a href={f.link.href} tabIndex={on ? undefined : -1} className="press mt-[12px] inline-block font-heavy text-[15px] leading-[1.4] text-azul underline-offset-4 hover:underline">{f.link.label}</a>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
