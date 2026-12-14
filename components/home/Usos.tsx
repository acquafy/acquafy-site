"use client";

import { useState } from "react";
import { BtnSolid, Section } from "@/components/ui";
import { ROUTES, brl } from "@/lib/site";

// Estrutura: Figma 185:3844 › 187:2915 "USOS - NORMAL" (título + lista selecionável + foto). Conteúdo: Linha Neo do site atual.
const LINHA = {
  id: "linha-neo",
  titulo: "Conheça a Linha Neo",
  aPartirDe: "a partir de",
  cta: "ENCOMENDAR",
};

// Fundo da área da foto, por linha (Essentials / Premium).
const FUNDO = {
  essentials: "/site/bg-essentials-section.webp",
  premium: "/site/bg-premium-section.webp",
};

// Famílias na ordem do catálogo do site atual — lib/checkin-products.ts › CHECKIN_FAMILIES (sem Acquafy Media):
// titulo = title, descricao = subtitle, slug, modelo = id do 1º variant, premium = isPremium.
// usd = PRODUCT_PRICING_USD[modelo].sales, de lib/products.ts (USD; a conversão para R$ é do brl()).
const FAMILIAS = [
  { slug: "neo-up", titulo: "Neo UP", descricao: "Natural · Filtro UF", modelo: "neo-up", usd: 400, premium: false, imagem: "/img/p/neo-up.webp" },
  { slug: "neo-essentials", titulo: "Neo Compact", descricao: "Multifuncional", modelo: "neo-fit", usd: 500, premium: false, imagem: "/img/p/neo-fit.webp" },
  { slug: "neo-ultra", titulo: "Neo ULTRA", descricao: "Alto Volume", modelo: "neo-ultra", usd: 1000, premium: false, imagem: "/img/p/neo-ultra.webp" },
  { slug: "neo-max", titulo: "Neo MAX", descricao: "Coluna", modelo: "neo-max", usd: 1200, premium: false, imagem: "/img/p/neo-max.webp" },
  { slug: "neo-prestige", titulo: "Neo PRESTIGE", descricao: "Embutido · Osmose Reversa", modelo: "neo-prestige", usd: 1730, premium: true, imagem: "/img/p/neo-prestige.webp" },
  { slug: "neo-prime", titulo: "Neo PRIME", descricao: "Semi-Industrial · Osmose Reversa", modelo: "neo-prime", usd: 1700, premium: true, imagem: "/img/p/neo-prime.webp" },
  { slug: "neo-infinity", titulo: "Neo INFINITY", descricao: 'IPS 15,6" · Osmose Reversa', modelo: "neo-infinity", usd: 1700, premium: true, imagem: "/img/p/neo-infinity.webp" },
];

export default function Usos() {
  const [active, setActive] = useState(0);
  const sel = FAMILIAS[active];

  return (
    // São 7 linhas (o Figma tem 6): a lista define a altura e a área da foto estica junto.
    <Section id={LINHA.id} className="py-[50px]" inner="flex flex-col items-stretch justify-center gap-[40px] overflow-clip lg:flex-row">
      <div className="flex w-full min-w-0 flex-col items-start justify-center gap-[10px] lg:w-auto lg:flex-1">
        <div className="flex min-h-[70px] w-full flex-col items-start pl-[20px]">
          <h2 className="w-full text-[clamp(24px,1.6667vw,32px)] font-bold leading-[normal] text-black">{LINHA.titulo}</h2>
        </div>

        <div className="flex w-full flex-col items-start gap-[10px]">
          {FAMILIAS.map((f, i) => {
            const on = i === active;
            return (
              <button
                key={f.slug}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(i)}
                className={`flex h-[90px] w-full shrink-0 items-end overflow-clip rounded-[8px] border border-[#cbd0d4] px-[20px] pb-[20px] pt-[30px] text-left transition-colors ${
                  on ? "bg-[#f4f4f4] text-black" : "bg-white text-[#999]"
                }`}
              >
                <span className="flex min-w-0 flex-1 flex-col items-start justify-center">
                  <span className="w-full text-[20px] font-bold uppercase leading-[normal]">{f.titulo}</span>
                  <span className="w-full text-[14px] font-normal leading-[normal]">{f.descricao}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative aspect-square w-full shrink-0 overflow-clip rounded-[16px] border border-[#cbd0d4] sm:aspect-[900/690] lg:aspect-auto lg:w-[52.3256%]">
        <img
          alt=""
          src={sel.premium ? FUNDO.premium : FUNDO.essentials}
          className="pointer-events-none absolute inset-0 size-full max-w-none rounded-[16px] object-cover"
        />
        {/* Recorte do produto: sempre inteiro (object-contain), acima da faixa do preço. */}
        <div className="pointer-events-none absolute inset-x-[clamp(20px,2.0834vw,40px)] bottom-[calc(clamp(20px,2.0834vw,40px)_+_90px)] top-[clamp(20px,2.0834vw,40px)]">
          <img key={sel.slug} alt={sel.titulo} src={sel.imagem} className="block size-full max-w-none object-contain" />
        </div>

        <div className="absolute bottom-[clamp(20px,2.0834vw,40px)] left-[clamp(20px,2.0834vw,40px)] flex flex-col items-start gap-[10px]">
          <p className="text-[20px] font-bold leading-[normal] text-base-escura">
            <span className="text-[14px] font-normal">{LINHA.aPartirDe}</span> {brl(sel.usd)}
          </p>
          <BtnSolid href={ROUTES.comprarModelo(sel.slug, sel.modelo)}>{LINHA.cta}</BtnSolid>
        </div>
      </div>
    </Section>
  );
}
