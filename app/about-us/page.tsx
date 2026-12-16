import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Head, Cards, Numbers, sec, h2, lead } from "@/components/v2/InfoBlocks";
import { SOBRE } from "@/lib/page-sobre";

// Sobre a Acquafy no padrão Tesla: blocos grandes, um assunto por bloco.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Sobre Nós — Acquafy"), description: T("Conheça a Acquafy: nossa história, missão, valores e o grupo Interfy ao qual pertencemos."), path: "/about-us", og: "sobre" });
}

const tile = "rounded-[16px] bg-[#f4f7fb]"; // cartão cinza, sem contorno

export default async function Sobre() {
  const T = await getT();
  const S = T(SOBRE);
  const a = S.about;
  const g = a.group;
  return (
    <Page>
      <Hero slides={S.slides} strip={S.strip} label={T("Sobre a Acquafy")} />

      {/* Quem Somos: título, frase e o texto em duas colunas */}
      <section aria-labelledby="sb-about" className={`${wrap} ${sec}`}>
        <Head id="sb-about" title={a.title} text={a.lead} />
        {/* cada parágrafo num cartão claro, com ícone (banco do site) e rótulo curto */}
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[12px] md:grid-cols-2">
          {a.paragraphs.map((t, k) => (
            <li key={t} className="flex gap-[16px] rounded-[16px] bg-[#f4f7fb] p-[clamp(18px,2vw,28px)]">
              <span className="grid size-[48px] shrink-0 place-items-center rounded-[12px] bg-white text-azul">
                <Icon name={a.marks[k]?.icon ?? "drop"} size={28} />
              </span>
              <div>
                <p className="font-heavy text-[17px] leading-[1.3] text-v-ink">{a.marks[k]?.label}</p>
                <p className="mt-[6px] text-[16px] leading-[1.6] text-v-text">{t}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Impacto: números grandes em bloco escuro */}
      <Numbers
        id="sb-impact"
        dark
        title={S.impact.title}
        accent={S.impact.accent}
        stats={S.impact.stats.map((st) => ({ value: st.count, label: st.label, text: st.text }))}
        note={S.impact.note}
      />

      {/* Grupo Interfy: bloco azul-claro sem contorno; cartões brancos dentro também sem contorno */}
      <section aria-labelledby="sb-group" className={`${wrap} ${sec}`}>
        <div className="grid items-center gap-[clamp(24px,3vw,56px)] rounded-[16px] bg-[linear-gradient(135deg,#f6f9fe_0%,#e6effc_100%)] p-[clamp(24px,4vw,64px)] lg:grid-cols-2">
          <div>
            <p className="text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{g.prefix}</p>
            <h2 id="sb-group" className="mt-[16px]">
              <img alt={g.name} src={g.logo} className="h-[clamp(48px,4.6vw,68px)] w-auto" />
            </h2>
            <p className={lead}>{g.text}</p>
          </div>
          <ul className="grid gap-[clamp(12px,1.6vw,20px)] sm:grid-cols-2">
            {g.stats.map((st) => (
              <li key={st.title} className="ico-row rounded-[16px] bg-white p-[clamp(20px,2vw,28px)]">
                <span className="text-azul"><Icon name={st.icon} size={36} stroke={1.3} /></span>
                <p className="mt-[16px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{st.title}</p>
                <p className="mt-[6px] text-[15px] leading-[1.5] text-v-text">{st.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Empresas e marcas do grupo: 10 logos em cartões cinza grandes, 5 por fileira */}
      <section aria-labelledby="sb-brands" className={`${wrap} ${sec}`}>
        <Head id="sb-brands" title={S.brands.title} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid grid-cols-2 gap-[clamp(12px,1.6vw,24px)] md:grid-cols-5">
          {S.brands.items.map((b) => (
            <li key={b.name} className={`${tile} grid h-[clamp(120px,11vw,160px)] place-items-center px-[clamp(20px,2.4vw,36px)] py-[24px]`}>
              <img alt={b.name} src={b.img} loading="lazy" className="max-h-full w-full max-w-[190px] object-contain" />
            </li>
          ))}
        </ul>
      </section>

      {/* Valores: 6 cartões grandes (3 × 2) */}
      <section aria-labelledby="sb-values" className={`${wrap} ${sec}`}>
        <Head id="sb-values" title={S.values.title} />
        <Cards items={S.values.items} cols={3} />
      </section>

      {/* História: 5 colunas com anos grandes no computador; lista vertical com linha à esquerda abaixo de 1024 */}
      <section id="story" aria-labelledby="sb-hist" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <h2 id="sb-hist" className={h2}>{S.history.title}</h2>
        <ol className="mt-[clamp(28px,3.4vw,48px)] grid gap-y-[32px] max-lg:border-l-2 max-lg:border-azul/25 max-lg:pl-[24px] lg:grid-cols-5 lg:gap-x-[clamp(16px,2vw,32px)]">
          {S.history.items.map((it) => (
            <li key={it.year} className="relative lg:border-t-2 lg:border-azul/25 lg:pt-[28px]">
              <span aria-hidden className="absolute -left-[31px] top-[12px] size-[12px] rounded-full bg-azul lg:-top-[7px] lg:left-0" />
              <p className="font-heavy text-[clamp(40px,4vw,60px)] leading-[1] tracking-[-0.02em] text-azul">{it.year}</p>
              <p className="mt-[16px] flex items-center gap-[10px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">
                <span className="shrink-0 text-azul"><Icon name={it.icon} size={26} stroke={1.5} /></span>
                {it.title}
              </p>
              <p className="mt-[8px] max-w-[560px] text-[15px] leading-[1.55] text-v-text">{it.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand {...S.cta} />
    </Page>
  );
}
