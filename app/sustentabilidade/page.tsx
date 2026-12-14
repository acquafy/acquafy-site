import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import { CtaBand } from "@/components/v2/PageBlocks";
import { Feature, Numbers, Split } from "@/components/v2/InfoBlocks";
import { SUSTENTABILIDADE } from "@/lib/page-sustentabilidade";

// Sustentabilidade no padrão da página de modelo da Tesla: banner, blocos grandes alternados e fecho.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Sustentabilidade — Acquafy"), description: T("Inovação que transforma água em qualidade de vida e preserva o planeta para as futuras gerações."), path: "/sustentabilidade", og: "sustentabilidade" });
}

export default async function Sustentabilidade() {
  const T = await getT();
  const S = T(SUSTENTABILIDADE);
  const i = S.initiatives;
  const t = S.tech;
  return (
    <Page>
      <Hero slides={S.slides} strip={S.strip} label={T("Sustentabilidade")} />

      {/* 1. Iniciativas: cena larga + 4 cartões */}
      <Feature id="iniciativas" title={i.title} accent={i.accent} text={i.text} img={i.img} alt={T("Natureza e água")} items={i.items} cols={4} />

      {/* 2. Números de impacto (único bloco escuro) */}
      <Numbers id="impacto" title={S.impact.title} accent={S.impact.accent} text={S.impact.end} stats={S.impact.stats} dark />

      {/* 3. Tecnologia: texto e selos ao lado da imagem */}
      <Split id="tecnologia" title={t.title} accent={t.accent} text={S.hero.text} list={S.hero.trust} img={t.img} alt={T("Planeta e água")} />

      {/* 4. Hardware, software e conectividade: 4 cartões */}
      <Feature id="solucoes" title={t.cardsTitle} accent={t.cardsAccent} text={t.text} items={t.items} cols={4} />

      <CtaBand {...S.cta} icon="handshake" />
    </Page>
  );
}
