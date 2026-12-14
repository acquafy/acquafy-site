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
    <div className={`mt-[28px] flex flex-wrap gap-[12px] ${className}`}>
      {primary && <A href={primary.href} className={btnBlue}>{primary.label}<Icon name="arrow" size={18} stroke={2} /></A>}
      {secondary && <A href={secondary.href} className={btnLine}>{secondary.label}</A>}
    </div>
  );
}

/** Cartões grandes: ícone, título curto e uma frase. 2, 3 ou 4 por fileira (6 itens = 3 × 2). */
export function Cards({ items, cols }: { items: Item[]; cols?: 2 | 3 | 4 }) {
  const n = cols ?? (items.length === 4 ? 4 : items.length === 2 ? 2 : 3);
  const grid = n === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : n === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] ${grid}`}>
      {items.map((it) => (
        <li key={it.title} className={`${tile} flex flex-col p-[clamp(22px,2.2vw,32px)]`}>
          <span className="text-azul"><Icon name={it.icon} size={36} stroke={1.3} /></span>
          <p className="mt-[18px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{it.title}</p>
          {it.text && <p className="mt-[8px] text-[15px] leading-[1.55] text-v-text">{it.text}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Bloco de recurso (Tesla): título e frase, mídia larga e cartões embaixo. */
export function Feature({ id, title, accent, text, img, alt = "", contain = false, items, cols, children, primary, secondary }: {
  id?: string; title: string; accent?: string; text?: string; img?: string; alt?: string; contain?: boolean; items?: Item[]; cols?: 2 | 3 | 4; children?: ReactNode; primary?: L; secondary?: L;
}) {
  const hid = id ? `${id}-t` : undefined;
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
export function Split({ id, title, accent, text, list, blocks, img, imgs, alt = "", flip = false, primary, secondary, children }: {
  id?: string; title: string; accent?: string; text?: string; list?: string[]; blocks?: Item[]; img?: string; imgs?: string[]; alt?: string; flip?: boolean; primary?: L; secondary?: L; children?: ReactNode;
}) {
  const hid = id ? `${id}-t` : undefined;
  return (
    <section id={id} aria-labelledby={hid} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <div className="grid items-center gap-[clamp(24px,3vw,56px)] overflow-hidden rounded-[16px] bg-[linear-gradient(135deg,#f6f9fe_0%,#e6effc_100%)] p-[clamp(24px,4vw,64px)] lg:grid-cols-2">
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
            <ul className="mt-[24px] grid grid-cols-2 gap-[10px] [&>li:last-child:nth-child(odd)]:col-span-2">
              {blocks.map((b) => (
                <li key={b.title} className="flex flex-col gap-[10px] rounded-[12px] bg-white p-[16px]">
                  <span className="text-azul"><Icon name={b.icon} size={26} stroke={1.4} /></span>
                  <span className="font-heavy text-[15px] leading-[1.3] text-v-ink">{b.title}</span>
                </li>
              ))}
            </ul>
          )}
          {children}
          <Actions primary={primary} secondary={secondary} />
        </div>
        {imgs ? (
          <ScreenCycle imgs={imgs} alt={alt} className={`mx-auto h-[480px] max-h-[70vw] w-full ${flip ? "lg:order-1" : ""}`} />
        ) : img && <img alt={alt} src={img} loading="lazy" className={`mx-auto max-h-[480px] w-full rounded-[12px] object-contain ${flip ? "lg:order-1" : ""}`} />}
      </div>
    </section>
  );
}

/** Números grandes (Tesla: "15 min · 80,000+ · 99%"): valor, legenda e frase opcional, separados por linha. */
export type Stat = { value: string; label: string; text?: string };
export function Numbers({ id, title, accent, text, stats, dark = false }: { id?: string; title?: string; accent?: string; text?: string; stats: Stat[]; dark?: boolean }) {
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
        <ul className={`mt-[clamp(24px,3vw,40px)] grid gap-y-[28px] ${cols}`}>
          {stats.map((s, k) => (
            <li key={s.label} className={`px-[clamp(0px,1.6vw,28px)] first:pl-0 ${k > 0 ? (dark ? "sm:border-l sm:border-white/20" : "sm:border-l sm:border-v-line") : ""}`}>
              <p className={`font-heavy text-[clamp(36px,3.6vw,56px)] leading-[1] tracking-[-0.02em] ${dark ? "text-white" : "text-azul"}`}>{s.value}</p>
              <p className={`mt-[10px] font-heavy text-[16px] leading-[1.35] ${dark ? "text-white" : "text-v-ink"}`}>{s.label}</p>
              {s.text && <p className={`mt-[4px] text-[15px] leading-[1.45] ${dark ? "text-white/80" : "text-v-text"}`}>{s.text}</p>}
            </li>
          ))}
        </ul>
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
          <li key={st.title} className={`${tile} p-[clamp(22px,2.2vw,32px)]`}>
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
