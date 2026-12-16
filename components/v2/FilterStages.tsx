"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import StreamVideo from "./StreamVideo";
import { useT } from "./LangProvider";
import { useSwipe } from "@/lib/use-swipe";
import { settle } from "@/lib/settle";

// Tela 09: texto | cartões de transição dos estágios (referência: carrossel "Rise - Motion UI Design"). O cartão
// ativo fica grande na frente (filtro em 3D + descrição); os vizinhos, menores, atrás à esquerda e à direita. Na troca
// o da frente encolhe e vai para trás, o vizinho cresce e vem para a frente. No computador o bloco fica preso e o
// scroll troca o estágio (UFF e ROF dividem o mesmo cartão: primeiro um, depois o outro). 3D: public/site/filters3d.js.

type Filter = { code: string; title: string; desc: string; label: string; note?: string };
type Stage = { code: string; name: string; thumbs: string[]; filters: Filter[] };
export type Inst = { show(labels: string[], focus: number, animate: boolean): void; preload(labels: string[]): void; destroy(): void };
type Api = { mount(c: HTMLCanvasElement): Promise<Inst> };
declare global {
  interface Window { AcquafyFilters?: Api }
}

const WAIT = 300; // espera no fim, depois do último filtro (3 giros da roda)
const STEP = 250; // scroll por filtro, igual para todas as trocas (o 1º também espera só isso)

const STEP_TOUCH = 120; // dedo: um gesto por filtro
const WAIT_TOUCH = 90;
const TOUCH = "(max-width: 767px), (max-width: 1023px) and (pointer: coarse)";

let loading: Promise<Api | null> | null = null;
export function lib(): Promise<Api | null> {
  if (window.AcquafyFilters) return Promise.resolve(window.AcquafyFilters);
  loading ??= new Promise((done) => {
    addEventListener("acquafy-filters-ready", () => done(window.AcquafyFilters ?? null), { once: true });
    const s = document.createElement("script");
    s.type = "module";
    s.src = "/site/filters3d.js";
    s.onerror = () => done(null);
    document.body.appendChild(s);
  });
  return loading;
}

export default function FilterStages({ stages, head }: { stages: Stage[]; head: ReactNode }) {
  const T = useT();
  const steps = stages.flatMap((s, si) => s.filters.map((_, fi) => ({ si, fi })));
  const [step, setStep] = useState(0);
  const [inst, setInst] = useState<Inst | null>(null);
  const [seen, setSeen] = useState(false);
  const [vid, setVid] = useState(false); // vídeo de fundo: só carrega quando a seção está chegando
  const track = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { si, fi } = steps[step];
  const st = stages[si];
  const f = st.filters[fi];

  // prepara o 3D quando a seção está chegando; a entrada só começa quando ela aparece de fato
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let alive = true, mine: Inst | null = null;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setVid(true);
      const api = await lib().catch(() => null);
      if (!api || !alive || !canvas.current) return;
      try { mine = await api.mount(canvas.current); } catch { return; }
      if (!alive) return mine.destroy();
      mine.preload(stages.flatMap((s) => s.filters.map((x) => x.label)));
      setInst(mine);
    }, { rootMargin: "600px 0px" });
    const vis = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); vis.disconnect(); } }, { threshold: 0.35 });
    near.observe(el);
    vis.observe(card.current!);
    return () => { alive = false; near.disconnect(); vis.disconnect(); mine?.destroy(); };
  }, [stages]);

  // troca de cartão: o 3D do novo estágio já entra (sobe girando) enquanto os cartões andam
  useEffect(() => {
    if (!inst || !seen) return;
    inst.show(st.filters.map((x) => x.label), fi, !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [inst, seen, st, fi]);

  // o scroll escolhe o filtro, com a roda no computador e com o dedo no celular (o bloco fica preso enquanto troca).
  // Celular: o texto de cima sobe e o bloco para com o cartão inteiro à vista, encostado embaixo.
  const [pin, setPin] = useState<number | null>(null); // celular: ponto em que o bloco prende
  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px)");
    const touch = matchMedia(TOUCH);
    const measure = () => setPin(touch.matches && card.current ? Math.min(72, document.documentElement.clientHeight - card.current.offsetHeight - 8) : null);
    const onScroll = () => {
      if (!(wide.matches || touch.matches) || !track.current || !card.current) return;
      // quanto o cartão já andou dentro da faixa presa = scroll percorrido desde que prendeu
      const done = card.current.getBoundingClientRect().top - track.current.getBoundingClientRect().top;
      setStep(Math.min(steps.length - 1, Math.max(0, touch.matches ? Math.round(done / STEP_TOUCH) : Math.floor(done / STEP))));
    };
    measure();
    onScroll();
    const ro = new ResizeObserver(measure);
    ro.observe(card.current!);
    addEventListener("resize", measure);
    // ao soltar o dedo, a página para num filtro
    const offSettle = settle(() => {
      if (!touch.matches || !track.current || !card.current) return [];
      const at = scrollY + track.current.getBoundingClientRect().top - (parseFloat(getComputedStyle(card.current).top) || 0);
      return steps.map((_, i) => at + STEP_TOUCH * i);
    });
    addEventListener("scroll", onScroll, { passive: true });
    wide.addEventListener("change", onScroll);
    return () => { ro.disconnect(); offSettle(); removeEventListener("resize", measure); removeEventListener("scroll", onScroll); wide.removeEventListener("change", onScroll); };
  }, [steps.length]);

  const go = (k: number, n = 0) => {
    const target = steps.findIndex((x) => x.si === k && x.fi === n);
    if ((matchMedia("(min-width: 1024px)").matches || pin !== null) && track.current && card.current) {
      const top = parseFloat(getComputedStyle(card.current).top) || 0;
      const y = track.current.getBoundingClientRect().top + scrollY - top + (pin !== null ? STEP_TOUCH * target : STEP * target + STEP / 2);
      scrollTo({ top: y, behavior: "smooth" });
    } else setStep(target);
  };

  const deck = useRef<HTMLDivElement>(null);
  useSwipe(deck, (d) => { const to = steps[step + d]; if (to) go(to.si, to.fi); });

  // posição de cada cartão em relação ao ativo: 0 na frente, ±1 atrás dos lados, o resto escondido atrás
  const place = (d: number) => {
    const a = Math.abs(d), sg = Math.sign(d);
    if (a === 0) return { transform: "translateX(-50%) scale(1)", zIndex: 3, opacity: 1 };
    if (a === 1) return { transform: `translateX(calc(-50% + ${sg * 58}%)) scale(0.74)`, zIndex: 2, opacity: 1 };
    return { transform: `translateX(calc(-50% + ${sg * 90}%)) scale(0.5)`, zIndex: 1, opacity: 0 };
  };

  return (
    <div ref={track} data-pinned={pin !== null ? "" : undefined}>
      <div
        ref={card}
        style={pin !== null ? { position: "sticky", top: pin } : undefined}
        className="relative isolate grid grid-cols-[minmax(0,1fr)] items-center gap-[24px] overflow-hidden rounded-[16px] bg-[#e8f1fd] bg-[url(/site/filtros/agua-fundo.webp)] bg-cover bg-center p-[clamp(24px,3vw,48px)] max-md:pb-[12px] lg:sticky lg:top-[max(72px,calc(50vh-300px))] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)]"
      >
        {/* fundo: vídeo de água (960 × 540, ~370 KB, sem som, em loop), carregado só perto da seção; a foto é o 1º quadro.
            Véu branco do lado do texto para a leitura. */}
        {vid && <StreamVideo aria-hidden src="/site/v/agua-fundo" poster="/site/filtros/agua-fundo.webp" autoPlay muted loop playsInline className="absolute -inset-px -z-10 size-[calc(100%+2px)] max-w-none object-cover" />}
        {/* 1 px além do bloco: a altura não é um número inteiro e o arredondamento deixava o fundo aparecer como uma linha na borda */}
        <div aria-hidden className="absolute -inset-px -z-10 bg-[linear-gradient(90deg,rgba(255,255,255,.82)_0%,rgba(255,255,255,.55)_40%,rgba(255,255,255,0)_75%)]" />
        <div>{head}</div>

        {/* cartões de transição */}
        <div ref={deck} className="relative max-md:-mx-[12px] h-[calc(clamp(470px,40vw,540px)+360px*(var(--ts)-1))]">
          {stages.map((s, k) => {
            const d = k - si, on = d === 0;
            const cur = on ? s.filters[fi] : s.filters[0];
            return (
              <div
                key={s.code}
                aria-hidden={!on}
                onClick={on ? undefined : () => go(k)}
                className={`absolute left-1/2 top-0 flex h-full w-[min(94%,400px)] origin-center sm:w-[min(78%,400px)] flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_18px_40px_rgba(11,29,74,.14)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(.22,.8,.24,1)] motion-reduce:transition-none ${on ? "" : "cursor-pointer"}`}
                style={place(d)}
              >
                {/* mídia: miniaturas; no cartão ativo o 3D entra por cima quando ele assenta */}
                <div className="relative min-h-0 flex-1">
                  {/* celular: o número impresso no filtro fica pequeno; repete no canto. Fica dentro do cartão, para andar junto com ele */}
                  <span aria-hidden className="absolute right-[14px] top-[14px] z-[5] flex size-[34px] items-center justify-center rounded-full bg-v-ink font-heavy text-[14px] text-white lg:hidden">{String(k + 1).padStart(2, "0")}</span>
                  <span className={`absolute inset-0 flex items-center justify-center gap-[6px] p-[18px] transition-opacity duration-300 ${on && inst ? "opacity-0" : "opacity-100"}`}>
                    {s.thumbs.map((src) => <img key={src} alt="" src={src} loading="lazy" className="h-[82%] w-auto object-contain" />)}
                  </span>
                  {s.filters.length > 1 && (
                    <p className="absolute left-[14px] top-[14px] z-[5] flex gap-[4px] rounded-full bg-[#f3f6fb] p-[3px] text-[12px] font-heavy">
                      {s.filters.map((x, n) => (
                        <button key={x.code} type="button" tabIndex={on ? 0 : -1} onClick={(e) => { e.stopPropagation(); go(k, n); }} aria-pressed={on && n === fi} className={`rounded-full px-[10px] py-[3px] transition-colors ${on && n === fi ? "bg-azul text-white" : "text-v-muted"}`}>{x.code}</button>
                      ))}
                    </p>
                  )}
                </div>
                <div aria-live={on ? "polite" : undefined} data-stage-text className={`shrink-0 border-t border-[#eef1f6] p-[18px] ${s.filters.length > 1 ? "h-[calc(272px*(1.5*var(--ts)-0.5))] sm:h-[232px]" : "h-[calc(240px*(1.5*var(--ts)-0.5))] sm:h-[172px]"}`}>
                  <p className="font-heavy text-[20px] leading-[26px] text-v-ink">{on ? cur.code : s.code} <span className="font-normal text-v-muted">{T(on ? cur.title : s.name)}</span></p>
                  <p className={`mt-[6px] text-[14px] leading-[20px] text-v-text transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}>{T(cur.desc)}</p>
                  {on && cur.note && <p className="mt-[6px] text-[13px] font-heavy leading-[18px] text-v-ink">{T(cur.note)}</p>}
                </div>
              </div>
            );
          })}
          {/* o 3D fica fixo no lugar da mídia do cartão da frente; com a chave UFF/ROF, começa abaixo dela (não cobre os botões) */}
          <div aria-hidden className={`pointer-events-none absolute left-1/2 z-[4] w-[min(94%,400px)] sm:w-[min(78%,400px)] -translate-x-1/2 overflow-hidden ${stages[si].filters.length > 1 ? "top-[48px] h-[calc(100%-320px-360px*(var(--ts)-1))] sm:h-[calc(100%-280px)]" : "top-0 h-[calc(100%-240px-360px*(var(--ts)-1))] rounded-t-[20px] sm:h-[calc(100%-172px)]"}`}>
            <canvas ref={canvas} className="size-full" />
          </div>
        </div>
      </div>
      {/* espaço de scroll enquanto o bloco fica preso */}
      <div aria-hidden className={pin !== null ? "" : "hidden lg:block"} style={{ height: pin !== null ? STEP_TOUCH * (steps.length - 1) + WAIT_TOUCH : STEP * (steps.length - 1) + WAIT }} />
    </div>
  );
}
