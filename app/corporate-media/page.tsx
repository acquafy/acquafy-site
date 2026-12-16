import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import A from "@/components/v2/A";
import MediaScenes from "@/components/v2/MediaScenes";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Head, Steps, sec, h2 } from "@/components/v2/InfoBlocks";
import { CORPORATE } from "@/lib/pages-v2";
import { PlatinumRow } from "@/components/v2/HomeDoc";
import { Meet } from "@/components/v2/LineBlocks";
import { T10 as T10_DATA } from "@/lib/home-doc";

// Acquafy Corporate Media na identidade nova (mesma base das páginas das linhas e institucionais, padrão Tesla):
// título grande à esquerda, blocos largos sem contorno, cartões cinza-azulados, bloco azul-escuro e chamada final.
// Fundo diferente do entorno nunca leva contorno.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Acquafy Corporate Media — Acquafy"), description: T("Hidratação premium, mídia digital e gestão remota para empresas: Neo Media e Linha Neo Platinum com plataforma de comunicação."), path: "/corporate-media", og: "corporate-media" });
}

const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";

export default async function CorporateMedia() {
  const T = await getT();
  const C = T(CORPORATE);
  const T10 = T(T10_DATA);
  const s = C.solutions;
  return (
    <Page>
      <Hero slides={C.slides} strip={C.strip} label={T("Acquafy Corporate Media")} />


      {/* Soluções: dois cartões grandes com os produtos (Platinum Corporate e Neo Media) */}
      <section id="solutions" aria-labelledby="cm-sol" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="cm-sol" title={s.title} text={s.text} />
        {/* Platinum Corporate: os mesmos cartões com foto da home (fileira que corre para o lado), com os textos desta página */}
        <div className="mt-[clamp(32px,4vw,56px)]">
          <PlatinumRow
            head={
              <div className="flex flex-col gap-[16px] md:flex-row md:items-end md:justify-between">
                <div className="max-w-[640px]">
                  <h3 className="font-heavy text-[clamp(22px,2vw,30px)] leading-[1.15] text-v-ink">{s.premium.title}</h3>
                  <p className="mt-[10px] text-[16px] leading-[1.55] text-v-text">{s.premium.text}</p>
                </div>
                <A href={s.premium.cta.href} className={`${btnBlue} self-start md:self-auto`}>{s.premium.cta.label}<Icon name="arrow" size={18} stroke={2} /></A>
              </div>
            }
          />
        </div>
        <div className="mt-[clamp(24px,3vw,40px)]">
          {/* Neo Media: o mesmo bloco de cenas do início da página (fotos trocando com a rolagem), com os textos do Neo Media */}
          <MediaScenes scenes={T10.scenes} ads={T10.ads}>
            <div className="relative flex h-full max-w-[640px] flex-col justify-center p-[clamp(24px,3.4vw,56px)] text-white sm:max-w-[min(640px,calc(100%-var(--h)*0.61))]">
              <h3 className="font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em]">{s.media.title}</h3>
              <p className="mt-[12px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-white/90">{s.media.text}</p>
              {/* benefícios em blocos de vidro (os mesmos da home) */}
              <ul className="mt-[clamp(20px,2.4vw,32px)] grid grid-cols-2 gap-[clamp(8px,1vw,14px)]">
                {T10.benefits.map((b) => (
                  <li key={b.title} className="flex min-h-[clamp(56px,5vw,72px)] items-center gap-[clamp(10px,1vw,14px)] rounded-[12px] bg-white/10 px-[clamp(12px,1.4vw,20px)] py-[12px] font-heavy text-[clamp(14px,1.2vw,18px)] leading-[1.25] backdrop-blur-[6px]">
                    <Icon name={b.icon} size={30} stroke={1.4} className="shrink-0 text-[#8fb4ff]" />
                    {b.title}
                  </li>
                ))}
              </ul>
              <div className="mt-[clamp(20px,2.4vw,32px)]">
                <A href={s.media.cta.href} className={btnBlue}>{s.media.cta.label}<Icon name="arrow" size={18} stroke={2} /></A>
              </div>
            </div>
          </MediaScenes>
        </div>
      </section>

      {/* Modalidades: valores grandes no bloco azul-escuro (padrão dos números) e as condições embaixo */}
      <section id="modalidades" aria-labelledby="cm-plans" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <div className="rounded-[16px] bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] p-[clamp(28px,4vw,64px)] text-white">
          <h2 id="cm-plans" className="font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em]">{C.plans.title}</h2>
          <ul className="mt-[clamp(24px,3vw,40px)] grid gap-y-[28px] sm:grid-cols-3">
            {C.plans.items.map((p, k) => (
              <li key={p.title} className={`ico-row sm:px-[clamp(0px,1.6vw,28px)] first:pl-0 ${k > 0 ? "sm:border-l sm:border-white/20" : ""}`}>
                <span className="text-[#8fb4ff]"><Icon name={p.icon} size={30} stroke={1.4} /></span>
                <p className="mt-[14px] whitespace-nowrap font-heavy leading-[1] tracking-[-0.02em]">
                  <span className="text-[clamp(16px,1.3vw,20px)]">US$ </span>
                  <span className="text-[clamp(40px,4vw,60px)]">{p.price}</span>
                  <span className="text-[clamp(16px,1.3vw,20px)]">{T("/mês")}</span>
                </p>
                <p className="mt-[10px] font-heavy text-[16px] leading-[1.35]">{p.title}</p>
              </li>
            ))}
          </ul>
          <ul className="mt-[clamp(28px,3vw,44px)] grid gap-[10px] border-t border-white/20 pt-[clamp(20px,2.4vw,32px)] sm:grid-cols-3">
            {C.plans.terms.map((t) => (
              <li key={t.title} className="flex items-center gap-[12px] text-[15px] leading-[1.4] text-white/85">
                <span className="shrink-0 text-[#8fb4ff]"><Icon name={t.icon} size={24} stroke={1.5} /></span>
                <span><b className="font-heavy text-white">{t.title}</b> {t.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Onde faz a diferença: seção própria, no padrão "Conheça a linha" das páginas das linhas (cartões altos com foto
          que deslizam para o lado). Cada local vai receber a foto do Neo Media naquele ambiente; até lá, espaço reservado. */}
      <Meet line={{ meet: { title: C.places.title, text: C.places.text, cards: C.places.items } }} />

      {/* Como funciona: 4 passos */}
      <Steps id="cm-how" title={C.how.title} steps={C.how.steps} />

      {/* Media Network: bloco azul-claro com os recursos da plataforma em cartões brancos (sem contorno) */}
      <section aria-labelledby="cm-net" className={`${wrap} ${sec}`}>
        {/* fluxo vertical: título e texto em cima, recursos embaixo */}
        <div className="flex flex-col gap-[clamp(24px,3vw,40px)] rounded-[16px] bg-[linear-gradient(135deg,#f6f9fe_0%,#e6effc_100%)] p-[clamp(24px,4vw,64px)]">
          <div>
            <h2 id="cm-net" className={h2}>{C.network.title}</h2>
            <p className="mt-[12px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{C.network.text}</p>
          </div>
          <ul className="grid gap-[clamp(12px,1.4vw,20px)] sm:grid-cols-2 lg:grid-cols-4">
            {C.network.items.map((it) => (
              <li key={it.title} className="ico-row rounded-[16px] bg-white p-[clamp(20px,2vw,28px)]">
                <span className="text-azul"><Icon name={it.icon} size={32} stroke={1.3} /></span>
                <p className="mt-[14px] font-heavy text-[clamp(17px,1.4vw,20px)] leading-[1.25] text-v-ink">{it.title}</p>
                <p className="mt-[6px] text-[15px] leading-[1.5] text-v-text">{it.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand {...C.cta} icon={null} />
    </Page>
  );
}
