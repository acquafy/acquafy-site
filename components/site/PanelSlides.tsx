"use client";

import { useEffect, useRef, useState } from "react";
import { useSwipe } from "@/lib/use-swipe";

// Telas do painel em sequência, como no site atual (components/LinhaPremium.tsx → PanelSlideshow):
// clique na tela passa para a próxima, as bolinhas escolhem uma, e o botão de tela cheia abre a tela grande com setas.
export default function PanelSlides({ srcs, alt, className = "" }: { srcs: string[]; alt: string; className?: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const n = srcs.length;
  const next = () => setI((k) => (k + 1) % n);
  const prev = () => setI((k) => (k - 1 + n) % n);
  const box = useRef<HTMLDivElement>(null);
  useSwipe(box, (d) => (d > 0 ? next() : prev()));

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const arrow = (dir: "l" | "r", on: () => void, cls = "") => (
    <button type="button" aria-label={dir === "l" ? "Tela anterior" : "Próxima tela"} onClick={on} className={`t-arrow grid ${cls}`}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={dir === "l" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} /></svg>
    </button>
  );

  return (
    <div ref={box} className={`flex flex-col items-center gap-[12px] ${className}`}>
      <div className="relative h-full min-h-0">
        <button
          type="button"
          onClick={next}
          aria-label={`${alt}: tela ${i + 1} de ${n}. Próxima tela`}
          className="block h-full overflow-hidden rounded-[14px] bg-black p-[1.2%] shadow-[0_12px_32px_rgba(10,20,60,.18)]"
          style={{ aspectRatio: "3249/5308" }}
        >
          {srcs.map((s, k) => (
            <img key={s} alt="" src={s} loading={k === 0 ? "eager" : "lazy"} className={`size-full rounded-[11px] object-cover ${k === i ? "block" : "hidden"}`} />
          ))}
        </button>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ver em tela cheia"
          className="absolute right-[8px] top-[8px] grid size-[32px] place-items-center rounded-[4px] bg-white/90 text-t-title shadow-sm hover:bg-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M1 5V1h4M9 1h4v4M13 9v4H9M5 13H1V9" /></svg>
        </button>
      </div>
      <div role="tablist" aria-label="Telas" className="flex shrink-0 flex-wrap justify-center gap-[10px]">
        {srcs.map((s, k) => (
          <button key={s} type="button" role="tab" aria-selected={k === i} aria-label={`Tela ${k + 1}`} onClick={() => setI(k)} className={`size-[8px] rounded-full transition-colors ${k === i ? "bg-t-title" : "bg-black/20"}`} />
        ))}
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-[24px]" onClick={() => setOpen(false)}>
          <div className="flex h-full max-h-[92vh] items-center gap-[16px]" onClick={(e) => e.stopPropagation()}>
            {arrow("l", prev)}
            <img alt={`${alt}: tela ${i + 1} de ${n}`} src={srcs[i]} className="h-full max-w-[70vw] rounded-[12px] object-contain" />
            {arrow("r", next)}
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fechar" className="absolute right-[24px] top-[24px] grid size-[40px] place-items-center rounded-[4px] bg-white text-t-title">
            <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 2l10 10M12 2 2 12" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
