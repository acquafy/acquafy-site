"use client";

import { useEffect, useRef, useState } from "react";
import { useSwipe } from "@/lib/use-swipe";
import { BtnOutline, BtnSolid } from "@/components/ui";
import { ROUTES, brl } from "@/lib/site";

// Estrutura: Figma 692:7564 (banner 1920 × 900: texto à esquerda, imagem ao fundo, 2 botões, bolinhas).
// Conteúdo: os dois slides do banner da Home atual.
type Slide = {
  label: string;
  title: string;
  /** Parte do título em destaque (degradê). */
  titleAccent?: string;
  subtitle?: string;
  text: string;
  cta1: { label: string; href: string };
  cta2: { label: string; href: string };
  bg: string;
  bgPosition: string;
  /** Imagem solta à direita, sobre o fundo. */
  art?: { src: string; alt: string };
};

const SLIDES: Slide[] = [
  {
    label: "NOVA FASE GLOBAL",
    title: "Plataforma Inteligente para",
    titleAccent: "Água de Qualidade",
    text: "A Acquafy conecta produtos inteligentes, filtros de alta performance, App + AI, parceiros globais e recorrência para transformar a forma como o mundo consome água.",
    cta1: { label: "CONHEÇA A LINHA NEO", href: ROUTES.linhaNeo },
    cta2: { label: "CONHEÇA NOSSA PLATAFORMA", href: ROUTES.plataforma },
    bg: "/site/bg-slide-1.webp",
    bgPosition: "center",
    art: { src: "/site/image-banner-home.webp", alt: "Plataforma Acquafy no computador e no celular" },
  },
  {
    label: "ACQUAFY WAAS | ÁGUA COMO SERVIÇO",
    title: "Acquafy Neo UP",
    subtitle: "Água de qualidade por compra ou assinatura.",
    text: "Leve água pura, prática e inteligente para sua casa com o modelo Acquafy WaaS. Escolha entre compra imediata ou Lease mensal.",
    cta1: { label: `COMPRA: ${brl(400)}`, href: ROUTES.comprarModelo("neo-up", "neo-up") },
    cta2: { label: `LEASE: ${brl(40)}/MÊS`, href: ROUTES.comprarModelo("neo-up", "neo-up") },
    bg: "/site/banner-campanha-home.webp",
    bgPosition: "30% center",
  },
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 7000);
    return () => clearInterval(id);
  }, [auto]);

  const pick = (k: number) => {
    setAuto(false);
    setI(k);
  };
  const box = useRef<HTMLElement>(null);
  useSwipe(box, (d) => pick((i + d + SLIDES.length) % SLIDES.length));

  return (
    <section ref={box} className="site-gutter relative flex h-[clamp(560px,46.875vw,900px)] w-full flex-col justify-center overflow-hidden py-[clamp(24px,2.6vw,50px)]">
      {SLIDES.map((s, k) => (
        <div key={s.title} aria-hidden={k !== i} className={`absolute inset-0 transition-opacity duration-700 ${k === i ? "opacity-100" : "opacity-0"}`}>
          <img alt="" src={s.bg} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" style={{ objectPosition: s.bgPosition }} />
          {s.art && (
            <div className="site-gutter absolute inset-0 hidden items-center lg:flex">
              <div className="site-container flex justify-end">
                <img alt={s.art.alt} src={s.art.src} className="h-auto w-[min(52%,900px)] object-contain" />
              </div>
            </div>
          )}
        </div>
      ))}

      <div className="site-container relative flex h-full flex-col justify-center gap-[40px]">
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-[clamp(28px,3.2vw,60px)]">
          <div key={i} className="flex max-w-[670px] flex-col gap-[20px] text-base-escura">
            <p className="text-[14px] font-bold tracking-[0.08em] text-azul-base-escuro">{SLIDES[i].label}</p>
            <div className="flex flex-col gap-[10px]">
              <h1 className="text-[clamp(30px,2.5vw,48px)] font-extrabold leading-[1.1]">
                {SLIDES[i].title}
                {SLIDES[i].titleAccent && (
                  <>
                    {" "}
                    <span className="bg-gradient-to-b from-[#23638d] to-[#5754ce] bg-clip-text text-transparent">{SLIDES[i].titleAccent}</span>
                  </>
                )}
              </h1>
              {SLIDES[i].subtitle && <p className="text-[clamp(22px,1.667vw,32px)] font-bold leading-[1.22]">{SLIDES[i].subtitle}</p>}
            </div>
            <p className="text-[clamp(16px,1.15vw,22px)] font-normal leading-[1.4]">{SLIDES[i].text}</p>
          </div>

          <div className="flex flex-wrap items-start gap-[10px]">
            <BtnSolid href={SLIDES[i].cta1.href}>{SLIDES[i].cta1.label}</BtnSolid>
            <BtnOutline href={SLIDES[i].cta2.href}>{SLIDES[i].cta2.label}</BtnOutline>
          </div>
        </div>

        <div className="flex items-center justify-center gap-[15px]" role="tablist" aria-label="Slides">
          {SLIDES.map((s, k) => (
            <button key={s.title} type="button" role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}`} onClick={() => pick(k)} className="block size-[10px]">
              <img alt="" src={k === i ? "/figma/hero/dot-on.svg" : "/figma/hero/dot-off.svg"} width={10} height={10} className="block" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
