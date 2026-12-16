"use client";

import { useEffect, useRef, useState } from "react";
import { useSwipe } from "@/lib/use-swipe";
import { HERO, type HeroSlide } from "@/lib/home";
import { model3d } from "@/lib/models3d";
import Product3D from "./Product3D";

// Padrão Tesla, bloco 1: banner de largura total; nome no alto, uma linha de oferta, 2 botões de 200;
// setas quadradas nas laterais e bolinhas embaixo.
// O texto e o produto ficam em faixas separadas (coluna): o produto ocupa só o espaço que sobra abaixo dos botões.
export default function HeroCarousel({ slides = HERO, label = "Destaques" }: { slides?: HeroSlide[]; label?: string }) {
  const HERO_ = slides;
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const n = HERO_.length;

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 7000);
    return () => clearInterval(id);
  }, [auto, n]);

  const go = (k: number) => {
    setAuto(false);
    setI(((k % n) + n) % n);
  };
  const box = useRef<HTMLElement>(null);
  useSwipe(box, (d) => go(i + d), n < 2);
  const s = HERO_[i];

  return (
    <section ref={box} aria-roledescription="carrossel" aria-label={label} className="relative flex h-[clamp(540px,73.3vh,760px)] w-full flex-col overflow-hidden bg-t-card">
      {HERO_.map((h, k) => (
        <img key={h.title} alt="" src={h.bg} aria-hidden className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`} />
      ))}

      <div className="relative flex min-h-0 flex-1 flex-col items-center px-[16px] pb-[52px] pt-[clamp(28px,6.5vh,64px)] text-center text-t-title">
        <div key={i} className="t-fade flex w-full flex-col items-center">
          <h1 className="font-heavy text-[clamp(32px,3.34vw,48px)] leading-[1.17]">{s.title}</h1>
          <p className="mt-[4px] text-[clamp(14px,1.2vw,17px)] leading-[1.4] text-t-text">{s.offer}</p>
          <div className="mt-[20px] flex w-full max-w-[424px] justify-center gap-[12px] sm:gap-[24px]">
            <a href={s.primary.href} className="t-btn t-btn-blue flex-1 sm:w-[200px] sm:flex-none">{s.primary.label}</a>
            <a href={s.secondary.href} className="t-btn t-btn-white flex-1 sm:w-[200px] sm:flex-none">{s.secondary.label}</a>
          </div>
        </div>

        {/* Faixa do produto: nunca sobe por baixo do texto */}
        <div className="relative mt-[clamp(16px,3.2vh,32px)] min-h-0 w-full max-w-[1100px] flex-1">
          {HERO_.map((h, k) => {
            const m = model3d(h.cutout);
            const cls = `absolute inset-0 size-full transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`;
            return m ? (
              <div key={h.title} aria-hidden={k !== i} className={cls}>
                <Product3D model={m} fallback={h.cutout} alt={h.title} align="bottom" active={k === i} className="size-full" imgClassName="object-contain object-bottom" />
              </div>
            ) : (
              <img key={h.title} alt={h.title} src={h.cutout} aria-hidden={k !== i} className={`${cls} object-contain object-bottom`} />
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <>
      <button type="button" aria-label="Anterior" onClick={() => go(i - 1)} className="t-arrow absolute left-[clamp(16px,3.333vw,48px)] top-1/2 hidden -translate-y-1/2 md:grid">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>
      </button>
      <button type="button" aria-label="Próximo" onClick={() => go(i + 1)} className="t-arrow absolute right-[clamp(16px,3.333vw,48px)] top-1/2 hidden -translate-y-1/2 md:grid">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5" /></svg>
      </button>

      <div role="tablist" aria-label="Slides" className="absolute inset-x-0 bottom-[20px] flex items-center justify-center gap-[10px]">
        {HERO_.map((h, k) => (
          <button key={h.title} type="button" role="tab" aria-selected={k === i} aria-label={h.title} onClick={() => go(k)} className={`size-[8px] rounded-full transition-colors ${k === i ? "bg-t-title" : "bg-black/25"}`} />
        ))}
      </div>
        </>
      )}
    </section>
  );
}
