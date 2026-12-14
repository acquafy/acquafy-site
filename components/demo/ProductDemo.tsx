"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DemoChapter, DemoLine, DemoProduct } from "@/lib/demo";
import { useT } from "@/components/v2/LangProvider";

// Demonstração do produto guiada pela rolagem, na identidade do site NEW.
// O 3D roda em public/demo/engine.js (three.js pela CDN); esta página monta o texto, a troca de produto e as cores.

type Engine = {
  start: (c: HTMLCanvasElement) => boolean;
  load: (url: string, o: { body: string | null; screen: string | null; colour: string | null; label: string | null }) => Promise<boolean>;
  setColour: (hex: string) => void;
  setScreen: (url: string | null) => void;
  refresh: () => void;
};
declare global {
  interface Window {
    AcquafyDemo?: Engine;
  }
}

const LINES: DemoLine[] = ["Essentials", "Premium", "Media"];

function useEngine(canvas: React.RefObject<HTMLCanvasElement | null>) {
  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ready = () => {
      const e = window.AcquafyDemo;
      if (!e || !canvas.current) return setFailed(true);
      if (!e.start(canvas.current)) return setFailed(true);
      setEngine(e);
    };
    if (window.AcquafyDemo) return ready();
    window.addEventListener("acquafy-demo-ready", ready, { once: true });
    const s = document.createElement("script");
    s.type = "module";
    s.src = "/demo/engine.js";
    s.onerror = () => setFailed(true);
    document.body.appendChild(s);
    return () => window.removeEventListener("acquafy-demo-ready", ready);
  }, [canvas]);

  return { engine, failed, setFailed };
}

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-[2px] shrink-0 text-azul">
    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const h2 = "font-heavy text-[clamp(28px,2.78vw,40px)] leading-[1.2] text-t-title";
const lead = "mt-[8px] text-[14px] leading-[20px] text-t-text sm:text-[17px] sm:leading-[24px]";

export default function ProductDemo({ products: raw, children }: { products: DemoProduct[]; children?: React.ReactNode }) {
  const T = useT();
  // textos traduzidos; a linha (Essentials · Premium · Media) fica como está, porque é comparada com LINES
  const products = useMemo(() => T(raw).map((x, k) => ({ ...x, line: raw[k].line })), [T, raw]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { engine, failed, setFailed } = useEngine(canvas);
  const [pi, setPi] = useState(() => Math.max(0, products.findIndex((p) => p.id === "neo-ultra")));
  const [ci, setCi] = useState(() => products[Math.max(0, products.findIndex((p) => p.id === "neo-ultra"))].colour);
  const [vi, setVi] = useState(0);
  // Link direto para um produto (menu "Saiba mais"): /demo?produto=<família> ou ?modelo=<versão>
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get("modelo") ?? q.get("produto");
    if (!id) return;
    const k = products.findIndex((x) => x.id === id || x.variants.some((y) => y.id === id));
    if (k < 0) return;
    setPi(k);
    setCi(products[k].colour);
    setVi(Math.max(0, products[k].variants.findIndex((y) => y.id === id)));
  }, [products]);
  const [footer, setFooter] = useState(false);
  const footerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string>("hero");
  const p = products[pi];
  const v = p.variants[Math.min(vi, p.variants.length - 1)];

  // Troca de modelo: carrega o arquivo 3D (ou reaproveita), põe a tela da versão e recalcula as âncoras da rolagem
  useEffect(() => {
    if (!engine) return;
    let alive = true;
    setLoading(true);
    engine
      .load(v.model, { body: p.body, screen: v.screen, colour: p.colours[ci]?.hex ?? null, label: v.name.replace(/^Neo /, "") })
      .then((ok) => {
        if (!alive) return;
        setLoading(false);
        if (!ok) setFailed(true);
      });
    requestAnimationFrame(() => engine.refresh());
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a cor tem efeito próprio
  }, [engine, p, v, setFailed]);

  useEffect(() => {
    const c = p.colours[ci];
    if (engine && c?.hex) engine.setColour(c.hex);
  }, [engine, p, ci]);

  // Capítulo na tela: o texto aparece
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive((e.target as HTMLElement).dataset.key!)), {
      rootMargin: "-45% 0px -45% 0px",
    });
    document.querySelectorAll("[data-key]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pi]);

  // Rodapé: fechado por padrão (a página termina nas versões); abre só pelo botão e rola até ele
  useEffect(() => {
    if (!engine) return;
    engine.refresh();
    if (footer) footerRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [engine, footer]);

  const pick = (k: number, j = 0) => {
    if (k !== pi) setCi(products[k].colour);
    setPi(k);
    setVi(j);
  };
  // Todos os modelos de uma linha, na ordem do catálogo (família → versões)
  const models = (line: DemoLine) =>
    products.flatMap((x, k) => (x.line === line ? x.variants.map((y, j) => ({ k, j, family: x.name, name: y.name, id: y.id })) : []));
  const lineModels = models(p.line);

  return (
    <>
      {/* Palco fixo: estúdio claro, produto em 3D (ou o recorte, se não houver WebGL) */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,#eef2f5_0%,#e8eef2_35%,#e8eef2_100%)]">
        <canvas ref={canvas} className="absolute inset-0 size-full" />
        {failed && (
          <img alt="" src={v.img} className="absolute bottom-[14vh] left-1/2 h-[56vh] max-w-[80vw] -translate-x-1/2 object-contain" />
        )}
        {loading && !failed && (
          <div className="absolute bottom-[40vh] left-1/2 h-[2px] w-[120px] -translate-x-1/2 overflow-hidden bg-t-line">
            <div className="h-full w-1/2 animate-pulse bg-azul" />
          </div>
        )}
      </div>

      {/* Troca de produto, logo abaixo do cabeçalho: linha (Essentials · Premium · Media) e, ao lado, o modelo que aparece na tela */}
      <nav aria-label={T("Produto")} className="fixed inset-x-0 top-[56px] z-40 border-b border-t-line/70 bg-white/85 backdrop-blur-md">
        <div className="no-scrollbar t-gutter flex h-[48px] items-center justify-center gap-[16px] overflow-x-auto max-[560px]:justify-start">
          <div role="group" aria-label={T("Linha")} className="flex shrink-0 items-center gap-[4px]">
            {LINES.map((line) => {
              const first = models(line)[0];
              const on = p.line === line;
              return (
                <button
                  key={line}
                  type="button"
                  aria-pressed={on}
                  disabled={!first}
                  onClick={() => first && !on && pick(first.k, first.j)}
                  className={`shrink-0 rounded-[4px] px-[12px] py-[4px] font-heavy text-[14px] leading-[24px] transition-colors ${
                    on ? "bg-black/5 text-t-title" : "text-t-muted hover:bg-black/5 hover:text-t-title"
                  }`}
                >
                  {T(line)}
                </button>
              );
            })}
          </div>
          <span aria-hidden className="h-[20px] w-px shrink-0 bg-t-line" />
          <label className="relative flex shrink-0 items-center">
            <span className="sr-only">{T("Modelo")}</span>
            <select
              value={`${pi}:${Math.min(vi, p.variants.length - 1)}`}
              onChange={(e) => {
                const [k, j] = e.target.value.split(":").map(Number);
                pick(k, j);
              }}
              disabled={lineModels.length < 2}
              className="h-[32px] cursor-pointer appearance-none rounded-[4px] border border-t-line bg-white pl-[12px] pr-[32px] font-heavy text-[14px] leading-[24px] text-t-title transition-colors hover:border-t-title focus-visible:border-t-title disabled:cursor-default disabled:hover:border-t-line"
            >
              {products.map((x, k) =>
                x.line !== p.line ? null : x.variants.length > 1 ? (
                  <optgroup key={x.id} label={x.name}>
                    {x.variants.map((y, j) => (
                      <option key={y.id} value={`${k}:${j}`}>{y.name}</option>
                    ))}
                  </optgroup>
                ) : (
                  <option key={x.id} value={`${k}:0`}>{x.variants[0].name}</option>
                ),
              )}
            </select>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className="pointer-events-none absolute right-[12px] text-t-muted">
              <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </label>
        </div>
      </nav>

      <main className="relative z-10" aria-live="polite">
        {/* Abertura: nome no alto, botões embaixo, produto no meio */}
        <section data-shot="hero" data-key="hero" className="relative flex h-screen min-h-[560px] flex-col items-center justify-between px-[16px] pb-[48px] pt-[140px] text-center">
          <div data-hero-top>
            <h1 className="font-heavy text-[clamp(40px,4.45vw,64px)] leading-[1.1] text-t-title">{v.name}</h1>
            <p className="mt-[4px] text-[14px] leading-[20px] text-t-text sm:text-[17px] sm:leading-[24px]">{p.subtitle}</p>
            <p className="mt-[2px] text-[14px] text-t-muted">{T("{preco} ou {aluguel}").replace("{preco}", v.price).replace("{aluguel}", v.lease)}</p>
          </div>
          <div data-hero-bottom className="flex w-full max-w-[420px] gap-[12px]">
            <a href={v.href} className="t-btn t-btn-blue flex-1">{T("Encomendar")}</a>
            <a href={p.more} className="t-btn t-btn-white flex-1 shadow-[inset_0_0_0_1px_#d0d1d2]">{T("Saiba mais")}</a>
          </div>
        </section>

        {p.chapters
          .filter((c) => c.kind !== "versoes")
          .map((c, k) => (
            <Chapter key={`${p.id}-${c.id}`} c={c} side={k % 2 ? "right" : "left"} on={active === c.id}>
              {c.kind === "cores" && (
                <Colours
                  colours={p.colours}
                  ci={ci}
                  onPick={setCi}
                />
              )}
            </Chapter>
          ))}

        <Versions p={p} vi={Math.min(vi, p.variants.length - 1)} onPick={setVi} />
      </main>

      {children && (
        <>
          <div className="relative z-10 flex justify-center pb-[24px]">
            <button
              type="button"
              aria-expanded={footer}
              aria-controls="demo-rodape"
              onClick={() => setFooter((o) => !o)}
              className="flex items-center gap-[8px] rounded-[4px] bg-white/80 px-[16px] py-[8px] font-heavy text-[14px] leading-[20px] text-t-title shadow-[inset_0_0_0_1px_#d0d1d2] backdrop-blur-md transition-colors hover:bg-white"
            >
              {footer ? T("Fechar rodapé") : T("Abrir rodapé")}
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={`transition-transform ${footer ? "rotate-180" : ""}`}>
                <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div id="demo-rodape" ref={footerRef} hidden={!footer} className="relative z-10 bg-white">
            {children}
          </div>
        </>
      )}
    </>
  );
}

function Chapter({ c, side, on, children }: { c: DemoChapter; side: "left" | "right"; on: boolean; children?: React.ReactNode }) {
  return (
    <section data-shot={c.kind} data-side={side} data-key={c.id} aria-labelledby={`cap-${c.id}`} className="relative h-[210vh] max-[820px]:h-[190vh]">
      <div className={`t-gutter sticky top-0 flex h-screen items-center pt-[124px] max-[820px]:items-end max-[820px]:pb-[24px] ${side === "right" ? "min-[821px]:justify-end" : ""}`}>
        <div
          className={`w-full rounded-[8px] transition-[opacity,transform] duration-500 motion-reduce:transition-none min-[821px]:max-w-[420px] max-[820px]:bg-white/90 max-[820px]:p-[20px] max-[820px]:backdrop-blur-md ${
            on ? "translate-y-0 opacity-100" : "translate-y-[16px] opacity-0"
          }`}
        >
          <p className="text-[14px] leading-[20px] text-t-muted">{c.eyebrow}</p>
          <h2 id={`cap-${c.id}`} className={`${h2} mt-[4px]`}>{c.title}</h2>
          {c.text && <p className={lead}>{c.text}</p>}
          {c.items && (
            <ul className="mt-[16px] flex flex-col gap-[8px]">
              {c.items.map((t) => (
                <li key={t} className="flex gap-[8px] text-[14px] leading-[20px] text-t-text">
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          )}
          {c.stats && (
            <dl className="mt-[20px] grid grid-cols-3 gap-[16px] border-t border-t-line pt-[16px]">
              {c.stats.map((s) => (
                <div key={s.label}>
                  <dt className="font-heavy text-[20px] leading-[28px] text-t-title sm:text-[24px] sm:leading-[32px]">{s.value}</dt>
                  <dd className="text-[12px] leading-[16px] text-t-text sm:text-[14px] sm:leading-[20px]">{s.label}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

function Colours({ colours, ci, onPick }: { colours: DemoProduct["colours"]; ci: number; onPick: (k: number) => void }) {
  const T = useT();
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-[20px]">
      <ul className="flex flex-wrap gap-[8px]" aria-label={T("Cores")}>
        {colours.map((c, k) => (
          <li key={c.name}>
            <button
              type="button"
              aria-pressed={k === ci}
              disabled={colours.length === 1}
              onClick={() => {
                onPick(k);
                setMsg(T("Cor selecionada: {cor}.").replace("{cor}", c.name));
              }}
              className={`flex h-[40px] items-center gap-[8px] rounded-[4px] border bg-white pl-[6px] pr-[12px] font-heavy text-[14px] text-t-title transition-colors disabled:cursor-default ${
                k === ci ? "border-t-title" : "border-t-line hover:border-t-title"
              }`}
            >
              <span className="size-[28px] rounded-full border border-black/15" style={{ backgroundImage: c.gradient }} />
              {c.name}
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="mt-[8px] min-h-[20px] text-[14px] text-t-muted">{msg}</p>
    </div>
  );
}

/** Fecho: versões em lista à esquerda, produto à direita. Uma versão escolhida, um botão. */
function Versions({ p, vi, onPick }: { p: DemoProduct; vi: number; onPick: (k: number) => void }) {
  const T = useT();
  const c = p.chapters.find((x) => x.kind === "versoes")!;
  const v = p.variants[vi];
  return (
    <section data-shot="versoes" data-side="left" data-key={c.id} aria-labelledby="cap-versoes" className="t-gutter relative flex h-screen min-h-[640px] items-center pt-[108px] max-[820px]:items-end max-[820px]:pb-[24px]">
      <div className="w-full rounded-[8px] min-[821px]:max-w-[440px] max-[820px]:bg-white/90 max-[820px]:p-[20px] max-[820px]:backdrop-blur-md">
        <p className="text-[14px] leading-[20px] text-t-muted">{c.eyebrow}</p>
        <h2 id="cap-versoes" className={`${h2} mt-[4px]`}>{c.title}</h2>
        {c.text && <p className={lead}>{c.text}</p>}
        <ul role="radiogroup" aria-label={T("Versão")} className="mt-[20px] flex flex-col gap-[8px]">
          {p.variants.map((x, k) => (
            <li key={x.name}>
              <button
                type="button"
                role="radio"
                aria-checked={k === vi}
                onClick={() => onPick(k)}
                className={`flex w-full items-center justify-between gap-[16px] rounded-[4px] border bg-white px-[16px] py-[12px] text-left transition-colors ${
                  k === vi ? "border-t-title" : "border-t-line hover:border-t-title"
                }`}
              >
                <span>
                  <span className="block font-heavy text-[14px] leading-[20px] text-t-title sm:text-[17px] sm:leading-[24px]">{x.name}</span>
                  {x.funcoes && <span className="block text-[14px] leading-[20px] text-t-muted">{x.funcoes}</span>}
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-heavy text-[14px] leading-[20px] text-t-title sm:text-[17px] sm:leading-[24px]">{x.price}</span>
                  <span className="block text-[12px] leading-[16px] text-t-muted">{T("ou {aluguel}").replace("{aluguel}", x.lease)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-[16px] flex gap-[12px]">
          <a href={v.href} className="t-btn t-btn-blue flex-1">{T("Encomendar")}</a>
          <a href={p.more} className="t-btn t-btn-white flex-1 shadow-[inset_0_0_0_1px_#d0d1d2]">{T("Saiba mais")}</a>
        </div>
      </div>
    </section>
  );
}
