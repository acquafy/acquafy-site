import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import ProductSlides from "@/components/v2/ProductSlides";
import NetworkMap from "@/components/v2/NetworkMap";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Cards, Head, Split, sec } from "@/components/v2/InfoBlocks";
import { EXPANSAO } from "@/lib/page-expansao";

// Expansão Global no padrão da página de modelo da Tesla: mapa largo com regiões, bloco da rede e pilares.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Expansão Global — Acquafy"), description: T("A Acquafy está construindo a maior rede global de hidratação inteligente, conectando parceiros, tecnologia e oportunidades em todos os continentes."), path: "/expansao-global", og: "expansao-global" });
}

const tile = "rounded-[16px] bg-[#f4f7fb]"; // mesmo cartão cinza dos InfoBlocks, sem contorno

export default async function ExpansaoGlobal() {
  const T = await getT();
  const E = T(EXPANSAO);
  const p = E.presence;
  const i = E.intro;
  return (
    <Page>
      <Hero slides={E.slides} strip={E.stats.map((s) => ({ icon: s.icon, title: `${s.number} ${s.label}`, text: s.text }))} label={T("Expansão Global")} />

      {/* 1 · Presença global: mapa da rede como mídia larga e as 5 regiões em cartões grandes */}
      <section aria-labelledby="eg-presenca" className={`${wrap} ${sec}`}>
        <Head id="eg-presenca" title={p.title} accent={p.accent} text={p.text} />
        <div className="mt-[clamp(24px,3vw,40px)]">
          <NetworkMap />
        </div>
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {p.regions.map((r) => (
            <li key={r.name} className={`${tile} p-[clamp(22px,2.2vw,32px)]`}>
              <p className="flex items-center gap-[12px] font-heavy text-[20px] leading-[1.25] text-v-ink">
                <span className="text-azul"><Icon name="globe" size={28} stroke={1.4} /></span>
                {r.name}
              </p>
              <ul className="mt-[14px] grid gap-[6px]">
                {r.countries.map((c) => (
                  <li key={c} className="text-[15px] leading-[1.45] text-v-text">{c}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {/* 2 · Rede global: textos do banner antigo + novos mercados, com os produtos topo de linha em slide */}
      <Split id="eg-rede" title={i.title} accent={i.accent} text={i.text} media={<ProductSlides items={i.products} label="Linha Neo Platinum" className="-mx-[clamp(24px,4vw,64px)] -mb-[clamp(24px,4vw,64px)] h-[min(88vw,460px)] lg:-mt-[clamp(24px,4vw,64px)] lg:ml-0 lg:h-auto lg:min-h-[480px] lg:self-stretch" />} primary={i.primary}>
        {i.paras.map((t) => (
          <p key={t} className="mt-[14px] text-[16px] leading-[1.55] text-v-text">{t}</p>
        ))}
      </Split>

      {/* 3 · Pilares: 5 cartões em 1 linha */}
      <section aria-labelledby="eg-pilares" className={`${wrap} ${sec}`}>
        <Head id="eg-pilares" title={E.pillars.title} accent={E.pillars.accent} />
        <Cards items={E.pillars.items} cols={5} />
      </section>

      <CtaBand {...E.cta} icon="handshake" />
    </Page>
  );
}
