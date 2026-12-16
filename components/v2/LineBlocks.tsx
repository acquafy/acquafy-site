"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Group, Line, MeetFrame, Model } from "@/lib/lines-v2";
import { specRows, stats } from "@/lib/lines-v2";
import { alignTop, holdSnap } from "@/lib/align-top";
import { useSwipe, useTabInView } from "@/lib/use-swipe";
import PanelShow from "./PanelShow";
import AdShow, { FramedAds } from "./AdShow";
import Icon from "./Icon";
import Slot from "./Slot";
import FilterRow3D from "./FilterRow3D";
import FilterStages from "./FilterStages";
import { T07, T09 } from "@/lib/home-doc";
import AppShowcase from "./AppShowcase";
import A from "./A";
import { wrap } from "./wrap";
import Product3D, { preload3D } from "../site/Product3D";
import { model3d, panelFor } from "@/lib/models3d";
import { CORES } from "@/lib/catalog";
import WheelRow from "./WheelRow";
import WaterBg from "./WaterBg";
import { HEX } from "@/lib/demo";
import { useT } from "./LangProvider";
import type { T as TFn } from "@/lib/i18n";

// Blocos da página de linha no padrão da página de modelo da Tesla (tesla.com/model3), na identidade V2 da Acquafy:
// títulos azul-marinho centralizados, botões azuis, cartões de cantos 16, fundos claros (azul-céu).

const h2 = "font-heavy text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em] text-v-ink";
const lead = "mt-[10px] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-v-text";
const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover press";
const btnLine = "inline-flex items-center justify-center whitespace-nowrap rounded-[10px] border border-v-ink/80 bg-white px-[22px] py-[11px] font-heavy text-[15px] text-v-ink transition-colors hover:bg-v-sky press";
const sec = "pt-[clamp(56px,7vw,112px)]";
const img = (x: Model) => `/img/p/${x.id}.webp`;

/** Modelo pedido no endereço (?model=; links antigos usavam ?modelo=). */
const modelParam = () => { const q = new URLSearchParams(location.search); return q.get("model") ?? q.get("modelo"); };

/** Escolha de família + versão (Standard / SPARK / SPARK H₂), compartilhada por "Explore" e "Especificações". */
function usePick(groups: Group[]) {
  const [g, setG] = useState(0);
  const [v, setV] = useState(0);
  // ?model=<id> (links do menu): abre com esse modelo escolhido. Clicando no menu na própria página (o link só muda
  // a busca/âncora), o navegador não recarrega: escuta a troca de endereço e escolhe o modelo do mesmo jeito
  useEffect(() => {
    const apply = () => {
      const id = modelParam();
      if (!id) return;
      const gi = groups.findIndex((gr) => gr.versions.some((x) => x.id === id));
      if (gi < 0) return;
      setG(gi);
      setV(groups[gi].versions.findIndex((x) => x.id === id));
    };
    apply();
    // chegando de outra página com #models: o navegador pula para a âncora antes de a página montar (cai mais acima);
    // vai de novo até o Explore depois que tudo assentou
    // (os blocos de cima mudam de altura enquanto carregam: segue a âncora por até 2,5 s ou até a pessoa rolar)
    let raf = 0;
    const stop = () => { clearTimeout(raf); for (const e of ["wheel", "touchstart", "keydown"]) removeEventListener(e, stop); };
    if (modelParam() && location.hash) {
      const end = performance.now() + 2500;
      const go = () => {
        const el = document.getElementById(location.hash.slice(1));
        if (el && Math.abs(el.getBoundingClientRect().top) > 2) el.scrollIntoView({ behavior: "instant" });
        if (performance.now() < end) raf = window.setTimeout(go, 50); else stop();
      };
      for (const e of ["wheel", "touchstart", "keydown"]) addEventListener(e, stop, { passive: true });
      raf = window.setTimeout(go, 0);
    }
    addEventListener("popstate", apply);
    addEventListener("acquafy-modelo", apply);
    return () => { stop(); removeEventListener("popstate", apply); removeEventListener("acquafy-modelo", apply); };
  }, [groups]);
  const group = groups[g];
  const model = group.versions[Math.min(v, group.versions.length - 1)];
  return { g, v, group, model, pickG: (k: number) => { setG(k); setV(0); }, setV };
}
type Picker = ReturnType<typeof usePick>;
const versionLabel = (x: Model, group: Group) => (group.versions.length > 1 ? x.name.replace(group.name, "").trim() || "Standard" : x.name);

/* ── 1 · Conheça a linha: título central e cartões altos com foto (ambientes) que deslizam para o lado ── */
// Produto nos cartões "Conheça a linha": altura e base comuns (frações da altura do cartão), centrado na largura.
const MEET_H = 0.35, MEET_B = 0.6;
function meetFrame(f: MeetFrame): CSSProperties {
  const k = (f.h ?? MEET_H) / (f.bottom - f.top);
  return { height: `${k * 100}%`, aspectRatio: f.ratio, left: "50%", top: `${(f.b ?? MEET_B) * 100}%`, transform: `translate(${-f.cx * 100}%, ${-f.bottom * 100}%)` };
}

/** Também usado na página Corporate Media (locais do Neo Media): só precisa do título, do texto e dos cartões. */
export function Meet({ line }: { line: Pick<Line, "meet"> }) {
  const T = useT();
  return (
    <section aria-labelledby="meet-t" className={sec}>
      {/* mesmo comportamento dos cartões da home: rolando para baixo, os cartões passam para o lado */}
      <WheelRow
        head={
          <header className={`${wrap} text-center`}>
            <h2 id="meet-t" className={h2}>{line.meet.title}</h2>
            <p className={`${lead} mx-auto max-w-[720px]`}>{line.meet.text}</p>
          </header>
        }
        className="no-scrollbar mx-auto mt-[clamp(24px,3vw,40px)] flex max-w-[1440px] snap-x snap-mandatory gap-[clamp(12px,1.2vw,18px)] overflow-x-auto px-[clamp(16px,3vw,40px)] pb-[8px] [scroll-padding-inline:clamp(16px,3vw,40px)]"
      >
        {line.meet.cards.map((c, ci) => (
          <li key={c.title} className="relative aspect-[3/4] w-[72vw] shrink-0 snap-start overflow-hidden rounded-[16px] sm:w-[40vw] lg:w-[calc((min(100vw,1440px)-80px-54px)/4)]">
            {c.img && c.frame ? (
              <>
                {/* mesmo esquema dos cartões da home: atrás, a foto desfocada cobre o cartão; na frente, a foto enquadrada pelo
                    produto (mesma altura e base em todos). A linha vermelha aparece só onde a foto não cobre o cartão. */}
                <img alt="" aria-hidden src={c.img} loading="lazy" className="absolute inset-0 size-full scale-110 object-cover blur-[24px]" />
                {c.ads?.quad
                  ? <FramedAds img={c.img} quad={c.ads.quad} ads={c.ads.srcs} alt={c.title} style={meetFrame(c.frame)} start={ci} />
                  : <img alt="" src={c.img} loading="lazy" className="absolute max-w-none outline outline-2 outline-[#ff2d2d]" style={meetFrame(c.frame)} />}
              </>
            ) : c.img && c.ads ? (
              <AdShow img={c.img} rect={c.ads} ads={c.ads.srcs} alt={c.title} />
            ) : c.img ? (
              <img alt="" src={c.img} loading="lazy" className="absolute inset-0 size-full object-cover" />
            ) : (
              <Slot label={T("Foto: {t}").replace("{t}", c.title)} className="absolute inset-0 size-full" />
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-[10px] bg-[linear-gradient(0deg,rgba(11,29,74,.7),rgba(11,29,74,0))] px-[20px] pb-[20px] pt-[48px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.2] text-white">
              <Icon name={c.icon} size={24} stroke={1.5} />
              {c.title}
            </div>
          </li>
        ))}
      </WheelRow>
    </section>
  );
}

/** Abas segmentadas (Tesla: "Model 3 · Premium · Performance"): fundo cinza-azulado e a escolhida em branco. */
function Seg({ items, active, onPick, label, small = false, col = false }: { items: string[]; active: number; onPick: (k: number) => void; label: string; small?: boolean; col?: boolean }) {
  const list = useRef<HTMLDivElement>(null);
  useTabInView(list, active);
  return (
    <div ref={list} role="tablist" aria-label={label} className={`no-scrollbar mx-auto flex max-w-full overflow-x-auto rounded-[10px] bg-v-sky p-[3px] ${col ? "lg:mx-0 lg:w-full lg:flex-col" : ""}`}>
      {items.map((t, k) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={k === active}
          onClick={() => onPick(k)}
          className={`shrink-0 whitespace-nowrap rounded-[8px] transition-colors ${small ? "min-w-[96px] px-[14px] py-[6px] text-[13px]" : "min-w-[clamp(110px,11vw,164px)] px-[18px] py-[9px] text-[14px]"} ${items.length > 3 ? "max-sm:min-w-[92px]" : ""} ${k === active ? "bg-white font-heavy text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.10)]" : "text-v-text hover:text-v-ink"}`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** Embaixo do seletor: o nome do tipo de água com o ícone, só no que o produto tem (o sufixo SPARK / H₂ já está no seletor). */
function Suffixes({ m }: { m: Pick<Model, "gas" | "h2"> }) {
  const T = useT();
  const tags = [...(m.gas ? [{ icon: "co2", text: T("Água com gás") }] : []), ...(m.h2 ? [{ icon: "h2", text: T("Água hidrogenada") }] : [])];
  if (!tags.length) return null;
  return (
    <ul className="flex w-full flex-col items-start gap-[8px] rounded-[10px] bg-v-sky px-[14px] py-[10px]" aria-label={T("Opções de água")}>
      {tags.map((t) => (
        <li key={t.text} className="inline-flex items-center gap-[8px] text-[13px] font-heavy text-v-ink">
          <span className="text-azul"><Icon name={t.icon} size={20} stroke={1.4} /></span>
          {t.text}
        </li>
      ))}
    </ul>
  );
}

/* ── 2 · Explore os modelos (Tesla: "Explore Model 3"): título, abas, foto do produto em estúdio e, embaixo,
 *       o nome à esquerda e os três números à direita. Depois de passar das abas, a troca segue no balão suspenso. ── */
export function Explore({ line, p }: { line: Line; p: Picker }) {
  const T = useT();
  // todos os 3D da linha (e as telas das versões) já carregam ao abrir a página: trocar de produto é imediato
  useEffect(() => {
    const all = line.models.flatMap((g) => {
      const m = model3d(`/img/p/${g.versions[0].id}.webp`);
      if (!m) return [];
      return g.versions.map((x) => {
        const suf = x.id.slice(g.versions[0].id.length);
        return { url: m.url, screen: m.screen?.includes("/panel-") ? panelFor(m.screen, suf) : m.screen && suf ? m.screen.replace(".webp", `${suf}.webp`) : m.screen };
      });
    });
    preload3D(all);
  }, [line]);
  const st = T(stats(p.model));
  const st0 = stats(p.model); // rótulos originais, só para escolher o tamanho do número
  const ver = p.group.versions.length > 1 ? versionLabel(p.model, p.group) : "";
  const base = p.group.versions[0].id;
  const m0 = model3d(`/img/p/${base}.webp`);
  // a tela muda com a versão (as SPARK mostram as opções de água com gás), como na demonstração 3D
  const suf = p.model.id.slice(base.length); // "", "-spark" ou "-spark-h2"
  // cores do corpo (Essentials e Professional; os Platinum são de aço inox, cor única)
  const [ci, setCi] = useState(() => Math.max(0, CORES.findIndex((c) => c.slug === "wt")));
  const colours = p.model.material === "Aço inox" || p.model.material === T("Aço inox") ? [] : CORES;
  const colour = colours[ci] ? HEX[colours[ci].slug] ?? null : null;
  // painel por versão: Essentials e Professional usam os painéis 6X1 / 7X1 / 7X1H / 8X1; os Platinum, as telas premium
  const m3 = m0 && { ...m0, screen: m0.screen?.includes("/panel-") ? panelFor(m0.screen, suf) : m0.screen && suf ? m0.screen.replace(".webp", `${suf}.webp`) : m0.screen };
  return (
    <section id="models" aria-labelledby="explore-t" className={`${sec}`}>
      {/* estúdio cinza-azulado (como o da Tesla): destaca o produto branco e o aço, sem competir com eles.
          O bloco inteiro cabe na tela (abaixo do menu de 56 px e da tarja de 48 px) e a rolagem encaixa nele. */}
      {/* o bloco fica parado 7 giros da roda (~700 px) antes de a página seguir, tanto para baixo quanto para cima */}
      {/* fundo de água que segue o mouse (a mesma da demonstração 3D): cor e efeito preenchem a seção inteira, em todas as linhas */}
      <div className="xp relative snap-start scroll-mt-[104px] bg-[#e5ecf0]">
      <WaterBg />
      <div className="xp-in flex flex-col pb-[clamp(20px,2.4vh,36px)] pt-[clamp(16px,2.6vh,36px)]">
        <div className={`${wrap} shrink-0 text-center`}>
          <h2 id="explore-t" className={h2}>{T("Explore a {linha}").replace("{linha}", line.name)}</h2>
        </div>
        <div className={`${wrap} relative flex min-h-0 flex-1 flex-col items-center justify-center py-[clamp(8px,2vh,24px)]`}>
          {/* abas: no celular embaixo do título; no computador em coluna à direita, para o produto ficar livre no meio */}
          <div id="models-tabs" className="z-10 mb-[8px] flex w-full max-w-full shrink-0 flex-col items-center gap-[8px] lg:absolute lg:right-[clamp(16px,3vw,40px)] lg:top-1/2 lg:mb-0 lg:w-[clamp(150px,13vw,190px)] lg:-translate-y-1/2 lg:items-stretch">
            <Seg col label={T("Modelos da linha")} items={line.models.map((x) => x.name)} active={p.g} onPick={p.pickG} />
            {p.group.versions.length > 1 && <Seg col small label={T("Versões")} items={p.group.versions.map((x) => T(versionLabel(x, p.group)))} active={p.v} onPick={p.setV} />}
            <Suffixes m={p.model} />
            {m3 && <ZoomButtons on />}
          </div>
          {m3 ? (
            // 3D do corpo da família (o mesmo para Standard, SPARK e SPARK H₂)
            <Product3D swap drag externalZoom fit="height" align="bottom" colour={colour} model={m3} co2={p.model.gas} label={p.model.name.replace(/^Neo /, "")} fallback={img(p.model)} alt={p.model.name} className="xp-3d h-full w-full" />
          ) : (
            <img key={p.model.id} alt={p.model.name} src={img(p.model)} className="t-fade h-full max-h-[440px] w-auto max-w-full object-contain drop-shadow-[0_24px_30px_rgba(11,29,74,.18)]" />
          )}
          {/* cores: no computador em coluna à esquerda; no celular em linha embaixo do produto */}
          {m3 && colours.length > 1 && (
            <div className="z-10 mt-[8px] flex shrink-0 flex-col items-center gap-[8px] lg:absolute lg:left-[clamp(16px,3vw,40px)] lg:top-1/2 lg:mt-0 lg:-translate-y-1/2 lg:items-start">
              <div role="radiogroup" aria-label={T("Cor")} className="flex gap-[10px] lg:flex-col">
                {colours.map((c, k) => (
                  <button
                    key={c.slug}
                    type="button"
                    role="radio"
                    aria-checked={k === ci}
                    aria-label={T(c.name)}
                    title={T(c.name)}
                    onClick={() => setCi(k)}
                    // a cor exata do produto no 3D, chapada (o degradê lavava as cores), com contorno para as claras
                    style={{ background: HEX[c.slug] ?? c.gradient }}
                    className={`size-[30px] rounded-full border border-black/20 transition-shadow ${k === ci ? "shadow-[0_0_0_2px_#fff,0_0_0_3.5px_#393c41]" : "hover:shadow-[0_0_0_2px_#fff,0_0_0_3.5px_rgba(57,60,65,.35)]"}`}
                  />
                ))}
              </div>
              <p className="text-[13px] text-v-text">{colours[ci] && T(colours[ci].name)}</p>
            </div>
          )}
        </div>
        <div className={`${wrap} shrink-0`}>
        <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-[20px] lg:flex-row lg:items-end lg:justify-between">
          <div className="max-lg:text-center">
            <p className="text-[clamp(28px,2.6vw,40px)] leading-[1.1] text-v-ink">
              <span className="font-heavy">{p.group.name}</span>
              {ver && ver !== "Standard" && <span className="ml-[10px] italic text-v-text">{T(ver)}</span>}
            </p>
            <p className="mt-[6px] text-[15px] text-v-text">{p.group.kind}</p>
          </div>
          {/* celular: os números em colunas iguais e as medidas (texto longo) numa linha só, na largura toda */}
          <ul className="grid w-full grid-cols-[repeat(calc(var(--n)-1),minmax(0,1fr))] divide-x divide-v-line lg:w-auto lg:grid-cols-[repeat(var(--n),auto)]" style={{ "--n": st.length } as CSSProperties}>
            {st.map((s, si) => (
              <li key={s.label} className={`px-[clamp(8px,1.1vw,18px)] max-lg:text-center lg:first:pl-0 lg:last:pr-0 ${st0[si].label.includes("×") ? "max-lg:col-span-full max-lg:mt-[14px] max-lg:!border-l-0 max-lg:border-t max-lg:border-v-line max-lg:pt-[14px]" : ""}`}>
                <p className={`font-heavy leading-[1.1] text-v-ink lg:whitespace-nowrap ${st0[si].label.includes("×") ? "text-[20px] lg:text-[clamp(15px,1.35vw,21px)]" : "text-[clamp(20px,1.8vw,28px)]"}`}>{s.value}</p>
                <p className="mt-[6px] text-[14px] leading-[1.3] text-v-text lg:whitespace-nowrap lg:text-[12px]">{s.label}</p>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
      </div>
    </section>
  );
}

/* ── 3 · Diferenciais: imagem grande e lista de itens; o item escolhido abre o texto (Tesla: "Our Most Affordable") ── */
// Itens que só valem para algumas versões: SPARK (água com gás) e H₂ (água hidrogenada) seguem o produto escolhido no balão.
const fits = (icon: string, x: Model) => (icon === "co2" || icon === "spark" ? x.gas : icon === "h2" ? x.h2 : true);

/** Os 4 filtros numa frase: siglas e o que fazem juntos (UF: PPF, ACF, UFF e AAF; RO: PPF, ACF, ROF e AAF; textos completos em lib/checkin.ts). */
const filtrosResumo = (m: Pick<Model, "filtragem">, T: TFn) =>
  /RO/.test(m.filtragem)
    ? T("PPF, ACF, ROF e AAF retêm sujeira e cloro e entregam água de alta pureza, alcalina e antioxidante.")
    : T("PPF, ACF, UFF e AAF retêm sujeira e cloro, removem vírus e bactérias e deixam a água alcalina e antioxidante.");

// (os dados chegam traduzidos: vale também o título traduzido)
const isFiltro = (it: { icon: string; title: string }, T: TFn) => it.icon === "layers" && (/^Filtragem/.test(it.title) || it.title === T("Filtragem avançada")); // não pega o "Aço Inox" do Platinum, que usa o mesmo ícone

/** Vídeos em sequência (um termina, entra o próximo; no fim volta ao primeiro). Sem som. Com um só, fica em loop.
 *  A foto de espera é o 1º quadro do vídeo (mesmo nome, .webp). */
function VideoSeq({ srcs, className = "" }: { srcs: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const src = srcs[i % srcs.length];
  return (
    <video key={src} src={src} poster={src.replace(/\.mp4$/, ".webp")} autoPlay muted playsInline loop={srcs.length === 1}
      onEnded={() => setI((n) => (n + 1) % srcs.length)} aria-hidden className={className} />
  );
}

export function Features({ line, p }: { line: Line; p: Picker }) {
  const T = useT();
  // a filtragem do produto escolhido entra nos diferenciais (antes ficava nos números de baixo do Explore)
  const f = { ...line.features, items: line.features.items.filter((it) => fits(it.icon, p.model) && !it.hide?.includes(p.model.id) && (!it.only || it.only.includes(p.model.id))).map((it) => (isFiltro(it, T) && (it.text === "(RO / Osmose Reversa)" || it.text === T("(RO / Osmose Reversa)")) && !/RO/.test(p.model.filtragem) ? { ...it, text: T("(UF / Ultrafiltração)") } : it)).map((it) => (it.steps ? { ...it, steps: it.steps.filter((st) => (!st.icon || fits(st.icon, p.model)) && !st.hide?.includes(p.model.id)).map((st) => (st.imgBy?.[p.model.id] ? { ...st, img: st.imgBy[p.model.id] } : st)) } : it)).map((it) => (it.imgBy?.[p.model.id] ? { ...it, img: it.imgBy[p.model.id] } : it)) };
  const n = f.items.length;
  const outer = useRef<HTMLElement>(null);
  // cada item é uma fatia de rolagem; item com `steps` (ex.: tipos de água) tem uma fatia por etapa
  const counts = f.items.map((it) => Math.max(1, it.steps?.length ?? 0));
  const total = counts.reduce((a, b) => a + b, 0);
  const starts = counts.map((_, i) => counts.slice(0, i).reduce((a, b) => a + b, 0));
  const [sel, setK] = useState(0);
  const s = Math.min(sel, total - 1);
  let k = 0;
  while (k < n - 1 && s >= starts[k + 1]) k++;
  const j = s - starts[k];
  const step = f.items[k].steps?.[j];
  // as opções abrem com a rolagem para baixo, uma por vez: o bloco fica fixo na tela e cada "fatia" de rolagem abre a próxima
  // (voltando a rolagem, voltam as anteriores). O clique continua valendo: leva a rolagem até a fatia da opção.
  const FATIA = 300; // rolagem de cada opção, em px: 3 giros da rodinha do mouse trocam a opção
  // abaixo de 1024 px a foto e a lista não cabem juntas numa tela fixa: o bloco fica no fluxo normal e o clique escolhe a opção
  const [big, setBig] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setBig(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    const el = outer.current;
    if (!el || !big) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const run = el.offsetHeight - window.innerHeight + 104; // rolagem total com o bloco fixo
      if (run <= 0) return;
      const t = Math.min(0.9999, Math.max(0, (104 - r.top) / run));
      setK(Math.min(total - 1, Math.floor(t * total)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [total, big]);
  // trocar o produto muda a quantidade de fatias (itens e etapas que o modelo tem): o item aberto continua o mesmo
  // (e a etapa, se o novo modelo também tiver); no computador a rolagem vai, sem animação, para a fatia dele
  const openRef = useRef<{ t: string; l?: string } | null>(null);
  const totalRef = useRef(total);
  useLayoutEffect(() => {
    const was = openRef.current;
    if (totalRef.current !== total && was) {
      totalRef.current = total;
      const i = f.items.findIndex((x) => x.title === was.t);
      if (i >= 0) {
        const q = Math.max(0, f.items[i].steps?.findIndex((st) => st.label === was.l) ?? 0);
        const slice = starts[i] + q;
        setK(slice);
        const el = outer.current;
        // só move a rolagem se a pessoa está dentro desta seção (trocando pelo menu lateral daqui). Trocando em outra
        // seção (ex.: Explore, acima), a tela fica onde está; antes ela era levada para cá
        const r = el?.getBoundingClientRect();
        if (el && big && r && r.top <= 110 && r.bottom >= window.innerHeight - 10) {
          holdSnap(); // a página mudou de altura: o encaixe puxaria a tela de volta para o topo da seção
          const run = el.offsetHeight - window.innerHeight + 104;
          const top = el.getBoundingClientRect().top + window.scrollY - 104;
          window.scrollTo({ top: top + ((slice + 0.5) / total) * run, behavior: "instant" });
        }
        return;
      }
    }
    totalRef.current = total;
    openRef.current = { t: f.items[k].title, l: step?.label };
  });
  const goTo = (i: number, sub = 0) => {
    const slice = starts[i] + sub;
    const el = outer.current;
    if (!el || !big) return setK(slice);
    const run = el.offsetHeight - window.innerHeight + 104;
    const top = el.getBoundingClientRect().top + window.scrollY - 104;
    holdSnap(); // perto do começo da seção o encaixe puxava a tela de volta ao topo dela (o clique parecia não funcionar)
    window.scrollTo({ top: top + ((slice + 0.5) / total) * run, behavior: "smooth" });
  };
  const filterLabels = ["ppf", "acf", /RO/.test(p.model.filtragem) ? "rof" : "uff", "aaf"].map((c) => `/site/filtros/${c}.webp`);
  const has3d = f.items.some((it) => it.filters3d);
  // troca sem animação: no computador as fotos simples da seção ficam todas montadas, uma sobre a outra, e só a do item
  // aberto aparece. Montar a foto a cada troca deixava um quadro vazio (o fundo de água piscava) até ela decodificar
  const plain = (it: (typeof f.items)[number]) => !it.panel && !it.ads && !it.duo && !it.videos?.length && !it.filters3d && !it.steps;
  const photos = [...new Set(f.items.flatMap((it) => [...(it.steps ?? []).map((st) => st.img), plain(it) ? it.img : undefined]).filter((x): x is string => !!x))];
  const cur = step ? step.img : plain(f.items[k]) ? f.items[k].img : undefined;
  // as outras mídias (tela LCD, app) montam na troca: já ficam baixadas e decodificadas para aparecerem na hora
  useEffect(() => {
    for (const it of f.items) for (const src of [it.panel || it.ads ? it.img : undefined, ...(it.duo ?? []), ...(it.ads?.srcs ?? [])]) if (src && !src.startsWith("ad:")) { const im = new Image(); im.src = src; im.decode().catch(() => {}); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);
  const media = (
    <>
      {step ? (
        step.img ? big ? null : <img key={`${k}-${j}`} alt={T("Água {tipo}").replace("{tipo}", step.label.toLowerCase())} src={step.img} className="absolute inset-0 size-full object-cover" />
          : <Slot key={`${k}-${j}`} label={T("Foto: água {tipo}").replace("{tipo}", step.label.toLowerCase())} className="absolute inset-0 size-full" />
      ) : f.items[k].filters3d ? (
        /* os filtros em 3D da home: PPF, ACF, UFF ou ROF (conforme o modelo) e AAF. No computador ficam sempre montados
           (embaixo, só escondidos): remontar a cada troca deixava o bloco vazio até o 3D carregar de novo */
        big ? null : <FilterRow3D key={k} alt={T("Filtros do {nome}").replace("{nome}", p.model.name)} labels={filterLabels} className="absolute inset-0 size-full" />
      ) : f.items[k].videos?.length ? (
        <VideoSeq key={k} srcs={f.items[k].videos!} className="absolute inset-0 size-full object-cover" />
      ) : f.items[k].duo ? (
        /* App do sistema Acquafy, de frente: iOS e Android lado a lado (telas do próprio sistema) */
        <div key={k} className="absolute inset-0 flex items-center justify-center gap-[clamp(14px,2.6vw,36px)] bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)] p-[clamp(10px,2.4vh,26px)]">
          <img alt={T("App Acquafy no iPhone")} src={f.items[k].duo![0]} className="h-full w-auto min-w-0 object-contain drop-shadow-[0_14px_28px_rgba(11,29,74,.22)]" />
          <img alt={T("App Acquafy no Android")} src={f.items[k].duo![1]} className="h-full w-auto min-w-0 object-contain drop-shadow-[0_14px_28px_rgba(11,29,74,.22)]" />
        </div>
      ) : f.items[k].ads && f.items[k].img ? (
        /* Neo Media: foto aproximada na tela, com os anúncios trocando dentro dela */
        <div key={k} className="absolute inset-0"><AdShow img={f.items[k].img!} rect={f.items[k].ads!} ads={f.items[k].ads!.srcs} alt="Tela do Neo Media" /></div>
      ) : f.items[k].panel && f.items[k].img ? (
        /* foto aproximada na tela do produto, com as telas do painel trocando (conforme a versão escolhida) */
        <div key={k} className="absolute inset-0"><PanelShow img={f.items[k].img!} ratio={f.items[k].panel!.ratio} rect={f.items[k].panel!} gas={p.model.gas} h2={p.model.h2} /></div>
      ) : f.items[k].img ? (
        big ? null : <img key={k} alt="" src={f.items[k].img} className="absolute inset-0 size-full object-cover" />
      ) : (
        <Slot key={k} label={T("Foto: {t}").replace("{t}", f.items[k].title)} className="absolute inset-0 size-full" />
      )}
    </>
  );
  // celular: cada item é um toggle (abre e fecha) com a foto dentro, e o item tocado vai para o topo da tela
  const [shut, setShut] = useState(false);
  // dedo: arrastar a foto do item aberto passa as etapas dele (tipos de água)
  const items = useRef<HTMLUListElement>(null);
  useSwipe(items, (d) => { if (f.items[k].steps?.[j + d]) setK(s + d); }, big);
  const dense = n > 8; // só o modelo com muitos itens fica compacto; com menos itens (ex.: Neo Media) volta ao tamanho padrão
  const toggle = (i: number, li: HTMLElement | null) => {
    if (big) return goTo(i);
    const was = shut ? -1 : k;
    if (i === was) return setShut(true);
    const prev = was >= 0 && was < i ? (li?.parentElement?.children[was] as HTMLElement | undefined) : undefined;
    const above = prev ? prev.offsetHeight - (prev.querySelector("button")?.offsetHeight ?? 0) : 0; // o que fecha acima (textos + foto)
    setShut(false);
    setK(starts[i]);
    alignTop(li, above);
  };
  return (
    <section ref={outer} aria-labelledby="feat-t" className={wrap} style={big ? { height: `calc(100svh - 104px + ${total * FATIA}px)` } : undefined}>
      <div className="flex flex-col justify-center py-[clamp(16px,3vh,40px)] lg:sticky lg:top-[104px] lg:h-[calc(100svh-104px)]">
        <header className="max-w-[760px]">
          <h2 id="feat-t" className={h2}>{f.title}</h2>
          <p className={lead}>{f.text}</p>
        </header>
        <div className={`mt-[clamp(20px,3vh,40px)] grid min-h-0 gap-[clamp(20px,3vw,48px)] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center ${dense ? "lg:flex-1 lg:grid-rows-[minmax(0,1fr)]" : ""}`}>
          {/* computador: foto fixa ao lado da lista; no celular ela vai dentro do item aberto (toggle).
              Lista longa (Platinum): a foto ocupa toda a altura que sobra na tela, até o formato 4:3 */}
          <div className={dense ? "max-lg:hidden lg:flex lg:min-h-0 lg:items-center lg:self-stretch lg:[container-type:size]" : "contents"}>
          <div className={`relative w-full overflow-hidden rounded-[16px] max-lg:hidden ${dense ? "lg:h-[min(100cqh,75cqw)]" : "aspect-[4/3] max-h-[52svh] lg:aspect-[16/11]"}`}>
            {big && has3d && <FilterRow3D alt={T("Filtros do {nome}").replace("{nome}", p.model.name)} labels={filterLabels} className={`absolute inset-0 size-full ${!step && f.items[k].filters3d ? "" : "invisible"}`} />}
            {big && photos.map((src) => <img key={src} alt={src === cur ? (step ? T("Água {tipo}").replace("{tipo}", step.label.toLowerCase()) : f.items[k].title) : ""} aria-hidden={src !== cur} src={src} decoding="sync" className={`absolute inset-0 size-full object-cover ${src === cur ? "" : "opacity-0"}`} />)}
            {media}
          </div>
          </div>
          {/* lista longa (Platinum, 11 itens): no computador os botões ficam mais baixos, para caber na altura da foto */}
          <ul ref={items} className="flex flex-col">
            {f.items.map((it, i) => (
              <li key={it.title} className="border-b border-v-line last:border-b-0">
                <button type="button" aria-expanded={i === k && !(shut && !big)} onClick={(e) => toggle(i, e.currentTarget.closest("li"))} className={`flex w-full items-center gap-[14px] py-[14px] text-left ${dense ? "lg:gap-[12px] lg:py-[clamp(3px,0.6vh,12px)]" : ""}`}>
                  <span className={`${i === k ? "text-azul" : "text-v-muted"} ${dense ? "lg:[&>svg]:size-[clamp(20px,3vh,26px)]" : ""}`}><Icon name={isFiltro(it, T) ? "filters" : it.icon} size={28} stroke={1.4} /></span>
                  <span className={`flex-1 font-heavy text-[clamp(16px,1.3vw,20px)] leading-[1.25] ${dense ? "lg:text-[clamp(15px,min(1.2vw,2.4vh),20px)] lg:leading-[1.2]" : ""} ${i === k ? "text-v-ink" : "text-v-text"}`}>{it.title}</span>
                  <span className={`text-v-muted transition-transform duration-300 lg:hidden ${i === k && !shut ? "rotate-180" : ""}`}><Icon name="chevron" size={18} /></span>
                </button>
                {i === k && (big || !shut) && isFiltro(it, T) && (
                  /* resumo em um parágrafo, como os outros itens: a lista toda deixava o bloco mais alto que a imagem */
                  <p className={`t-fade -mt-[6px] pb-[14px] lg:pl-[42px] text-[15px] leading-[1.5] text-v-text ${dense ? "lg:-mt-[2px] lg:pb-[8px] lg:pl-[calc(clamp(20px,3vh,26px)+12px)] lg:text-[14px] lg:leading-[1.4]" : ""}`}>
                    <b className="font-heavy text-v-ink">{p.model.filtragem}:</b> {filtrosResumo(p.model, T)}{it.info && <> {it.info}</>}
                  </p>
                )}
                {i === k && (big || !shut) && it.steps && (
                  /* etapas do item: a da foto atual fica marcada; o clique leva a rolagem até ela */
                  <div className={`t-fade -mt-[4px] flex flex-wrap items-center gap-[8px] pb-[14px] lg:pl-[42px] ${dense ? "lg:-mt-[2px] lg:gap-[6px] lg:pb-[8px] lg:pl-[calc(clamp(20px,3vh,26px)+12px)]" : ""}`}>
                    {it.steps.map((st, q) => (
                      <button key={st.label} type="button" aria-pressed={q === j} onClick={() => goTo(i, q)}
                        className={`rounded-full px-[14px] py-[6px] text-[15px] leading-[1.3] ${dense ? "lg:px-[12px] lg:py-[4px] lg:text-[14px]" : ""} transition-colors ${q === j ? "bg-azul font-heavy text-white" : "bg-[#eef2f8] text-v-text hover:text-v-ink"}`}>
                        {st.label}
                      </button>
                    ))}
                    {step?.note && <span className="t-fade w-full pt-[4px] text-[15px] leading-[1.5] text-v-text">{step.note}</span>}
                  </div>
                )}
                {i === k && (big || !shut) && !isFiltro(it, T) && it.text && <p className={`t-fade -mt-[6px] pb-[14px] lg:pl-[42px] text-[15px] leading-[1.5] text-v-text ${dense ? "lg:-mt-[2px] lg:pb-[8px] lg:pl-[calc(clamp(20px,3vh,26px)+12px)] lg:text-[14px] lg:leading-[1.4]" : ""}`}>{it.text}</p>}
                {/* celular: a foto do item aberto, dentro dele */}
                {!big && i === k && !shut && (
                  <div data-panel className="relative mb-[14px] aspect-[4/3] w-full overflow-hidden rounded-[16px] lg:hidden">{media}</div>
                )}
              </li>
            ))}
          </ul>
        </div>
        {f.note && <p className="mt-[12px] text-[12px] text-v-muted">{f.note}</p>}
      </div>
    </section>
  );
}

/* ── 4 · Sempre conectado: texto e itens do app ao lado do celular (Tesla: "Always Connected") ── */
export function Connected({ line }: { line: Line }) {
  const T = useT();
  const a = line.app;
  const t7 = T(T07);
  // o mesmo bloco do app da home (tela 07): cada funcionalidade com a sua tela no celular e os blocos de informação,
  // inclusive as do Voice; a foto do Voice não entra aqui (já aparece no bloco acima)
  return (
    <section aria-labelledby="app-t" className={`${wrap} ${sec} grid items-center gap-[clamp(24px,4vw,64px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]`}>
      <AppShowcase
        modules={t7.modules}
        head={<><h2 id="app-t" className={h2}>{a.title}</h2><p className={lead}>{a.text}</p></>}
        actions={
          <div className="mt-[24px] btn-row flex flex-wrap gap-[12px]">
            <A href={t7.primary.href} className={btnBlue}>{t7.primary.label}<Icon name="arrow" size={18} /></A>
            <A href={t7.secondary.href} className={btnLine}>{t7.secondary.label}</A>
          </div>
        }
      />
    </section>
  );
}

/* ── 5 · Filtragem: o mesmo bloco de filtros da home (cartões dos estágios + filtros em 3D + água ao fundo). É a
   o cartão do 3º estágio mostra o filtro do modelo escolhido (UFF ou ROF). ── */
export function Filtration({ line, p }: { line: Line; p?: Picker }) {
  const T = useT();
  const t = T(T09);
  // linha só com osmose reversa (Platinum): o 3º estágio mostra só o ROF, sem a chave UFF/ROF.
  // Se o modelo escolhido é UF (Neo Media, dentro da Platinum), mostra só o UFF
  const lineRO = line.filters.onlyRO ?? line.models.flatMap((g) => g.versions).every((m) => /RO/.test(m.filtragem));
  // com modelo escolhido (páginas de linha), o 3º estágio mostra só o filtro desse modelo, sem a chave UFF/ROF nem a nota de modelos
  const onlyUF = p ? !/RO/.test(p.model.filtragem) : false;
  const onlyRO = p ? !onlyUF : lineRO;
  const stages = useMemo(
    () => (onlyRO || onlyUF ? t.stages.map((s) => { const drop = onlyRO ? "UFF" : "ROF"; const f = s.filters.filter((x) => x.code !== drop).map((x) => ({ ...x, note: undefined })); return f.length === s.filters.length ? s : { ...s, code: onlyRO ? "ROF" : "UFF", name: onlyRO ? T("Osmose reversa") : T("Ultrafiltração"), thumbs: s.thumbs.filter((x) => !x.includes(drop)), filters: f }; }) : t.stages),
    [onlyRO, onlyUF, t.stages, T],
  );
  const text = onlyUF && lineRO ? line.filters.text.replace("osmose reversa", "ultrafiltração").replace(T("osmose reversa"), T("ultrafiltração")) : line.filters.text;
  return (
    <section aria-labelledby="filt-t" className={`${wrap} ${sec}`}>
      <FilterStages
        stages={stages}
        head={<>
          <h2 id="filt-t" className={h2}>{line.filters.title}</h2>
          <p className={lead}>{text}</p>
          <div className="mt-[24px] btn-row flex flex-wrap gap-[12px]">
            <A href={t.primary.href} className={btnBlue}>{t.primary.label}<Icon name="arrow" size={18} /></A>
            <A href={t.secondary.href} className={btnLine}>{t.secondary.label}</A>
          </div>
        </>}
      />
    </section>
  );
}

/* ── 6 · Especificações: abas, foto do produto e tabela em dois grupos (Tesla: "Model 3 Specs") ── */
export function Specs({ p }: { p: Picker }) {
  const T = useT();
  const groups = T(specRows(p.model));
  // 3D do modelo escolhido, com a tela da versão (mesma regra da seção Explore)
  const base = p.group.versions[0].id, suf = p.model.id.slice(base.length), m0 = model3d(`/img/p/${base}.webp`);
  const m3 = m0 && { ...m0, screen: m0.screen?.includes("/panel-") ? panelFor(m0.screen, suf) : m0.screen && suf ? m0.screen.replace(".webp", `${suf}.webp`) : m0.screen };
  return (
    <section id="specs" aria-labelledby="spec-t" className={`${wrap} ${sec} scroll-mt-[104px] pb-[clamp(56px,7vw,112px)]`}>
      <header className="text-center">
        <h2 id="spec-t" className={h2}>{T("Especificações")}</h2>
      </header>
      <div className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(20px,3vw,48px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
        <div className="grid place-items-center rounded-[16px] bg-[radial-gradient(70%_80%_at_50%_45%,#ffffff_0%,#eef4fd_60%,#e2ebf8_100%)] p-[clamp(20px,3vw,40px)] lg:sticky lg:top-[80px]">
          {m3 ? (
            // o mesmo 3D da seção Explore (gira arrastando), na cor branca
            <div className="h-[clamp(240px,26vw,400px)] w-full">
              <Product3D swap drag zoomable={false} fit="height" align="bottom" colour={HEX.wt ?? null} model={m3} co2={p.model.gas} label={p.model.name.replace(/^Neo /, "")} fallback={img(p.model)} alt={p.model.name} className="h-full w-full" />
            </div>
          ) : (
            <img key={p.model.id} alt={p.model.name} src={img(p.model)} loading="lazy" className="t-fade h-[clamp(240px,26vw,400px)] w-auto max-w-full object-contain" />
          )}
        </div>
        <div className="grid gap-x-[clamp(20px,3vw,48px)] gap-y-[28px] sm:grid-cols-2">
          {groups.map((gr) => (
            <dl key={gr.title}>
              <p className="font-heavy text-[17px] text-v-ink">{gr.title}</p>
              {gr.rows.map(([k, val]) => (
                <div key={k} className="border-b border-v-line py-[12px]">
                  <dt className="text-[13px] text-v-muted">{k}</dt>
                  <dd className="mt-[2px] text-[15px] leading-[1.4] text-v-ink">{val}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 7 · Chamada final: foto da linha com o nome e os botões (Tesla: "Design Yours · Request a Call") ── */
/** Balão suspenso à direita com a escolha do modelo e da versão: aparece depois de descer além das abas de "Explore" até antes da chamada final,
 *  para trocar o produto (foto, números e especificações) sem voltar à seção. */
function ZoomButtons({ on }: { on: boolean }) {
  const T = useT();
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const h = (e: Event) => setZoomed(!!(e as CustomEvent).detail?.zoomed);
    window.addEventListener("acq-zoom-state", h);
    return () => window.removeEventListener("acq-zoom-state", h);
  }, []);
  const send = (a: string) => window.dispatchEvent(new CustomEvent("acq-zoom", { detail: a }));
  const b = "grid size-[34px] place-items-center rounded-full border border-black/10 bg-white/90 text-[20px] leading-none text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.14)] backdrop-blur transition-colors hover:bg-white";
  return (
    <div role="group" aria-label={T("Zoom do produto")} aria-hidden={!on} className="mt-[8px] flex items-center justify-center gap-[6px]">
      <button type="button" tabIndex={on ? 0 : -1} onClick={() => send("in")} aria-label={T("Aproximar")} title={T("Aproximar (Ctrl + roda do mouse, ou pinça)")} className={b}>+</button>
      <button type="button" tabIndex={on ? 0 : -1} onClick={() => send("out")} aria-label={T("Afastar")} title={T("Afastar")} className={b}>−</button>
      {zoomed && <button type="button" tabIndex={on ? 0 : -1} onClick={() => send("reset")} aria-label={T("Voltar ao tamanho original")} title={T("Voltar ao tamanho original")} className="grid h-[28px] place-items-center rounded-full border border-black/10 bg-white/90 px-[9px] text-[12px] text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.14)] backdrop-blur hover:bg-white">1×</button>}
    </div>
  );
}

function Picker({ line, p }: { line: Line; p: Picker }) {
  const T = useT();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      // Só depois que as abas de "Explore" saem da tela (embaixo do menu de 56 px), até antes da chamada final.
      const a = document.getElementById("models-tabs");
      const b = document.getElementById("end-t")?.closest("section");
      if (!a) return;
      const h = window.innerHeight;
      setOn(a.getBoundingClientRect().bottom < 104 && (!b || b.getBoundingClientRect().top > h * 0.6));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);
  const [min, setMin] = useState(false);
  // No celular/tablet começa recolhido (só o botão com ícone), para não cobrir o texto.
  useEffect(() => { if (window.innerWidth < 1024) setMin(true); }, []);
  const item = (active: boolean, small = false) =>
    `w-full whitespace-nowrap rounded-full text-left transition-colors ${small ? "px-[10px] py-[4px] text-[12px]" : "px-[10px] py-[5px] text-[13px]"} ${active ? "bg-v-sky font-heavy text-v-ink" : "text-v-muted hover:text-v-ink"}`;
  const shell = `bg-white/90 shadow-[0_4px_16px_rgba(11,29,74,.10)] ring-1 ring-v-line/70 backdrop-blur`;
  const wrap = `fixed right-[clamp(12px,1.6vw,24px)] z-40 flex flex-col items-end transition-[opacity,transform] duration-300 max-lg:bottom-[16px] lg:top-[120px] ${on ? "opacity-100" : "pointer-events-none translate-x-[16px] opacity-0"}`;
  if (min)
    return (
      <div className={wrap}>
      <button type="button" aria-label={T("Escolher o produto")} aria-hidden={!on} tabIndex={on ? 0 : -1} onClick={() => setMin(false)} className={`${shell} grid size-[40px] place-items-center rounded-full text-v-ink hover:text-azul`}>
        <Icon name="layers" size={22} stroke={1.5} />
      </button>
      </div>
    );
  return (
    <div className={wrap}>
    <aside aria-label={T("Escolha do produto")} aria-hidden={!on} className={`${shell} flex flex-col gap-[1px] rounded-[16px] p-[4px]`}>
      <button type="button" aria-label={T("Recolher")} tabIndex={on ? 0 : -1} onClick={() => setMin(true)} className="ml-auto grid size-[22px] place-items-center rounded-full text-v-muted transition-colors hover:text-v-ink">
        <Icon name="right" size={14} stroke={1.6} />
      </button>
      <div role="tablist" aria-label={T("Modelo")} className="flex flex-col gap-[1px]">
        {line.models.map((x, k) => (
          <button key={x.name} type="button" role="tab" aria-selected={k === p.g} tabIndex={on ? 0 : -1} onClick={() => p.pickG(k)} className={item(k === p.g)}>{x.name}</button>
        ))}
      </div>
      {p.group.versions.length > 1 && (
        <div role="tablist" aria-label={T("Versão")} className="mt-[3px] flex flex-col gap-[1px] border-t border-v-line/70 pt-[4px]">
          {p.group.versions.map((x, k) => (
            <button key={x.id} type="button" role="tab" aria-selected={k === p.v} tabIndex={on ? 0 : -1} onClick={() => p.setV(k)} className={item(k === p.v, true)}>{T(versionLabel(x, p.group))}</button>
          ))}
        </div>
      )}
    </aside>
    </div>
  );
}

/** Tarja transparente logo abaixo do menu (Tesla: "Model 3 · Order Now"): nome da linha e os botões de pedido e
 *  especificações. Aparece depois do banner e some na chamada final, que tem os próprios botões. */
function Bar({ line, p }: { line: Line; p: Picker }) {
  const T = useT();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      const a = document.getElementById("meet-t")?.closest("section");
      const b = document.getElementById("end-t")?.closest("section");
      if (!a) return;
      setOn(a.getBoundingClientRect().top < 104 && (!b || b.getBoundingClientRect().top > window.innerHeight * 0.6));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);
  // com a tarja visível, ela ocupa o lugar do menu; o menu volta com o mouse no topo da tela e some ao sair
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (!on) { setPeek(false); return; }
    const move = (e: MouseEvent) => setPeek((v) => (v ? e.clientY < 120 : e.clientY < 18));
    // sem mouse (celular/tablet): o menu volta ao rolar para cima e some ao rolar para baixo
    let last = scrollY;
    const scroll = () => {
      const d = scrollY - last;
      if (Math.abs(d) < 12) return;
      // rolagem feita pelo toggle (alignTop) não mexe no menu: a tarja desceria sobre o título
      if (!document.documentElement.dataset.snapHold) setPeek(d < 0);
      last = scrollY;
    };
    const touch = matchMedia("(hover: none)").matches;
    if (touch) addEventListener("scroll", scroll, { passive: true });
    else addEventListener("mousemove", move, { passive: true });
    return () => { removeEventListener("mousemove", move); removeEventListener("scroll", scroll); };
  }, [on]);
  useEffect(() => {
    const r = document.documentElement;
    if (on && !peek) r.dataset.hdr = "hide"; else delete r.dataset.hdr;
    return () => { delete r.dataset.hdr; };
  }, [on, peek]);
  return (
    <div data-line-bar aria-hidden={!on} className={`fixed inset-x-0 ${on && !peek ? "top-0" : "top-[56px]"} z-30 border-b border-v-line/60 bg-white/70 backdrop-blur-md transition-[opacity,transform,top] duration-300 ${on ? "opacity-100" : "pointer-events-none -translate-y-[8px] opacity-0"}`}>
      <div className={`${wrap} flex h-[48px] items-center justify-between gap-[12px]`}>
        <p className="truncate text-[15px] text-v-ink">
          <span className="font-heavy">{line.name}</span>
          <span aria-hidden className="mx-[8px] text-v-line">|</span>
          <span key={p.model.id} className="t-fade text-v-text">{p.model.name}</span>
        </p>
        <div className="flex shrink-0 gap-[8px]">
          <A href="#specs" tabIndex={on ? 0 : -1} className="press inline-flex items-center whitespace-nowrap rounded-[8px] border border-v-ink/70 bg-white/80 px-[14px] py-[6px] font-heavy text-[13px] text-v-ink transition-colors hover:bg-white max-sm:hidden">{T("Especificações")}</A>
          <A href={p.model.buy} tabIndex={on ? 0 : -1} className="press inline-flex items-center gap-[6px] whitespace-nowrap rounded-[8px] bg-azul px-[14px] py-[7px] font-heavy text-[13px] text-white transition-colors hover:bg-azul-hover">{T("Peça agora")}<Icon name="arrow" size={15} /></A>
        </div>
      </div>
    </div>
  );
}

/** Página inteira da linha (depois do banner). */
export default function LineBlocks({ line }: { line: Line }) {
  const p = usePick(line.models);
  return (
    <>
      <Meet line={line} />
      <Explore line={line} p={p} />
      <Features line={line} p={p} />
      <Connected line={line} />
      <Filtration line={line} p={p} />
      <Specs p={p} />
      <Picker line={line} p={p} />
      <Bar line={line} p={p} />
    </>
  );
}
