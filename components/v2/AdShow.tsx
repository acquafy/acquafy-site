"use client";

import { useEffect, useState } from "react";
import type React from "react";
import { useT } from "./LangProvider";
import MediaAd, { isAd } from "./MediaAd";
import ScreenSlides, { type Quad } from "./ScreenSlides";

// Foto do Neo Media aproximada na tela, com os anúncios trocando sozinhos dentro da área da tela (a parte branca da foto).
// `rect` = posição da tela na foto (frações da largura e da altura). Mesma lógica do PanelShow: a foto e a tela andam juntas,
// numa caixa com a proporção da foto que cobre o espaço (como object-cover) em qualquer formato.
export type AdRect = { ratio: number; x: number; y: number; w: number; h: number; quad?: Quad }; // quad = tela em perspectiva (cantos)
const STEP_MS = 2200;

export default function AdShow({ img, rect, ads, alt }: { img: string; rect: AdRect; ads: string[]; alt: string }) {
  const T = useT();
  const n = ads.length;
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false); // com o mouse em cima, o anúncio atual fica parado
  useEffect(() => {
    if (hold || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), STEP_MS);
    return () => clearInterval(t);
  }, [n, hold]);

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ aspectRatio: rect.ratio, width: `max(100cqw, ${rect.ratio * 100}cqh)` }}>
        <img alt={T(alt)} src={img} className="absolute inset-0 size-full" />
        {rect.quad ? <ScreenSlides srcs={ads} quad={rect.quad} index={i} /> : (
        <div className="absolute overflow-hidden bg-black" style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%` }}>
          {/* todos montados, um sobre o outro: a troca é só de opacidade (montar a cada troca deixava um quadro preto) */}
          {ads.map((src, k) => isAd(src)
            ? <MediaAd key={src} id={src} className={`absolute inset-0 size-full transition-opacity duration-700 ${k === i % n ? "opacity-100" : "opacity-0"}`} />
            : <img key={src} alt="" aria-hidden src={src} decoding="sync" className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${k === i % n ? "opacity-100" : "opacity-0"}`} />)}
        </div>
        )}
      </div>
    </div>
  );
}

/** Foto posicionada por fora (ex.: cartões de locais enquadrados pelo produto) com os anúncios trocando na tela em perspectiva. */
// `start` = anúncio inicial: cartões lado a lado começam em anúncios diferentes, para nunca mostrar o mesmo ao mesmo tempo.
export function FramedAds({ img, quad, ads, style, alt, start = 0 }: { img: string; quad: Quad; ads: string[]; style: React.CSSProperties; alt: string; start?: number }) {
  const T = useT();
  const [i, setI] = useState(start);
  useEffect(() => {
    if (ads.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => k + 1), STEP_MS);
    return () => clearInterval(t);
  }, [ads.length]);
  return (
    <div className="absolute" style={style}>
      <img alt={T(alt)} src={img} loading="lazy" className="absolute inset-0 size-full" />
      <ScreenSlides srcs={ads} quad={quad} index={i} />
    </div>
  );
}
