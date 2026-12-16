import type { ReactNode } from "react";
import type { Item } from "@/lib/pages-v2";
import Icon from "./Icon";
import A from "./A";
import { wrap } from "./Sections";
import ScreenCycle from "./ScreenCycle";

// Blocos das páginas institucionais (Sobre, Platform, Sustentabilidade, Expansão Global, Parceiros) no padrão da página
// de modelo da Tesla, a mesma base das páginas das linhas (LineBlocks): título grande à esquerda, uma ou duas frases,
// mídia larga sem moldura e no máximo 3 a 4 cartões grandes por fileira. Espaço generoso entre blocos.
// Fundo diferente do entorno nunca leva contorno.

type L = { label: string; href: string };
export const h2 = "font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em] text-v-ink";
export const lead = "mt-[12px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text";
export const sec = "pt-[clamp(56px,7vw,112px)]";
const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";
const btnLine = "inline-flex items-center justify-center whitespace-nowrap rounded-[10px] border border-v-ink/80 bg-white px-[22px] py-[11px] font-heavy text-[15px] text-v-ink transition-colors hover:bg-v-sky press";
const tile = "rounded-[16px] bg-[#f4f7fb]"; // cartão cinza-azulado (Tesla: cartão cinza), sem contorno

/** Título de bloco alinhado à esquerda, com parte opcional em azul e frase. */
export function Head({ id, title, accent, text, center = false }: { id?: string; title: string; accent?: string; text?: string; center?: boolean }) {
  return (
    <header className={center ? "mx-auto max-w-[820px] text-center" : "max-w-[820px]"}>
      <h2 id={id} className={h2}>
        {title}
        {accent && <span className="text-azul"> {accent}</span>}
      </h2>
      {text && <p className={lead}>{text}</p>}
    </header>
  );
}

/** Par de botões (ação azul + secundário claro). */
export function Actions({ primary, secondary, className = "" }: { primary?: L; secondary?: L; className?: string }) {
  if (!primary && !secondary) return null;
  return (
    <div className={`mt-[28px] btn-row flex flex-wrap gap-[12px] ${className}`}>
      {primary && <A href={primary.href} className={btnBlue}>{primary.label}<Icon name="arrow" size={18} stroke={2} /></A>}
      {secondary && <A href={secondary.href} className={btnLine}>{secondary.label}</A>}
    </div>
  );
}

/** Cartões grandes: ícone, título curto e uma frase. 2, 3 ou 4 por fileira (6 itens = 3 × 2). */
export function Cards({ items, cols }: { items: Item[]; cols?: 2 | 3 | 4 | 5 }) {
  const n = cols ?? (items.length === 4 ? 4 : items.length === 2 ? 2 : 3);
  const row5 = n === 5; // 5 em 1 linha a partir de 1280; antes disso 3 + 2, sem buraco na última fileira
  const grid = row5 ? "sm:max-lg:grid-cols-2 sm:max-lg:[&>li:last-child]:col-span-2 lg:max-xl:grid-cols-6 lg:max-xl:[&>li]:col-span-2 lg:max-xl:[&>li:nth-child(n+4)]:col-span-3 xl:grid-cols-5" : n === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : n === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`mt-[clamp(24px,3vw,40px)] grid ${row5 ? "gap-[clamp(12px,1.1vw,16px)]" : "gap-[clamp(12px,1.6vw,24px)]"} ${grid}`}>
      {items.map((it) => (
        <li key={it.title} className={`${tile} flex flex-col ${row5 ? "" : "ico-row"} ${row5 ? "p-[clamp(20px,1.5vw,24px)]" : "p-[clamp(22px,2.2vw,32px)]"}`}>
          {row5 ? (
            <div className="flex items-center gap-[10px] text-[17px] leading-[1.25] xl:min-h-[2.5em]">
              <span className="text-azul"><Icon name={it.icon} size={30} stroke={1.4} /></span>
              <p className="min-w-0 font-heavy text-v-ink">{it.title}</p>
            </div>
          ) : (
            <>
              <span className="text-azul"><Icon name={it.icon} size={36} stroke={1.3} /></span>
              <p className="mt-[18px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{it.title}</p>
            </>
          )}
          {it.text && <p className="mt-[8px] text-[15px] leading-[1.55] text-v-text">{it.text}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Bloco de recurso (Tesla): título e frase, mídia larga e cartões embaixo. `inside`: texto em cima e cartões brancos no pé, tudo dentro da foto. */
export function Feature({ id, title, accent, text, img, alt = "", contain = false, inside = false, items, cols, children, primary, secondary }: {
  id?: string; title: string; accent?: string; text?: string; img?: string; alt?: string; contain?: boolean; inside?: boolean; items?: Item[]; cols?: 2 | 3 | 4; children?: ReactNode; primary?: L; secondary?: L;
}) {
  const hid = id ? `${id}-t` : undefined;
  if (inside && img) return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <div className="relative flex flex-col isolate gap-[160px] overflow-hidden rounded-[16px] bg-[linear-gradient(180deg,#f6faee_35%,#0b1204_65%)] p-[clamp(20px,3.2vw,48px)] lg:gap-[clamp(32px,3.4vw,52px)]">
        {/* luz branca atrás do texto, que se desfaz na foto */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(255,255,255,.93)_0%,rgba(255,255,255,.84)_230px,rgba(255,255,255,0)_350px)] lg:bg-[linear-gradient(90deg,rgba(255,255,255,.95)_0%,rgba(255,255,255,.86)_50%,rgba(255,255,255,0)_74%)] lg:[mask-image:linear-gradient(180deg,#000_38%,transparent_62%)]" />
        <div className="lg:max-w-[64%]"><Head id={hid} title={title} accent={accent} text={text} /></div>
        {/* foto presa ao topo dos cartões: o globo de vidro (73% × 58% da foto) fica sempre inteiro logo acima deles, à direita */}
        <div className="relative [&>ul]:relative [&>ul]:mt-0 [&_li]:!bg-white">
          <img alt={alt} src={img} loading="lazy" className="absolute -top-[404px] left-[70%] -z-20 h-[560px] w-auto max-w-none -translate-x-[73%] [mask-image:linear-gradient(180deg,#000_84%,transparent_99%)] lg:-top-[570px] lg:left-[88%] lg:h-[800px] xl:-top-[656px] xl:h-[920px]" />
          {items && <Cards items={items} cols={cols} />}
        </div>
      </div>
    </section>
  );
  return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <Head id={hid} title={title} accent={accent} text={text} />
      <Actions primary={primary} secondary={secondary} />
      {img && (
        <div className={`mt-[clamp(24px,3vw,40px)] overflow-hidden rounded-[16px] ${contain ? "bg-[radial-gradient(80%_90%_at_50%_50%,#ffffff_0%,#eaf3fe_75%)] p-[clamp(16px,2vw,32px)]" : ""}`}>
          <img alt={alt} src={img} loading="lazy" className={contain ? "mx-auto h-[clamp(240px,30vw,460px)] w-auto max-w-full object-contain" : "aspect-[16/7] w-full object-cover"} />
        </div>
      )}
      {children}
      {items && <Cards items={items} cols={cols} />}
    </section>
  );
}

/** Texto ao lado da imagem, num bloco azul-claro (Tesla: "Always Connected"). `flip` põe a imagem à esquerda. */
export function Split({ id, title, accent, text, list, blocks, img, imgs, media, alt = "", flip = false, primary, secondary, children }: {
  id?: string; title: string; accent?: string; text?: string; list?: string[]; blocks?: Item[]; img?: string; imgs?: string[]; media?: ReactNode; alt?: string; flip?: boolean; primary?: L; secondary?: L; children?: ReactNode;
}) {
  const hid = id ? `${id}-t` : undefined;
  const solo = !img && !imgs && !media; // sem imagem: o texto ocupa a largura toda e os blocos ficam lado a lado
  return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <div className={`grid items-center gap-[clamp(24px,3vw,56px)] overflow-hidden rounded-[16px] bg-[linear-gradient(135deg,#f6f9fe_0%,#e6effc_100%)] p-[clamp(24px,4vw,64px)] ${solo ? "" : "lg:grid-cols-2"}`}>
        <div className={flip ? "lg:order-2" : ""}>
          <Head id={hid} title={title} accent={accent} text={text} />
          {list && (
            <ul className="mt-[24px] grid gap-[14px]">
              {list.map((t) => (
                <li key={t} className="flex items-start gap-[12px] text-[16px] leading-[1.45] text-v-ink">
                  <span className="mt-[1px] text-azul"><Icon name="check2" size={22} stroke={2} /></span>
                  {t}
                </li>
              ))}
            </ul>
          )}
          {blocks && (
            /* blocos brancos sobre o fundo azul-claro (fundo diferente do entorno: sem contorno) */
            <ul className={`mt-[24px] grid gap-[10px] ${blocks[0].text ? (solo ? "lg:mt-[clamp(24px,2.6vw,40px)] lg:grid-cols-3 lg:gap-[clamp(12px,1.4vw,20px)]" : "") : "sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2"}`}>
              {blocks.map((b) => b.text ? (
                <li key={b.title} className="flex items-start gap-[16px] rounded-[12px] bg-white p-[clamp(16px,1.4vw,20px)]">
                  <span className="text-azul"><Icon name={b.icon} size={32} stroke={1.4} /></span>
                  <span>
                    <span className="block font-heavy text-[17px] leading-[1.3] text-v-ink">{b.title}</span>
                    <span className="mt-[4px] block text-[15px] leading-[1.5] text-v-text">{b.text}</span>
                  </span>
                </li>
              ) : (
                <li key={b.title} className="ico-row flex flex-col gap-[10px] rounded-[12px] bg-white p-[16px]">
                  <span className="text-azul"><Icon name={b.icon} size={26} stroke={1.4} /></span>
                  <span className="font-heavy text-[15px] leading-[1.3] text-v-ink">{b.title}</span>
                </li>
              ))}
            </ul>
          )}
          {children}
          <Actions primary={primary} secondary={secondary} />
        </div>
        {media ?? (imgs ? (
          <ScreenCycle imgs={imgs} alt={alt} className={`mx-auto h-[480px] max-h-[70vw] w-full ${flip ? "lg:order-1" : ""}`} />
        ) : img && <img alt={alt} src={img} loading="lazy" className={`mx-auto max-h-[480px] w-full rounded-[12px] object-contain ${flip ? "lg:order-1" : ""}`} />)}
      </div>
    </section>
  );
}

/** Números grandes (Tesla: "15 min · 80,000+ · 99%"): valor, legenda e frase opcional, separados por linha. */
export type Stat = { value: string; label: string; text?: string };
export function Numbers({ id, title, accent, text, stats, note, dark = false }: { id?: string; title?: string; accent?: string; text?: string; stats: Stat[]; note?: string; dark?: boolean }) {
  const hid = id ? `${id}-t` : undefined;
  const n = stats.length;
  const cols = n >= 5 ? "sm:grid-cols-3 lg:grid-cols-5" : n === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3";
  return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec}`}>
      <div className={dark ? "rounded-[16px] bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] p-[clamp(28px,4vw,64px)] text-white" : ""}>
        {title && (
          dark ? (
            <header className="max-w-[820px]">
              <h2 id={hid} className="font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em]">{title}{accent && <span className="text-[#8fb4ff]"> {accent}</span>}</h2>
              {text && <p className="mt-[12px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-white/85">{text}</p>}
            </header>
          ) : <Head id={hid} title={title} accent={accent} text={text} />
        )}
        <ul className={`mt-[clamp(24px,3vw,40px)] grid ${dark ? "max-sm:mt-[12px] sm:gap-y-[28px]" : "gap-y-[28px]"} ${cols}`}>
          {stats.map((s, k) => (
            <li key={s.label} className={`${dark ? "max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-[16px] max-sm:py-[16px] max-sm:last:pb-0" : ""} ${dark && k > 0 ? "max-sm:border-t max-sm:border-white/20" : ""} sm:px-[clamp(0px,1.6vw,28px)] sm:first:pl-0 ${k > 0 ? (dark ? "sm:border-l sm:border-white/20" : "sm:border-l sm:border-v-line") : ""}`}>
              <p className={`font-heavy text-[clamp(36px,3.6vw,56px)] leading-[1] tracking-[-0.02em] ${dark ? "whitespace-nowrap text-white max-sm:text-[32px]" : "text-azul"}`}>{s.value}</p>
              {/* celular, bloco azul: número à esquerda e legenda à direita, preenchendo a linha */}
              <div className={dark ? "max-sm:text-balance max-sm:text-right" : ""}>
              <p className={`font-heavy text-[16px] leading-[1.35] ${dark ? "text-white sm:mt-[10px]" : "mt-[10px] text-v-ink"}`}>{s.label}</p>
              {s.text && <p className={`mt-[4px] text-[15px] leading-[1.45] ${dark ? "text-white/80" : "text-v-text"}`}>{s.text}</p>}
              </div>
            </li>
          ))}
        </ul>
        {note && <p className={`mt-[clamp(24px,2.4vw,32px)] text-[14px] leading-[1.5] ${dark ? "text-white/80" : "text-v-text"}`}>{note}</p>}
      </div>
    </section>
  );
}

/** Passos em sequência (como funciona): número, título e frase, em fileira no computador. */
export function Steps({ id, title, accent, text, steps }: { id?: string; title: string; accent?: string; text?: string; steps: Item[] }) {
  const hid = id ? `${id}-t` : undefined;
  const n = steps.length;
  const cols = n >= 5 ? "sm:grid-cols-2 lg:grid-cols-3" : n === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3";
  return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec}`}>
      <Head id={hid} title={title} accent={accent} text={text} />
      <ol className={`mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] ${cols}`}>
        {steps.map((st, k) => (
          <li key={st.title} className={`ico-row ${tile} p-[clamp(22px,2.2vw,32px)]`}>
            <div className="flex items-center justify-between">
              <span className="grid size-[40px] place-items-center rounded-full bg-azul font-heavy text-[17px] text-white">{k + 1}</span>
              <span className="text-azul"><Icon name={st.icon} size={32} stroke={1.3} /></span>
            </div>
            <p className="mt-[18px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{st.title}</p>
            {st.text && <p className="mt-[8px] text-[15px] leading-[1.55] text-v-text">{st.text}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
