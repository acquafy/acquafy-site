"use client";

import { useEffect, useRef, useState } from "react";
import { centerBlock } from "@/lib/align-top";
import { tx } from "@/lib/i18n";
import { useSwipe, useTabInView } from "@/lib/use-swipe";
import { useT } from "./LangProvider";

// Portal Acquafy de verdade (capturas do sistema no computador, 1440 × 900): as telas passam sozinhas e o menu
// lateral da própria tela é clicável (áreas sobre cada item). Ao clicar, a troca automática para.
const SCREENS = [
  { id: "home", label: tx("Home"), y: 215 },
  { id: "dashboard", label: tx("Dashboard"), y: 303 },
  { id: "purificadores", label: tx("Meus Purificadores"), y: 391 },
  { id: "extrato", label: tx("Extrato Financeiro"), y: 479 },
  { id: "calendario", label: tx("Calendário de Repasses"), y: 567 },
  { id: "documentos", label: tx("Documentos"), y: 655 },
];
const H = 1800, ITEM = 84; // altura da captura e de cada item do menu (px da captura)

export default function SystemDemo({ ms = 4200 }: { ms?: number }) {
  const T = useT();
  const [k, setK] = useState(1);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  useSwipe(screen, (d) => { setAuto(false); setK((i) => (i + d + SCREENS.length) % SCREENS.length); });
  useTabInView(tabs, k);

  // só começa a trocar quando aparece na tela
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || hover || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setK((i) => (i + 1) % SCREENS.length), ms);
    return () => clearTimeout(t);
  }, [k, auto, hover, seen, ms]);

  // ao trocar de tela, o bloco inteiro (fundo azul claro + tela + abas) fica no centro da janela, sem o encaixe puxar para o título
  const go = (i: number) => { setAuto(false); setK(i); centerBlock(box.current?.parentElement ?? null, null); };

  // a tela do portal (16:10) + as abas (quebram em duas linhas, sem cortar) cabem na altura da janela, abaixo do menu: a largura acompanha a altura da tela
  return (
    <div ref={box} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="mx-auto w-full max-w-[min(1040px,calc((100svh-280px)*1.6))]">
      <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_24px_60px_-28px_rgba(11,29,74,.35)]">
        <div ref={screen} className="relative aspect-[16/10] w-full">
          {SCREENS.map((s, i) => (
            <img key={s.id} alt={i === k ? T("Portal Acquafy: {tela}").replace("{tela}", T(s.label)) : ""} aria-hidden={i !== k} src={T(`/site/sistema/desk-${s.id}.webp`)} loading={i === 1 ? undefined : "lazy"}
              className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${i === k ? "translate-y-0 opacity-100" : "translate-y-[10px] opacity-0"}`} />
          ))}
          {/* menu lateral clicável, sobre os itens da própria tela */}
          {SCREENS.map((s, i) => (
            <button key={s.id} type="button" aria-label={T(s.label)} aria-pressed={i === k} onClick={() => go(i)}
              className="absolute left-[1%] w-[18%] rounded-[6px] transition-colors hover:bg-azul/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-azul"
              style={{ top: `${((s.y - ITEM / 2) / H) * 100}%`, height: `${(ITEM / H) * 100}%` }} />
          ))}
        </div>
      </div>
      {/* abas embaixo: mostram a tela da vez e o tempo até a próxima */}
      <div ref={tabs} role="tablist" aria-label={T("Telas do portal")} className="mt-[16px] flex flex-wrap justify-center gap-[6px] max-sm:no-scrollbar max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto">
        {SCREENS.map((s, i) => (
          <button key={s.id} type="button" role="tab" aria-selected={i === k} onClick={() => go(i)}
            className={`relative shrink-0 overflow-hidden whitespace-nowrap rounded-full px-[14px] py-[7px] font-heavy text-[14px] transition-colors ${i === k ? "bg-white text-v-ink" : "text-v-text hover:text-v-ink"}`}>
            {T(s.label)}
            {i === k && auto && !hover && seen && (
              <span key={k} aria-hidden className="absolute inset-x-[14px] bottom-[3px] h-[2px] origin-left rounded-full bg-azul motion-reduce:hidden" style={{ animation: `demo-bar ${ms}ms linear forwards` }} />
            )}
          </button>
        ))}
      </div>
      <style>{`@keyframes demo-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </div>
  );
}
