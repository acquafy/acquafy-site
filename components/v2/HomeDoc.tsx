import type React from "react";
import { T02, T03, T04, T05, T06, T07, T08, T09, T10, T11, T12, type L } from "@/lib/home-doc";
import A from "./A";
import ProblemSolution from "./ProblemSolution";
import Icon from "./Icon";
import Slot from "./Slot";
import MediaScenes from "./MediaScenes";
import NetworkMap from "./NetworkMap";
import AppShowcase from "./AppShowcase";
import FilterStages from "./FilterStages";
import WheelRow from "./WheelRow";
import { wrap } from "./Sections";
import { CtaBand } from "./PageBlocks";
import { Numbers } from "./InfoBlocks";
import { CLOSING, GLOBAL, PARTNERS } from "@/lib/home-v2";
import { getT } from "@/lib/i18n-server";

// Telas 02–13 da home, na ordem do documento v2.0 (seção 07). Linguagem visual das imagens de referência
// (SITE NEW V2\IMAGENS BASE): títulos azul-marinho, um trecho em azul, cartões claros de cantos 16, botões azuis.
// Fotos e vídeos ainda provisórios: os espaços ficam reservados até a produção.

const sec = "pt-[clamp(40px,5vw,72px)]";
const eyebrowCls = "inline-block font-heavy text-[clamp(14px,1.1vw,17px)] text-v-ink after:mt-[6px] after:block after:h-[3px] after:w-[40px] after:rounded-full after:bg-azul";
const h2 = "font-heavy text-[clamp(26px,2.8vw,42px)] leading-[1.12] text-v-ink";
const lead = "mt-[10px] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-v-text";
const btnBlue = "inline-flex items-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[20px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";
const btnLine = "inline-flex items-center gap-[8px] whitespace-nowrap rounded-[10px] border border-v-ink/80 bg-white/85 px-[20px] py-[11px] font-heavy text-[15px] text-v-ink transition-colors hover:bg-white press";

function Buttons({ primary, secondary, light = false }: { primary?: L; secondary?: L; light?: boolean }) {
  return (
    <div className="mt-[24px] btn-row flex flex-wrap gap-[12px]">
      {primary && (
        <A href={primary.href} className={primary.label.length > 24 ? btnBlue.replace("whitespace-nowrap", "text-center max-[335px]:!gap-[6px] max-[335px]:!px-[8px] sm:whitespace-nowrap") : btnBlue}>
          {primary.label}
          <Icon name="arrow" size={18} />
        </A>
      )}
      {secondary && <A href={secondary.href} className={light ? "inline-flex items-center whitespace-nowrap rounded-[10px] border border-white/80 px-[20px] py-[11px] font-heavy text-[15px] text-white hover:bg-white/10" : btnLine}>{secondary.label}</A>}
    </div>
  );
}

/** Espaço de vídeo (poster + botão de reproduzir) até o vídeo final existir. */
export async function Video({ label, src, className = "", flat = false }: { label: string; src?: string; className?: string; flat?: boolean }) {
  const T = await getT();
  return (
    <div className={`relative overflow-hidden bg-v-ink ${flat ? "" : "rounded-[16px]"} ${className}`}>
      <Slot src={src} label={label} className={`absolute inset-0 size-full ${src ? "" : "opacity-95"}`} />
      {!src && <span aria-hidden className="absolute left-1/2 top-1/2 grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-v-ink/70 text-white">
        <Icon name="play" size={30} />
      </span>}
      <p className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(11,29,74,.7),transparent)] px-[18px] pb-[12px] pt-[28px] text-[13px] text-white">{T("Vídeo em produção")}</p>
    </div>
  );
}

/** Dados de um cartão de família: nome, chamada, preço, foto em ambiente, recorte do produto e links. */
type Card = { name: string; call: string; price: string; img: string; product: string; more: string; buy: string };

/**
 * Cartão de família no padrão Tesla: a foto do produto em ambiente real ocupa o cartão inteiro; chamada pequena no
 * canto de cima, nome grande, preço e dois botões embaixo à esquerda, sobre uma sombra suave. No computador o produto
 * da foto fica na metade direita; no celular o cartão é mais alto e o produto fica em cima do texto.
 * Sem a foto (`img` vazio), mostra o recorte do produto sobre um fundo claro, na mesma posição, com o texto em azul-marinho.
 * `focus` = ponto da foto que fica visível no celular (padrão: o produto, à direita).
 */
/** Onde o produto está na foto (frações da imagem): centro x, topo e base. Com isso todas as fotos são
 * enquadradas para o produto ocupar a mesma altura e ficar na mesma linha de base em todos os cartões. */
type Frame = { cx: number; left: number; right: number; top: number; bottom: number; ratio?: number; hd?: number; anchor?: "left"; sm?: number }; // sm = escala do produto no celular (1 = padrão); left/right = laterais do produto na foto; hd = altura própria no computador; anchor "left" = encosta a lateral esquerda no início do espaço
// Celular: o cartão é alto e estreito, então o produto não pode ser menor que na foto (a foto precisa cobrir a altura).
// O texto (nome, preço e botões) fica abaixo do produto: cartão de 560 px, produto com o mesmo tamanho de antes
// (0,621 × 460 px) e base logo acima do nome.
const FRAME_H = 0.51; // altura do produto no cartão (celular)
const FRAME_B = 0.69; // base do produto no cartão (celular)
// Computador (a partir de 768 px): espaço do produto = 49,7–91,4% da largura e 7,7–91,3% da altura do cartão
// (o que sobra até as bordas é padding de segurança). Produto alinhado à direita e centrado na altura;
// altura comum = a maior que faz o produto mais largo (PLUS) caber na largura do espaço.
const BOX = { l: 0.497, r: 0.914, t: 0.077, b: 0.913 }; // r: padding da direita reduzido 20% (era 0,893)
const FRAME_HD = 0.745; // limitado pelo PLUS (o mais largo): é a altura em que ele cabe na largura do espaço
// Cada bloco de cartões tem a sua altura comum (o produto mais largo do bloco é quem limita); base centrada na
// altura: padding de cima = padding de baixo.
const FRAME_HD_PRO = 0.682; // Neo Professional: limitado pelo ULTRA (largura/altura 0,98)
const FRAME_HD_PLAT = "fit"; // Neo Platinum: cada produto o maior possível dentro do espaço (altura toda, ou a largura toda se for largo)
const CARD = 1.6; // largura/altura do cartão no computador
function framed(f: Frame, fit: number | "fit" = FRAME_HD): React.CSSProperties {
  const h = f.bottom - f.top, a = f.ratio ?? 2000 / 1116;
  // "fit": a maior altura em que o produto cabe no espaço (limite da altura ou da largura)
  const hd = f.hd ?? (fit === "fit" ? Math.min(BOX.b - BOX.t, ((BOX.r - BOX.l) * CARD * h) / ((f.right - f.left) * a)) : fit);
  // celular: a largura também limita: o produto ocupa no máximo 70% da largura do cartão (86vw) — os largos (PRIME) ficam menores
  // (o MAX, com anchor "left", tem no quadro o porta-copos e a mesa: não é largura de produto, fica fora do limite)
  const wcap = f.anchor === "left" ? 1e4 : (0.7 * 86) / ((f.right - f.left) * a);
  // --mid: centro da faixa do produto (celular); o produto fica centrado nela, menor (limitado pela largura) ou não
  return { "--wcap": `${wcap}vw`, "--wph": `${wcap * h}vw`, "--ph": h, "--mid": FRAME_B - FRAME_H / 2, "--k": (FRAME_H * (f.sm ?? 1)) / h, "--kd": hd / h, "--cx": f.cx, "--rx": f.anchor === "left" ? f.left : f.right, "--bt": f.bottom, "--a": a, "--B": FRAME_B, "--Bd": (1 + hd) / 2, "--xd": f.anchor === "left" ? BOX.l : BOX.r } as React.CSSProperties;
}

// tag: a frase do alto vira etiqueta branca (nome do local)
// bare: só a foto, a frase e o nome (sem preço e botões), para outras páginas
async function PhotoCard({ c, hd, bare = false, tag = false }: { c: Card & { focus?: string; light?: boolean; frame?: Frame }; hd?: number | "fit"; bare?: boolean; tag?: boolean }) {
  const T = await getT();
  const photo = !!c.img;
  const white = photo;
  // Com `frame`: atrás, a mesma foto desfocada cobrindo o cartão (preenche onde a foto não alcança); na frente, a foto
  // enquadrada. `mark` = linha vermelha na borda da foto, visível só onde ela não cobre o cartão.
  const pic = (extra = "", mark = false) =>
    c.frame ? (
      <>
        <img alt="" aria-hidden src={c.img} loading="lazy" className={`absolute inset-0 size-full scale-110 object-cover blur-[24px] ${extra}`} />
        <img alt="" aria-hidden src={c.img} loading="lazy" className={`pframe absolute max-w-none ${mark ? "outline outline-2 outline-[#ff2d2d]" : ""} ${extra}`} style={framed(c.frame, hd)} />
      </>
    ) : (
      <img alt="" aria-hidden src={c.img} loading="lazy" className={`absolute inset-0 size-full object-cover ${extra}`} style={{ objectPosition: c.focus ?? "70% 50%" }} />
    );
  return (
    <article className="relative isolate w-full overflow-hidden rounded-[16px] border border-v-line bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)] max-md:h-full max-md:min-h-[560px] md:aspect-[16/10]">
      {photo ? (
        <>
          <div className="absolute inset-0 -z-10">{pic("", true)}</div>
          {c.light ? (
            /* foto clara: ajuste de nível (a própria foto mais escura) com máscara no lado do texto — esquerda no computador, embaixo e no alto no celular */
            <div aria-hidden className="lvl absolute inset-0 -z-10">{pic("brightness-[.5] contrast-[1.08]")}</div>
          ) : (
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(0,0,0,.38)_0%,rgba(0,0,0,.12)_30%,rgba(0,0,0,0)_45%),linear-gradient(180deg,rgba(0,0,0,.14)_0%,rgba(0,0,0,0)_18%)]" />
          )}
        </>
      ) : (
        <img alt={c.name} src={c.product} loading="lazy" className="absolute -z-10 object-contain object-bottom max-md:inset-x-[18%] max-md:top-[13%] max-md:h-[46%] max-md:w-[64%] md:bottom-[8%] md:right-[4%] md:h-[74%] md:w-[40%]" />
      )}
      <p className={tag ? "absolute left-[clamp(20px,2.2vw,32px)] top-[clamp(18px,2vw,28px)] rounded-full bg-white px-[14px] py-[6px] font-heavy text-[15px] leading-[20px] text-v-ink" : `absolute left-[clamp(20px,2.2vw,32px)] top-[clamp(18px,2vw,28px)] max-w-[60%] text-[16px] max-md:hidden ${photo ? "" : "md:max-w-[52%]"} leading-[22px] ${white ? "text-white" : "text-v-ink"}`}>{c.call}</p>
      <div className="absolute inset-x-[clamp(20px,2.2vw,32px)] bottom-[clamp(20px,2.2vw,32px)]">
        <h3 className={`font-heavy text-[clamp(30px,2.8vw,44px)] leading-[1.05] tracking-[-0.02em] ${white ? "text-white" : "text-v-ink"}`}>{c.name}</h3>
        {/* celular: a frase fica embaixo do título (a etiqueta de local continua no alto) */}
        {!tag && <p className={`mt-[6px] text-[16px] leading-[22px] md:hidden ${white ? "text-white" : "text-v-ink"}`}>{c.call}</p>}
        {!bare && <p className={`mt-[6px] text-[16px] ${white ? "text-white" : "text-azul"}`}>{c.price}</p>}
        {!bare && <div className="mt-[16px] btn-row flex flex-wrap gap-[10px]">
          <A href={c.buy} className={`${btnBlue} justify-center px-[18px] max-[335px]:!px-[10px] py-[10px] text-[14px] max-sm:flex-1`}>{T("Peça agora")}</A>
          <A href={c.more} className="inline-flex items-center justify-center whitespace-nowrap rounded-[10px] border border-v-line bg-white px-[18px] max-[335px]:!px-[10px] py-[9px] font-heavy text-[14px] text-v-ink transition-colors hover:bg-v-sky max-sm:flex-1">{T("Saiba mais")}</A>
        </div>}
      </div>
    </article>
  );
}

/** Cabeçalho de seção com título à esquerda e botões à direita. */
function Head({ id, title, text, primary, secondary, children }: { id: string; title: string; text?: string; primary?: L; secondary?: L; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[16px] md:flex-row md:items-end md:justify-between">
      <div className="max-w-[720px]">
        <h2 id={id} className={h2}>{title}</h2>
        {text && <p className={lead}>{text}</p>}
        {children}
      </div>
      {(primary || secondary) && <div className="-mt-[24px] md:mt-0"><Buttons primary={primary} secondary={secondary} /></div>}
    </div>
  );
}

/* ── Tela 02 · Acquafy Voice + AI ───────────────────────────────────── */
export async function S02() {
  const T = await getT();
  const t = T(T02);
  return (
    <section aria-labelledby="t02" className={`${wrap} py-[2.5rem]`}>
      <div className="grid overflow-hidden rounded-[1rem] bg-[#f3f6fb] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="p-[clamp(1.5rem,3vw,2.5rem)]">
          <p className="mb-[12px] w-fit rounded-full bg-[#fff3d6] px-[12px] py-[4px] font-heavy text-[13px] text-[#8a5a00]">{t.status}</p>
          <p className={eyebrowCls}>{t.eyebrow}</p>
          <h2 id="t02" className={`${h2} mt-[14px]`}>{t.title}</h2>
          <p className={lead}>{t.text}</p>
          <Buttons primary={t.primary} secondary={t.secondary} />
        </div>
        <Video flat label={T("Vídeo de demonstração do Voice + AI")} src="/site/voice-ai-cena.webp" className="aspect-video" />
      </div>
    </section>
  );
}

/** Fileira de cartões com foto (Essentials, Professional, Platinum): 2 por vez no computador, 1 no celular. */
const row = "no-scrollbar -mx-[clamp(16px,3vw,40px)] mt-[24px] flex snap-x snap-mandatory gap-[clamp(12px,1.4vw,20px)] overflow-x-auto px-[clamp(16px,3vw,40px)] pb-[8px] [scroll-padding-inline:clamp(16px,3vw,40px)]";
export const rowItem = "w-[86vw] shrink-0 snap-start md:w-[72%] xl:w-[calc((100%-20px)/2)]";

/* ── Tela 03 · Neo Essentials (2 por vez no computador, 1 no celular) ─ */
export async function S03() {
  const T = await getT();
  const t = T(T03);
  return (
    <section aria-labelledby="t03" className={`${wrap} ${sec}`}>
      <WheelRow head={<Head id="t03" title={t.title} text={t.text} primary={t.primary} secondary={t.secondary} />} className={row}>
        {t.cards.map((c) => (
          <li key={c.name} className={rowItem}>
            <PhotoCard c={c} />
          </li>
        ))}
      </WheelRow>
    </section>
  );
}

/* ── Tela 04 · Acquafy WaaS ─────────────────────────────────────────── */
export async function S04({ id, secondary }: { id?: string; secondary?: L } = {}) {
  const T = await getT();
  const t = T(T04);
  return (
    <section id={id} aria-labelledby="t04" className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <ProblemSolution steps={t.steps} titleId="t04" h2={h2} lead={lead}>
          {/* celular: os dois preços lado a lado e mais compactos; computador como antes */}
          <dl className="mt-[16px] grid grid-cols-[repeat(auto-fit,minmax(calc(125px*var(--ts)),1fr))] gap-[8px] sm:mt-[20px] sm:flex sm:flex-wrap sm:gap-[12px]">
            {t.offer.map((o) => (
              <div key={o.label} className="rounded-[12px] border border-v-line bg-white px-[10px] py-[8px] sm:px-[18px] sm:py-[12px]">
                <dt className="text-[12px] text-v-muted sm:text-[13px]">{o.label} · {t.product}</dt>
                <dd className="whitespace-nowrap font-heavy text-[18px] max-[400px]:text-[17px] max-[370px]:text-[16px] leading-[24px] text-v-ink sm:text-[22px] sm:leading-[28px]">{o.value}{o.note && <span className="block text-[12px] font-normal leading-[16px] text-v-muted sm:ml-[6px] sm:inline sm:text-[13px]">{o.note}</span>}</dd>
              </div>
            ))}
          </dl>
          <Buttons primary={t.primary} secondary={secondary ? T(secondary) : t.secondary} />
      </ProblemSolution>
    </section>
  );
}

/* ── Tela 05 · Neo Professional (dois banners amplos) ───────────────── */
export async function S05() {
  const T = await getT();
  const t = T(T05);
  return (
    <section aria-labelledby="t05" className={`${wrap} ${sec}`}>
      <WheelRow head={<Head id="t05" title={t.title} text={t.text} />} className={row}>
        {t.cards.map((c) => (
          <li key={c.name} className={rowItem}>
            <PhotoCard c={c} hd={FRAME_HD_PRO} />
          </li>
        ))}
      </WheelRow>
    </section>
  );
}

/* ── Tela 06 · Neo Platinum (três famílias) ──────────────────────────── */
export async function S06() {
  const T = await getT();
  const t = T(T06);
  return (
    <section aria-labelledby="t06" className={`${wrap} ${sec}`}>
      <WheelRow
        head={<Head id="t06" title={t.title} text={t.text} />}
        className={row}
      >
        <PlatinumCards />
      </WheelRow>
    </section>
  );
}

/** Cartões com foto das linhas Essentials e Professional (os da home), reaproveitados na página Parceiros. */
export async function LineCards({ line, bare = false, item = rowItem }: { line: "essentials" | "professional"; bare?: boolean; item?: string }) {
  const T = await getT();
  const pro = line === "professional";
  return T(pro ? T05 : T03).cards.map((c) => (
    <li key={c.name} className={item}>
      <PhotoCard c={c} hd={pro ? FRAME_HD_PRO : undefined} bare={bare} />
    </li>
  ));
}

/** Cartões com as fotos do Neo Media nos locais (as mesmas da tela 10 da home), só com o nome (página Parceiros). */
const PLACES = ["Shopping", "Aeroporto", "Academia"];
export async function MediaCards({ item = rowItem }: { item?: string } = {}) {
  const T = await getT();
  return T10.scenes.map((sc, k) => (
    <li key={sc.img} className={item}>
      <PhotoCard c={{ name: "Neo Media", call: T(PLACES[k] ?? ""), price: "", img: sc.img, product: "", focus: "74% 40%", buy: "", more: "" }} bare tag />
    </li>
  ));
}

/** Cartões com foto dos três Platinum (os da home), reaproveitados na página Corporate Media. */
export async function PlatinumCards({ bare = false, item = rowItem }: { bare?: boolean; item?: string } = {}) {
  const T = await getT();
  return T(T06).cards.map((c) => (
    <li key={c.name} className={item}>
      <PhotoCard c={c} hd={FRAME_HD_PLAT} bare={bare} />
    </li>
  ));
}
/** A mesma fileira (WheelRow) da home, com outro cabeçalho. */
export function PlatinumRow({ head }: { head: React.ReactNode }) {
  return <WheelRow head={head} className={row}><PlatinumCards /></WheelRow>;
}

/* ── Tela 07 · Acquafy App (vídeo à esquerda, texto e lojas à direita) ─ */
export async function S07() {
  const T = await getT();
  const t = T(T07);
  return (
    <section aria-labelledby="t07" className={`${wrap} ${sec} grid items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]`}>
      {/* cada item da lista mostra a sua tela do app no celular */}
      <AppShowcase
        phone={t.phone}
        modules={t.modules}
        head={<><p className={eyebrowCls}>{t.eyebrow}</p><h2 id="t07" className={`${h2} mt-[14px]`}>{t.title}</h2><p className={lead}>{t.text}</p></>}
        actions={<Buttons primary={t.primary} secondary={t.secondary} />}
      />
    </section>
  );
}

/* ── Tela 08 · Experiência com a água ───────────────────────────────── */
export async function S08() {
  const T = await getT();
  const t = T(T08);
  return (
    <section aria-labelledby="t08" className={`${wrap} ${sec}`}>
      <div className="relative overflow-hidden rounded-[16px]">
        <Slot src={t.img} label={T("Vídeo: água para cada momento")} className="absolute inset-0 size-full" />
        <div className="relative grid gap-[24px] p-[clamp(24px,3vw,48px)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center">
          <div>
            <h2 id="t08" className={h2}>{t.title}</h2>
            <p className={lead}>{t.text}</p>
            <Buttons primary={t.primary} />
          </div>
          <div>
            <ul className="grid grid-cols-2 gap-[10px] sm:grid-cols-4">
              {t.types.map((w) => (
                <li key={w.main} className="overflow-hidden rounded-[12px] bg-white/90 text-center backdrop-blur">
                  <img alt="" src={w.img} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <p className="px-[8px] py-[10px] font-heavy text-[15px] leading-[20px] text-v-ink">{w.main}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Tela 09 · Tecnologia de filtragem ──────────────────────────────── */
export async function S09() {
  const T = await getT();
  const t = T(T09);
  return (
    <section aria-labelledby="t09" className={`${wrap} ${sec}`}>
      <FilterStages
        stages={t.stages}
        head={<><h2 id="t09" className={h2}>{t.title}</h2><p className={lead}>{t.text}</p><Buttons primary={t.primary} secondary={t.secondary} /></>}
      />
    </section>
  );
}

/* Tela 10 · Corporate Media. Computador: a altura do bloco (--h) define a foto, que fica presa pela direita; assim o
   Neo Media mantém posição e tamanho e ocupa sempre 0,61 × altura a partir da direita. A foto tem 110,13% da altura
   e sobe 10,13%: assim o produto (13,8% a 95,4% da foto) fica com a mesma distância do topo e da base (5,07% da
   altura, a maior possível com a foto cobrindo o bloco). O texto usa só o que sobra à esquerda e se adapta (quebra
   linhas) quando a tela estreita. No celular, foto em cima e texto embaixo. */
export async function S10() {
  const T = await getT();
  const t = T(T10);
  return (
    <section aria-labelledby="t10" className={`${wrap} ${sec}`}>
      <MediaScenes scenes={t.scenes} ads={t.ads}>
        <div className="relative flex h-full max-w-[640px] flex-col justify-center p-[clamp(24px,3.4vw,56px)] text-white max-sm:h-auto max-sm:p-[20px] max-sm:[&_.btn-row]:mt-[16px] max-sm:[&_.btn-row]:gap-[8px] sm:max-w-[min(640px,calc(100%-var(--h)*0.61))]">
          <p className={`${eyebrowCls} text-white after:bg-[#8fb4ff]`}>{t.eyebrow}</p>
          <h2 id="t10" className={`${h2} mt-[14px] text-white max-sm:mt-[10px] max-sm:text-[22px]`}>{t.title}</h2>
          <p className="mt-[10px] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-white max-sm:mt-[6px]">{t.text}</p>
          {/* blocos de vidro claro sobre a foto escurecida (mesmos da página Corporate Media, sem contorno) */}
          <ul className="mt-[clamp(20px,2.4vw,32px)] grid grid-cols-2 gap-[clamp(8px,1vw,14px)] max-sm:mt-[14px]">
            {t.benefits.map((b) => (
              <li key={b.title} className="flex min-h-[clamp(56px,5vw,72px)] items-center gap-[clamp(10px,1vw,14px)] rounded-[12px] bg-white/10 px-[clamp(12px,1.4vw,20px)] py-[12px] font-heavy text-[clamp(14px,1.2vw,18px)] leading-[1.25] backdrop-blur-[6px] max-sm:min-h-[48px] max-sm:py-[4px] max-sm:leading-[20px]">
                <Icon name={b.icon} size={30} stroke={1.4} className="shrink-0 text-[#8fb4ff] max-sm:size-[24px]" />
                {b.title}
              </li>
            ))}
          </ul>
          <Buttons primary={t.primary} secondary={t.secondary} light />
        </div>
      </MediaScenes>
    </section>
  );
}
/* Tela 11 · Acquafy Global Network: mapa da rede (gotas por categoria, filtros, busca, zoom), estilo Tesla Find Us.
   Dados de demonstração até a rede real (lib/network.ts); depois o desenho passa para o Google Maps. */
export async function S11() {
  const T = await getT();
  const t = T(T11);
  return (
    <section aria-labelledby="t11" className={`${wrap} ${sec}`}>
      <NetworkMap
        footer={
          <>
            <p className={eyebrowCls}>{t.eyebrow}</p>
            <h2 id="t11" className={`${h2} mt-[14px]`}>{t.title}</h2>
            <p className={lead}>{t.text}</p>
          </>
        }
        actions={<Buttons primary={t.primary} secondary={t.secondary} />}
      />
    </section>
  );
}
/* Tela 13 · fecho da home (layout da imagem de referência): três faixas seguidas.
   1) Rede Global: bloco de números azul (Numbers dark, mesmo padrão da Plataforma).
   2) Programa Global de Parceiros: título, frase, os 3 níveis com o selo de cada um e o botão.
   3) Fecho: faixa azul de chamada final, o mesmo padrão do fim das páginas (CtaBand). */
const TIERS = ["/site/product-silver-e.webp", "/site/product-gold-e.webp", "/site/product-platinum-e.webp"];
export async function S13() {
  const T = await getT();
  const g = T(GLOBAL), p = T(PARTNERS), c = T(CLOSING);
  return (
    <>
      {/* Rede Global no padrão do bloco de números azul (Numbers dark), com os números da Acquafy Platform */}
      <Numbers id="t13-global" title={T("Rede Global")} accent="Acquafy" text={g.text} dark stats={[
        { value: "180+", label: T("Preparado para + de 180 países") },
        { value: "16", label: T("Disponível em 16 idiomas") },
        { value: T("Recorrente"), label: T("Modelo de receita") },
      ]} />

      <section aria-labelledby="t13" className={`${wrap} pt-[clamp(28px,3vw,44px)]`}>
        <div className="flex flex-col gap-[24px] lg:flex-row lg:items-center lg:justify-between">
          <div className="lg:max-w-[440px]">
            <h2 id="t13" className="font-heavy text-[clamp(22px,2vw,30px)] leading-[1.15] text-v-ink">{p.title} <span className="text-azul">{p.accent}</span></h2>
            <p className="mt-[8px] text-[clamp(15px,1.1vw,17px)] leading-[1.5] text-v-text">{p.text}</p>
          </div>
          <ul className="grid flex-1 gap-[20px] sm:grid-cols-3 lg:max-w-[640px]">
            {p.items.map((it, k) => (
              <li key={it.title} className="flex items-center gap-[12px]">
                <img alt="" src={TIERS[k]} loading="lazy" className="size-[52px] shrink-0 object-contain" />
                <span>
                  <span className="block font-heavy text-[17px] leading-[1.3] text-v-ink">{it.title}</span>
                  <span className="block text-[15px] leading-[1.4] text-v-text">{it.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <A href={p.cta.href} className={`${btnBlue} shrink-0 self-start max-sm:w-full max-sm:justify-center lg:self-auto`}>{p.cta.label}<Icon name="arrow" size={18} /></A>
        </div>
      </section>

      {/* fecho no padrão da chamada final das páginas (CtaBand) */}
      <CtaBand title={c.title} accent="Acquafy" action={c.primary} secondary={c.secondary} />
    </>
  );
}

/* ── Tela 12 · Acessórios (os filtros estão na tela 09) ──────── */
export async function S12() {
  const T = await getT();
  return (
    <section aria-label={T("Acessórios")} className={`${wrap} ${sec}`}>
      {/* mesmo formato do bloco WaaS (tela 04): texto à esquerda no fundo claro, foto ocupando a direita */}
      {T(T12).map((b) => (
        <div key={b.eyebrow} className="grid overflow-hidden rounded-[1rem] bg-[#f3f6fb] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col justify-center p-[clamp(1.5rem,3vw,2.5rem)]">
            <p className={eyebrowCls}>{b.eyebrow}</p>
            <h2 className={`${h2} mt-[14px]`}>{b.title}</h2>
            <p className={lead}>{b.text}</p>
            <Buttons primary={b.primary} secondary={b.secondary} />
          </div>
          <img alt={T("Acessórios Acquafy: camisetas, bonés, garrafas, canecas, caderno e crachá")} src={b.img} loading="lazy" className="aspect-video size-full object-cover lg:aspect-auto lg:min-h-[420px]" />
        </div>
      ))}
    </section>
  );
}
