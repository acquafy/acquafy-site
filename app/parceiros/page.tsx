import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import ParceirosScene from "@/components/v2/ParceirosScene";
import Icon from "@/components/v2/Icon";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Feature, Head, Numbers, Split, Steps, sec } from "@/components/v2/InfoBlocks";
import WheelRow from "@/components/v2/WheelRow";
import A from "@/components/v2/A";
import { LineCards, MediaCards, PlatinumCards } from "@/components/v2/HomeDoc";
import AppShowcase from "@/components/v2/AppShowcase";
import { PARCEIROS } from "@/lib/page-parceiros";

// Programa de Parceria Global no padrão da página de modelo da Tesla (blocos de InfoBlocks).
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Programa de Parceria Global — Acquafy"), description: T("Três níveis para crescer com a Acquafy em escala global: Silver, Gold e Platinum."), path: "/parceiros", og: "home" });
}

// cartão cinza-azulado sobre página branca: sem contorno
const tile = "rounded-[16px] bg-[#f4f7fb]";
const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";
const link = "inline-flex items-center gap-[6px] font-heavy text-[16px] text-azul hover:underline";
const h3 = "font-heavy text-[clamp(22px,2vw,30px)] leading-[1.15] text-v-ink";
// cartões de produto da Home em tamanho menor: 3 por vez no computador (na Home são 2)
const card = "w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[calc((min(100vw,1440px)-80px-48px)/3)]";

export default async function Parceiros() {
  const T = await getT();
  const P = T(PARCEIROS);
  const pr = P.products;
  return (
    <Page>
      <Hero slides={P.slides} label={T("Programa de Parceria Global")} art={<ParceirosScene className="size-full" />} />

      {/* 1 · Modelos de parceria: 3 cartões grandes lado a lado */}
      <section id="modelos" aria-labelledby="pa-tiers" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="pa-tiers" title={P.tiers.title} accent={P.tiers.accent} text={P.tiers.text} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] lg:grid-cols-3">
          {P.tiers.items.map((t) => (
            // estrutura dos cartões do site atual: selo + nome numa linha, itens num bloco branco que ocupa a altura toda
            // (os três cartões com a mesma altura, itens distribuídos), frase do nível embaixo e o botão
            <li key={t.key} className={`${tile} flex flex-col gap-[clamp(16px,1.6vw,24px)] p-[clamp(18px,1.8vw,28px)]`}>
              <div className="flex items-center gap-[16px] px-[clamp(4px,0.8vw,12px)]">
                <img alt="" src={t.medal} loading="lazy" className="size-[clamp(56px,4.6vw,68px)] shrink-0 object-contain" />
                <h3 className="font-heavy text-[clamp(26px,2.2vw,34px)] leading-[1.1] tracking-[-0.01em] text-v-ink">{t.name}</h3>
              </div>
              <ul className="flex flex-1 flex-col justify-between gap-[20px] rounded-[12px] bg-white p-[clamp(16px,1.6vw,24px)]">
                {t.rows.map((r) => (
                  <li key={r.label} className="flex items-center gap-[16px]">
                    <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-[#eef3fd] text-azul"><Icon name={r.icon} size={26} /></span>
                    <span className="text-[15px] leading-[1.45] text-v-text">
                      <span className="mb-[4px] block font-heavy text-[17px] text-v-ink">{r.label}</span>
                      {r.value}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-center font-heavy text-[16px] leading-[1.4] text-azul">{t.footer}</p>
              <A href={P.cta.secondary.href} className={`${btnBlue} w-full`}>{t.cta}<Icon name="arrow" size={18} stroke={2} /></A>
            </li>
          ))}
        </ul>
      </section>

      {/* 2 · Números do programa */}
      <Numbers id="pa-num" stats={P.numbers} dark />

      {/* 3 · Por que ser parceiro (6 cartões = 3 × 2) */}
      <Feature id="pa-why" title={P.why.title} accent={P.why.accent} items={P.why.items} cols={3} />

      {/* 4 · Produtos para cada modelo: os cartões com foto da Home, um bloco por linha */}
      <section aria-labelledby="pa-prod" className={sec}>
        {/* rolando para baixo, os cartões passam para o lado (WheelRow) */}
        <WheelRow
          head={
            <div className={wrap}>
              <Head id="pa-prod" title={pr.title} accent={pr.accent} />
              <div className="mt-[clamp(20px,2.4vw,32px)] flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[10px]">
                <div>
                  <h3 className={h3}>{pr.neo.title}</h3>
                  <p className="mt-[6px] text-[16px] leading-[1.5] text-v-text">{pr.neo.text}</p>
                </div>
                <div className="flex flex-wrap gap-[20px]">
                  {pr.neo.links.map((l) => (
                    <A key={l.href} href={l.href} className={link}>{l.label}<Icon name="arrow" size={16} /></A>
                  ))}
                </div>
              </div>
            </div>
          }
          className="no-scrollbar mx-auto mt-[clamp(20px,2.4vw,32px)] flex max-w-[1440px] snap-x snap-mandatory gap-[clamp(12px,1.6vw,24px)] overflow-x-auto px-[clamp(16px,3vw,40px)] pb-[8px] [scroll-padding-inline:clamp(16px,3vw,40px)]"
        >
          {/* os mesmos cartões com foto da Home (Essentials e Professional), sem preço e botões */}
          <LineCards line="essentials" bare item={card} />
          <LineCards line="professional" bare item={card} />
        </WheelRow>
      </section>

      {/* Linha Platinum: os mesmos cartões com foto da Home */}
      <section aria-labelledby="pa-plat" className="pt-[clamp(40px,5vw,72px)]">
        <WheelRow
          head={
            <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[10px]`}>
              <div>
                <h3 id="pa-plat" className={h3}>{pr.platinum.title}</h3>
                <p className="mt-[6px] text-[16px] leading-[1.5] text-v-text">{pr.platinum.text}</p>
              </div>
              <A href={pr.platinum.link.href} className={link}>{pr.platinum.link.label}<Icon name="arrow" size={16} /></A>
            </div>
          }
          className="no-scrollbar mx-auto mt-[clamp(20px,2.4vw,32px)] flex max-w-[1440px] snap-x snap-mandatory gap-[clamp(12px,1.6vw,24px)] overflow-x-auto px-[clamp(16px,3vw,40px)] pb-[8px] [scroll-padding-inline:clamp(16px,3vw,40px)]"
        >
          <PlatinumCards bare item={card} />
        </WheelRow>
      </section>

      {/* Neo Media: os mesmos blocos com foto (fotos do Neo Media nos locais, da Home) */}
      <section aria-labelledby="pa-media" className="pt-[clamp(40px,5vw,72px)]">
        <WheelRow
          head={
            <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[10px]`}>
              <div>
                <h3 id="pa-media" className={h3}>{pr.media.title}</h3>
                <p className="mt-[6px] text-[16px] leading-[1.5] text-v-text">{pr.media.text}</p>
              </div>
              <A href={pr.media.link.href} className={link}>{pr.media.link.label}<Icon name="arrow" size={16} /></A>
            </div>
          }
          className="no-scrollbar mx-auto mt-[clamp(20px,2.4vw,32px)] flex max-w-[1440px] snap-x snap-mandatory gap-[clamp(12px,1.6vw,24px)] overflow-x-auto px-[clamp(16px,3vw,40px)] pb-[8px] [scroll-padding-inline:clamp(16px,3vw,40px)]"
        >
          <MediaCards item={card} />
        </WheelRow>
      </section>

      {/* 5 · Como funciona */}
      <Steps id="pa-how" title={P.how.title} accent={P.how.accent} steps={P.how.steps} />

      {/* 6 · Operação global: blocos de complemento + celular à esquerda e a lista à direita (estrutura da tela 07 da Home) */}
      <section id="pa-ops" aria-labelledby="pa-ops-t" className={`${wrap} ${sec} grid scroll-mt-[80px] items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]`}>
        <AppShowcase
          modules={P.ops.modules}
          shots={P.ops.shots}
          head={<h2 id="pa-ops-t" className="font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em] text-v-ink">{P.ops.title} <span className="text-azul">{P.ops.accent}</span></h2>}
          actions={null}
        />
      </section>

      {/* folga antes do fecho, no ritmo dos blocos */}
      <div className="pt-[clamp(28px,3.6vw,64px)]" />
      <CtaBand {...P.cta} icon="handshake" />
    </Page>
  );
}
