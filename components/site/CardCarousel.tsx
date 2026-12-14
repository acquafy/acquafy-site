"use client";

import { useCallback, useRef, useState } from "react";
import type { Cta, Tone } from "@/lib/home";
import { model3d } from "@/lib/models3d";
import Product3D from "./Product3D";

// Padrão Tesla, blocos 3 e 6: cartões largos (1024 × 580 em 1440), o próximo aparece cortado.
// Em cada cartão: categoria no alto, nome grande embaixo, uma linha (preço ou benefício) e 2 botões de 160.
export type Card = {
  id: string;
  eyebrow: string;
  title: string;
  line: string;
  /** Linha de preço fica sublinhada, como "Lease From $439/mo". */
  underline?: boolean;
  primary: Cta;
  secondary?: Cta;
  /** Fundo limpo do cartão. */
  bg?: string;
  /** Recortes do produto, lado a lado, na área livre do cartão (à direita no desktop, em cima no celular).
   *  O texto fica na outra área: imagem e texto nunca se sobrepõem. */
  cutouts?: string[];
  /** Foto que ocupa o cartão todo, com texto branco por cima (não usada por enquanto). */
  photo?: string;
  tone?: Tone;
};

export default function CardCarousel({ cards, label }: { cards: Card[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  const items = () => Array.from(track.current?.querySelectorAll<HTMLElement>("[data-card]") ?? []);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft + parseFloat(getComputedStyle(el).paddingLeft || "0");
    let best = 0;
    let dist = Infinity;
    items().forEach((c, k) => {
      const d = Math.abs(c.offsetLeft - start);
      if (d < dist) {
        dist = d;
        best = k;
      }
    });
    setIdx(best);
  }, []);

  const go = (k: number) => {
    const el = track.current;
    const list = items();
    const c = list[Math.max(0, Math.min(list.length - 1, k))];
    if (el && c) el.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft || "0"), behavior: "smooth" });
  };

  const pad = "p-[clamp(20px,2.78vw,40px)]";

  return (
    <section aria-roledescription="carrossel" aria-label={label} className="py-[clamp(12px,1.67vw,24px)]">
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar t-gutter flex snap-x snap-mandatory gap-[clamp(12px,1.67vw,24px)] overflow-x-auto [scroll-padding-inline:clamp(16px,3.333vw,48px)]"
        >
          {cards.map((c) => {
            const dark = c.tone === "dark";
            const ink = dark ? "text-white" : "text-t-title";
            return (
              <article
                key={c.id}
                data-card
                className={`relative aspect-[4/5] w-[min(86vw,calc((100svh-152px)*0.8))] shrink-0 snap-start overflow-hidden rounded-[8px] bg-t-card sm:aspect-[1024/580] sm:w-[min(71.1vw,calc((100svh-152px)*1.7655))] ${ink}`}
              >
                {c.photo ? (
                  <img alt="" src={c.photo} loading="lazy" className="absolute inset-0 size-full object-cover" />
                ) : (
                  <>
                    {c.bg && <img alt="" src={c.bg} loading="lazy" className="absolute inset-0 size-full object-cover" />}
                    {c.cutouts && (
                      <div className="absolute inset-x-[7%] top-[13%] flex h-[42%] items-center justify-center gap-[3%] sm:inset-x-auto sm:right-[5%] sm:top-[9%] sm:h-[82%] sm:w-[50%]">
                        {c.cutouts.map((src) => {
                          const m = c.cutouts!.length === 1 ? model3d(src) : undefined;
                          return m ? (
                            <Product3D key={src} model={m} fallback={src} alt={c.title} className="h-full min-w-0 flex-1 basis-0" />
                          ) : (
                            <img key={src} alt={c.cutouts!.length === 1 ? c.title : ""} src={src} loading="lazy" className="h-full min-w-0 flex-1 basis-0 object-contain" />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
                {dark && (
                  <>
                    <div className="absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-black/45 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black/70 to-transparent" />
                  </>
                )}

                <p className={`absolute left-0 top-0 font-heavy text-[14px] leading-[20px] ${pad}`}>{c.eyebrow}</p>

                <div className={`absolute inset-x-0 bottom-0 ${pad}`}>
                  <h3 className="font-heavy text-[clamp(28px,3.34vw,48px)] leading-[1.17]">{c.title}</h3>
                  <p className={`mt-[2px] max-w-[32ch] text-[14px] leading-[20px] sm:text-[17px] sm:leading-[24px] ${c.underline ? "underline underline-offset-4" : ""} ${dark ? "text-white/95" : "text-t-text"}`}>
                    {c.line}
                  </p>
                  <div className="mt-[20px] flex gap-[12px]">
                    <a href={c.primary.href} className="t-btn t-btn-blue flex-1 sm:w-[160px] sm:flex-none">{c.primary.label}</a>
                    {c.secondary && <a href={c.secondary.href} className="t-btn t-btn-white flex-1 sm:w-[160px] sm:flex-none">{c.secondary.label}</a>}
                  </div>
                </div>
              </article>
            );
          })}
          <div aria-hidden className="w-px shrink-0" />
        </div>

        {idx > 0 && (
          <button type="button" aria-label="Anterior" onClick={() => go(idx - 1)} className="t-arrow absolute left-[clamp(16px,3.333vw,48px)] top-1/2 hidden -translate-y-1/2 md:grid">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>
          </button>
        )}
        {idx < cards.length - 1 && (
          <button type="button" aria-label="Próximo" onClick={() => go(idx + 1)} className="t-arrow absolute right-[clamp(16px,3.333vw,48px)] top-1/2 hidden -translate-y-1/2 md:grid">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        )}
      </div>

      <div role="tablist" aria-label={label} className="mt-[16px] flex items-center justify-center gap-[10px]">
        {cards.map((c, k) => (
          <button key={c.id} type="button" role="tab" aria-selected={k === idx} aria-label={c.title} onClick={() => go(k)} className={`size-[8px] rounded-full transition-colors ${k === idx ? "bg-t-title" : "bg-black/20"}`} />
        ))}
      </div>
    </section>
  );
}
