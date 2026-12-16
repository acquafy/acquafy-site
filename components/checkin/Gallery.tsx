"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/v2/LangProvider";
import { TXT } from "@/lib/checkin";
import { useSwipe } from "@/lib/use-swipe";

/** Fotos da versão/cor: setas, bolinhas e zoom (clique amplia; o mouse ou o dedo escolhe a parte; novo clique volta). */
export default function Gallery({ lead, images, name, slide, setSlide, tall, hidden }: { lead?: React.ReactNode; images: string[]; name: string; slide: number; setSlide: (n: number) => void; tall: boolean; hidden: boolean }) {
  const T = useT();
  const X = T(TXT);
  const [zoom, setZoom] = useState(false);
  const [ratio, setRatio] = useState(1); // proporção da primeira foto: em tela estreita é a largura que limita a altura dela (e a do 3D)
  const [origin, setOrigin] = useState("50% 50%");
  const off = lead ? 1 : 0; // com 3D, a primeira vista (0) é o produto girando e as fotos vêm depois
  const n = images.length + off;
  const move = (e: React.PointerEvent) => {
    if (!zoom || slide < off) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  useEffect(() => setZoom(false), [slide]);
  const box = useRef<HTMLDivElement>(null);
  useSwipe(box, (d) => setSlide((slide + d + n) % n), zoom || n < 2);
  return (
    <div ref={box} className={`absolute inset-0 transition-opacity duration-500 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}>
      <div
        className={`absolute inset-0 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        style={{ touchAction: zoom ? "none" : "pan-y" }}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={(e) => e.pointerType === "mouse" && setZoom(false)}
        onClick={(e) => {
          if (slide < off) return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setZoom((z) => !z);
        }}
      >
        {images.map((src, k) => (
          <img
            key={src}
            alt={k + off === slide ? T("{nome} · {k} de {n}").replace("{nome}", name).replace("{k}", String(k + off + 1)).replace("{n}", String(n)) : ""}
            aria-hidden={k + off !== slide}
            src={src}
            ref={(el) => { if (k === 0 && el?.naturalHeight) setRatio(el.naturalWidth / el.naturalHeight); }}
            onLoad={(e) => k === 0 && setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
            loading={k === 0 ? "eager" : "lazy"}
            style={{ transformOrigin: origin }}
            className={`absolute inset-0 m-auto size-full object-contain p-[clamp(16px,4vw,48px)] transition-[opacity,transform] duration-500 ${tall ? "" : "min-[900px]:max-h-[640px]"} ${k + off === slide ? "opacity-100" : "opacity-0"} ${k + off === slide && zoom ? (tall ? "scale-[4]" : "scale-[2.5]") : "scale-100"}`}
          />
        ))}
      </div>
      {lead && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${slide === 0 ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={slide !== 0}>
          {/* o 3D ocupa a mesma altura das fotos: o quadro é o delas; a folga de 20% é para a sombra e o giro (fill = 1/1,2 no 3D) */}
          <div className={`pointer-events-none absolute inset-0 m-auto p-[clamp(16px,4vw,48px)] ${tall ? "" : "min-[900px]:max-h-[640px]"}`}>
            <div className="flex size-full items-center [container-type:size]">
              <div className={`w-full shrink-0 ${slide === 0 ? "pointer-events-auto" : ""}`} style={{ height: `calc(min(100cqh, 100cqw / ${ratio}) * 1.2)` }}>{lead}</div>
            </div>
          </div>
        </div>
      )}
      {n > 1 && (
        <>
          <button type="button" aria-label={X.imgPrev} onClick={() => setSlide((slide - 1 + n) % n)} className="left-[16px] absolute top-1/2 grid size-[40px] -translate-y-1/2 place-items-center rounded-full border border-v-line bg-white text-v-ink shadow-[0_4px_14px_rgba(11,29,74,.08)] hover:border-v-ink">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" aria-label={X.imgNext} onClick={() => setSlide((slide + 1) % n)} className="right-[16px] absolute top-1/2 grid size-[40px] -translate-y-1/2 place-items-center rounded-full border border-v-line bg-white text-v-ink shadow-[0_4px_14px_rgba(11,29,74,.08)] hover:border-v-ink">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5" /></svg>
          </button>
          <div role="tablist" aria-label={T("Fotos")} className="absolute inset-x-0 bottom-[16px] flex justify-center">
            {Array.from({ length: n }, (_, k) => (
              <button key={k} type="button" role="tab" aria-selected={k === slide} aria-label={lead && k === 0 ? T("Produto em 3D") : T("Foto {n}").replace("{n}", String(k - off + 1))} onClick={() => setSlide(k)} className="-my-[8px] grid h-[24px] w-[18px] place-items-center rounded-full">
                <span aria-hidden className={`size-[8px] rounded-full transition-colors ${k === slide ? "bg-v-ink" : "bg-v-ink/20"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
