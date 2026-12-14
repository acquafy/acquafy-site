import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import A from "@/components/v2/A";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Head, Steps, sec } from "@/components/v2/InfoBlocks";
import { S03, S05, S06 } from "@/components/v2/HomeDoc";
import { WAAS } from "@/lib/pages-v2";

// Acquafy WaaS (Água como Serviço), conforme o documento v2.0: como funciona, compra e locação, prazo, filtros,
// manutenção, condições, modelos, preços regionais, FAQ e pedido. Mesma base das outras páginas (padrão Tesla):
// banner, blocos largos sem contorno, cartões cinza-azulados, bloco azul-escuro e chamada final.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return {
    title: T("Acquafy WaaS — Água como Serviço"),
    description: T("Água de qualidade para toda a família, com uma simples mensalidade. Purificadores Acquafy no modelo WaaS."),
  };
}

const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";
const tile = "rounded-[16px] bg-[#f4f7fb]";

export default async function Waas() {
  const T = await getT();
  const W = T(WAAS);
  const b = W.buy;
  return (
    <Page>
      <Hero slides={W.slides} strip={W.strip} label={T("Acquafy WaaS")} />

      <Steps id="como-funciona" title={W.how.title} text={W.how.text} steps={W.how.steps} />

      {/* Compra ou locação: as duas modalidades lado a lado, com os valores de referência do Neo UP */}
      <section id="compra-locacao" aria-labelledby="w-buy" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="w-buy" title={b.title} text={b.text} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] md:grid-cols-2">
          {b.options.map((o, k) => (
            <li key={o.label} className={`${k ? "bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] text-white" : tile} rounded-[16px] p-[clamp(24px,3vw,44px)]`}>
              <span className={k ? "text-[#8fb4ff]" : "text-azul"}><Icon name={o.icon} size={32} stroke={1.3} /></span>
              <p className={`mt-[16px] font-heavy text-[clamp(18px,1.5vw,22px)] ${k ? "" : "text-v-ink"}`}>{o.label} · {b.product}</p>
              <p className="mt-[6px] font-heavy leading-[1] tracking-[-0.02em]">
                <span className={`text-[clamp(36px,3.6vw,56px)] ${k ? "" : "text-v-ink"}`}>{o.value}</span>
                <span className={`ml-[8px] text-[15px] font-normal ${k ? "text-white/80" : "text-v-muted"}`}>{o.note}</span>
              </p>
              <ul className="mt-[20px] grid gap-[10px]">
                {o.list.map((x) => (
                  <li key={x} className={`flex items-center gap-[10px] text-[15px] leading-[1.45] ${k ? "text-white/90" : "text-v-text"}`}>
                    <span className={`shrink-0 ${k ? "text-[#8fb4ff]" : "text-azul"}`}><Icon name="check" size={20} /></span>
                    {x}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className="mt-[clamp(20px,2.4vw,32px)]">
          <A href={b.cta.href} className={btnBlue}>{b.cta.label}<Icon name="arrow" size={18} stroke={2} /></A>
        </div>
      </section>

      {/* Modelos: as fileiras da home (cada cartão com compra e mensalidade) */}
      <section id="modelos" aria-labelledby="w-mod" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="w-mod" title={W.models.title} text={W.models.text} />
      </section>
      <S03 />
      <S05 />
      <S06 />

      {/* Condições */}
      <section id="condicoes" aria-labelledby="w-cond" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="w-cond" title={W.terms.title} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] md:grid-cols-3">
          {W.terms.items.map((t) => (
            <li key={t.title} className={`${tile} p-[clamp(22px,2.2vw,32px)]`}>
              <span className="text-azul"><Icon name={t.icon} size={32} stroke={1.3} /></span>
              <p className="mt-[14px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{t.title}</p>
              <p className="mt-[6px] text-[15px] leading-[1.55] text-v-text">{t.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Perguntas frequentes: abre e fecha */}
      <section id="faq" aria-labelledby="w-faq" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="w-faq" title={W.faq.title} />
        <div className="mt-[clamp(24px,3vw,40px)] grid gap-[10px]">
          {W.faq.items.map((f) => (
            <details key={f.q} className={`group ${tile} px-[clamp(20px,2.2vw,32px)]`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-[16px] py-[clamp(16px,1.6vw,22px)] font-heavy text-[clamp(16px,1.3vw,19px)] leading-[1.3] text-v-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="shrink-0 text-azul transition-transform duration-300 group-open:rotate-45"><Icon name="plus" size={22} /></span>
              </summary>
              <p className="max-w-[860px] pb-[clamp(16px,1.6vw,22px)] text-[15px] leading-[1.6] text-v-text">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand {...W.cta} />
    </Page>
  );
}
