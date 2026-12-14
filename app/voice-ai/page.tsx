import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import { Video } from "@/components/v2/HomeDoc";
import A from "@/components/v2/A";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Feature, Head, h2, lead, sec } from "@/components/v2/InfoBlocks";
import AppShowcase from "@/components/v2/AppShowcase";
import Icon from "@/components/v2/Icon";
import { VOICE } from "@/lib/page-voice";
import { baseColor } from "@/lib/product-colors";

// Acquafy Voice + AI no padrão V2 (o mesmo das páginas institucionais: Hero, blocos de InfoBlocks e faixa final).
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Acquafy Voice + AI — Acquafy"), description: T("Acquafy Voice + AI: peça água na temperatura ideal e consulte os filtros e o consumo por voz. Recurso em desenvolvimento para os modelos com painel."), path: "/voice-ai", og: "voice-ai" });
}

// fundo do produto (recorte com transparência), o mesmo dos cartões de produto da Parceria
const prodBg = "bg-[radial-gradient(80%_90%_at_50%_50%,#ffffff_0%,#eaf3fe_75%)]";

export default async function VoiceAI() {
  const T = await getT();
  const V = T(VOICE);
  return (
    <Page>
      <Hero
        slides={V.slides}
        strip={V.strip}
        label={T("Acquafy Voice + AI")}
      />

      {/* 1 · Vídeo: o mesmo bloco da Home (tela 02): texto à esquerda e o vídeo à direita, num cartão cinza-azulado */}
      <section id="video" aria-labelledby="va-video" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <div className="grid overflow-hidden rounded-[16px] bg-[#f3f6fb] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="self-center p-[clamp(24px,3vw,40px)]">
            <Head id="va-video" title={V.video.title} accent={V.video.accent} text={V.video.text} />
          </div>
          <Video flat label={T("Vídeo de demonstração do Voice + AI")} src={V.video.poster} className="aspect-video" />
        </div>
      </section>

      {/* 2 · Recursos: 6 cartões grandes (3 × 2) */}
      <Feature id="recursos" title={V.features.title} accent={V.features.accent} items={V.features.items} cols={3} />

      {/* 3 · Modelos compatíveis: cartões de produto grandes */}
      <section id="modelos" aria-labelledby="va-models" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="va-models" title={V.models.title} accent={V.models.accent} text={V.models.text} />
        {/* 9 modelos pequenos (o foco da página é o Voice): uma fileira no computador, 5 + 4 no tablet, 3 × 3 no celular */}
        <ul className="mt-[clamp(24px,3vw,40px)] flex flex-wrap justify-center gap-[clamp(10px,1vw,16px)] [--g:clamp(10px,1vw,16px)]">
          {V.models.items.map((m) => (
              <li key={m.name} className="w-[calc((100%-2*var(--g))/3)] sm:w-[calc((100%-4*var(--g))/5)] lg:w-[calc((100%-8*var(--g))/9)]">
                {/* o cartão inteiro é um botão (leva ao modelo na página da linha); foto parada e inteira (o 3D balança e abriria a porta do PRESTIGE e do PRIME) */}
                <A href={m.href} aria-label={m.name} className={`${prodBg} press relative block h-[clamp(130px,11vw,170px)] rounded-[14px] transition-transform duration-300 hover:-translate-y-[3px]`}>
                  <img alt={m.name} src={baseColor(m.img)} loading="lazy" className="absolute inset-[8%] size-[84%] object-contain" />
                </A>
                <A href={m.href} className="mt-[8px] block text-center font-heavy text-[14px] leading-[1.25] text-v-ink hover:text-azul">{m.name}</A>
                <div className="mt-[10px] grid gap-[6px]">
                  <A href={m.href} className="press rounded-[8px] bg-[#eef1f6] px-[8px] py-[7px] text-center font-heavy text-[14px] text-v-ink transition-colors hover:bg-[#e2e7ef]">{T("Saiba mais")}</A>
                  <A href={m.buy} className="press rounded-[8px] bg-azul px-[8px] py-[7px] text-center font-heavy text-[14px] text-white transition-colors hover:bg-azul-hover">{T("Encomendar")}</A>
                </div>
              </li>
          ))}
        </ul>
      </section>

      {/* 4 · Integração completa: o mesmo layout da tela 07 da Home (blocos + celular à esquerda, lista à direita) */}
      <section id="integracao" aria-labelledby="va-int" className={`${wrap} ${sec} grid scroll-mt-[80px] items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]`}>
        <AppShowcase
          modules={V.integration.modules}
          shots={V.integration.shots}
          head={<><p className="inline-block font-heavy text-[clamp(14px,1.1vw,17px)] text-v-ink after:mt-[6px] after:block after:h-[3px] after:w-[40px] after:rounded-full after:bg-azul">{V.integration.eyebrow}</p><h2 id="va-int" className={`${h2} mt-[14px]`}>{V.integration.title} <span className="text-azul">{V.integration.accent}</span></h2><p className={lead}>{V.integration.text}</p></>}
          actions={<div className="mt-[24px] flex flex-wrap gap-[12px]"><A href={V.integration.primary.href} className="inline-flex items-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[20px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press">{V.integration.primary.label}<Icon name="arrow" size={18} /></A></div>}
        />
      </section>

      {/* 5 · Segurança e privacidade */}
      <Feature id="seguranca" title={V.security.title} accent={V.security.accent} text={V.security.text} items={V.security.items} cols={3} />

      {/* folga antes do fecho, no ritmo dos blocos */}
      <div className="pt-[clamp(28px,3.6vw,64px)]" />
      <CtaBand {...V.cta} />
    </Page>
  );
}
