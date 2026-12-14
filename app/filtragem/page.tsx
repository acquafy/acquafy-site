import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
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
  return pageMeta({ title: T("Filtragem — Acquafy"), description: T("Performance, qualidade e proteção para cada gota. Os filtros Acquafy: quatro estágios, com Ultrafiltração (UFF) ou Osmose Reversa (ROF) conforme o modelo."), path: "/filtragem", og: "filtragem" });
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
  const q = F.quality;
  const ph = q.ph;
  const pos = (v: number) => `${((v - ph.marks[0]) / (ph.marks[ph.marks.length - 1] - ph.marks[0])) * 100}%`;
  return (
    <Page>
      <Hero slides={F.slides} strip={F.strip} label={T("Filtros Acquafy")} />

      <section id="estagios" aria-labelledby="f-st" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <FilterStages stages={T(T09.stages)} head={<><h2 id="f-st" className={h2}>{F.stages.title}</h2><p className={lead}>{F.stages.text}</p></>} />
      </section>

      {/* As duas linhas de filtros: os 4 estágios em ordem e os modelos de cada uma */}
      <section id="linhas" aria-labelledby="f-lin" className={`${wrap} ${sec} scroll-mt-[80px]`}>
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
              <ul className="mt-[8px] flex flex-wrap gap-[8px]">
                {byCode[l.code].map((m) => (
                  <li key={m.id} className={`rounded-full px-[12px] py-[5px] text-[14px] ${k ? "bg-white/12 text-white" : "bg-white text-v-ink"}`}>{T(m.name)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* Qualidade da água: benefícios, água rica em hidrogênio e a escala de pH */}
      <section id="qualidade" aria-labelledby="f-q" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="f-q" title={q.title} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] sm:grid-cols-2 lg:grid-cols-5">
          {q.items.map((t) => (
            <li key={t.title} className={`${tile} p-[clamp(20px,2vw,28px)]`}>
              <span className="text-azul"><Icon name={t.icon} size={32} stroke={1.3} /></span>
              <p className="mt-[14px] font-heavy text-[17px] leading-[1.3] text-v-ink">{t.title}</p>
              <p className="mt-[6px] text-[14px] leading-[1.5] text-v-text">{t.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-[clamp(12px,1.6vw,24px)] grid gap-[clamp(12px,1.6vw,24px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          {/* ícone e título na mesma linha; os 3 pontos em faixas que dividem a altura do bloco (acompanha a escala de pH ao lado) */}
          <div className={`${dark} flex flex-col rounded-[16px] p-[clamp(24px,3vw,40px)]`}>
            <div className="flex items-center gap-[14px]">
              <span className="text-[#8fb4ff]"><Icon name="h2" size={36} stroke={1.3} /></span>
              <p className="font-heavy text-[clamp(20px,1.8vw,26px)] leading-[1.2]">{q.h2.title}</p>
            </div>
            <ul className="mt-[clamp(18px,2vw,24px)] grid flex-1 auto-rows-fr gap-[10px]">
              {q.h2.points.map((x) => (
                <li key={x} className="flex items-center gap-[12px] rounded-[12px] bg-white/10 px-[18px] py-[14px] font-heavy text-[clamp(15px,1.2vw,17px)] leading-[1.35]">
                  <span className="shrink-0 text-[#8fb4ff]"><Icon name="check" size={22} /></span>{x}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${tile} p-[clamp(24px,3vw,40px)]`}>
            <p className="font-heavy text-[clamp(18px,1.5vw,22px)] text-v-ink">{ph.title}</p>
            {/* régua: ácido (laranja) → neutro (verde) → alcalino (azul) */}
            <div className="relative mt-[clamp(56px,5vw,72px)]">
              {ph.refs.map((r, i) => (
                <span key={r.name} className="absolute bottom-[calc(100%+10px)] -translate-x-1/2 whitespace-nowrap rounded-full px-[10px] py-[3px] font-heavy text-[13px] text-white" style={{ left: pos(r.value), background: i ? "#0233c3" : "#e0762b" }}>{r.label}</span>
              ))}
              <div className="h-[14px] rounded-full bg-[linear-gradient(90deg,#f0a04b_0%,#f3d34a_30%,#5cc27a_50%,#3aa6e0_75%,#0233c3_100%)]" />
              <div className="mt-[8px] flex justify-between text-[13px] text-v-muted">{ph.marks.map((m) => <span key={m}>{m}</span>)}</div>
              <div className="mt-[2px] flex justify-between text-[13px] font-heavy text-v-ink">{ph.zones.map((z) => <span key={z}>{z}</span>)}</div>
            </div>
            <ul className="mt-[clamp(18px,2vw,26px)] grid gap-[12px] sm:grid-cols-2">
              {ph.refs.map((r, i) => (
                <li key={r.name} className="rounded-[12px] bg-white px-[16px] py-[12px]">
                  <p className="font-heavy text-[15px] text-v-ink">{r.name} <span className={i ? "text-azul" : "text-[#c65f17]"}>{r.label}</span></p>
                  <p className="text-[14px] text-v-muted">{r.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Reposição inteligente */}
      <section id="reposicao" aria-labelledby="f-rep" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="f-rep" title={F.refill.title} text={F.refill.text} />
        {/* cartões à esquerda (2 colunas) e, ao lado, o celular com a tela de filtros do app Acquafy (a mesma da home) */}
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
          {/* o celular (corpo do aparelho, de 2,1% a 92,5% da altura da imagem e 94% da largura) ocupa a altura útil do bloco,
              centralizado; o reflexo embaixo é complemento e pode passar para o respiro */}
          <div className="relative min-h-[460px] overflow-hidden rounded-[16px] bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)] p-[clamp(20px,2.4vw,32px)] [container-type:size]">
            <img alt={T("Filtros no app Acquafy")} src={T("/site/sistema/phone-purificadores.webp")} loading="lazy" style={{ height: "min(calc(100cqh / 0.904), calc(100cqw * 1920 / 1039 / 0.94))", top: "calc(50% - 0.473 * min(calc(100cqh / 0.904), calc(100cqw * 1920 / 1039 / 0.94)))" }} className="absolute left-1/2 aspect-[1039/1920] w-auto max-w-none -translate-x-1/2 drop-shadow-[0_16px_32px_rgba(11,29,74,.25)]" />
          </div>
        </div>
      </section>

      <CtaBand {...F.cta} />
    </Page>
  );
}
