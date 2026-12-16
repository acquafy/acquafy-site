import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import WaterQuality from "@/components/v2/WaterQuality";
import FilterStages from "@/components/v2/FilterStages";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Head, sec } from "@/components/v2/InfoBlocks";
import { T09 } from "@/lib/home-doc";
import { LINE_ESSENTIALS, LINE_PROFESSIONAL, LINE_PLATINUM } from "@/lib/lines-v2";
import { FILTRAGEM } from "@/lib/page-filtragem";

// Filtragem (Descubra): banner com os filtros, os quatro estágios (o mesmo bloco 3D da home), as duas linhas de
// filtros (UFF e ROF, cada uma com os 4 estágios e os modelos que a usam, lidos da ficha de cada modelo), qualidade
// da água com a escala de pH, reposição inteligente e chamada final. Conteúdo da página atual de filtros.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Filtragem — Acquafy"), description: T("Performance, qualidade e proteção para cada gota. Os filtros Acquafy: quatro estágios, com Ultrafiltração (UFF) ou Osmose Reversa (ROF) conforme o modelo."), path: "/filtration", og: "filtragem" });
}

const h2 = "font-heavy text-[clamp(26px,2.8vw,42px)] leading-[1.12] text-v-ink";
const lead = "mt-[10px] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-v-text";
const tile = "rounded-[16px] bg-[#f4f7fb]";
const dark = "bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] text-white";

// modelos de cada linha de filtros, na ordem das linhas (sem repetir)
const all = [...new Map([LINE_ESSENTIALS, LINE_PROFESSIONAL, LINE_PLATINUM].flatMap((l) => l.models.flatMap((g) => g.versions)).map((m) => [m.id, m])).values()];
const byCode: Record<string, typeof all> = { UFF: all.filter((m) => !/RO/.test(m.filtragem)), ROF: all.filter((m) => /RO/.test(m.filtragem)) };

export default async function Filtragem() {
  const T = await getT();
  const F = T(FILTRAGEM);
  return (
    <Page>
      <Hero slides={F.slides} strip={F.strip} label={T("Filtros Acquafy")} />

      <section id="estagios" aria-labelledby="f-st" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <FilterStages stages={T(T09.stages)} head={<><h2 id="f-st" className={h2}>{F.stages.title}</h2><p className={lead}>{F.stages.text}</p></>} />
      </section>

      {/* As duas linhas de filtros: os 4 estágios em ordem e os modelos de cada uma */}
      <section id="lines" aria-labelledby="f-lin" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="f-lin" title={F.lines.title} text={F.lines.text} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] lg:grid-cols-2">
          {F.lines.items.map((l, k) => (
            <li key={l.code} className={`${k ? dark : tile} flex flex-col rounded-[16px] p-[clamp(24px,3vw,44px)]`}>
              <p className={`font-heavy text-[15px] ${k ? "text-[#8fb4ff]" : "text-azul"}`}>{l.name}</p>
              <p className={`mt-[4px] font-heavy text-[clamp(22px,2vw,30px)] leading-[1.15] ${k ? "" : "text-v-ink"}`}>{l.title}</p>
              {/* o que muda entre as duas: os mesmos tópicos nos dois cartões, num bloco branco (sem contorno) */}
              <div className="mt-[clamp(18px,2vw,26px)] rounded-[12px] bg-white px-[clamp(16px,1.6vw,22px)] py-[6px]">
                <dl>
                  {l.compare.map((c) => (
                    <div key={c.k} className="grid gap-[2px] border-b border-v-line py-[12px] last:border-0 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-[16px]">
                      <dt className="font-heavy text-[14px] text-azul">{c.k}</dt>
                      <dd className="text-[15px] leading-[1.5] text-v-ink">{c.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <p className={`mt-[clamp(20px,2vw,28px)] text-[14px] ${k ? "text-white/70" : "text-v-muted"}`}>{T("Modelos")}</p>
              <ul className={`mt-[8px] grid grid-cols-2 gap-[8px] max-sm:[&>li:last-child:nth-child(odd)]:col-span-2 ${byCode[l.code].length % 4 ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
                {byCode[l.code].map((m) => (
                  <li key={m.id} className={`flex min-h-[52px] items-center justify-center text-balance rounded-[10px] px-[10px] py-[6px] text-center text-[14px] leading-[18px] ${k ? "bg-white/10 text-white" : "bg-white text-v-ink"}`}>{T(m.name)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* Qualidade da água: benefícios, água rica em hidrogênio e a escala de pH (também na Home) */}
      <WaterQuality />

      {/* Reposição inteligente */}
      <section id="reposicao" aria-labelledby="f-rep" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="f-rep" title={F.refill.title} text={F.refill.text} />
        {/* cartões à esquerda (2 colunas) e, ao lado, a tela dos filtros no app */}
        <div className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <ul className="grid gap-[clamp(12px,1.6vw,24px)] sm:grid-cols-2">
            {F.refill.items.map((t) => (
              <li key={t.title} className={`${tile} flex items-start gap-[16px] p-[clamp(18px,1.8vw,24px)]`}>
                <span className="shrink-0 text-azul"><Icon name={t.icon} size={32} stroke={1.3} /></span>
                <span>
                  <span className="block font-heavy text-[17px] leading-[1.3] text-v-ink">{t.title}</span>
                  <span className="mt-[4px] block text-[14px] leading-[1.5] text-v-text">{t.text}</span>
                </span>
              </li>
            ))}
          </ul>
          {/* Home do app: o sistema atual não tem tela de filtros. O corpo do aparelho vai de 2,1% a 92,5% da altura da imagem (o resto é reflexo) */}
          <div className="relative overflow-hidden min-h-[560px] rounded-[16px] bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)] lg:min-h-[460px]">
            <img src={T("/site/sistema/phone-home.webp")} alt={T("App Acquafy no celular")} loading="lazy" className="absolute left-1/2 top-[4%] h-[97%] w-auto max-w-none -translate-x-1/2 object-contain" />
          </div>
        </div>
      </section>

      <CtaBand {...F.cta} />
    </Page>
  );
}
