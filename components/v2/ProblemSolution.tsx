"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "./LangProvider";
import { dragX } from "@/lib/drag-x";
import { settle } from "@/lib/settle";

/** pos: enquadramento da foto (object-position); no celular a foto é quadrada e corta as laterais. */
export type PSStep = { label: string; img: string; alt: string; title: string; text: string; pos?: string };

/**
 * Bloco problema > solução: a foto e o texto trocam juntos (o texto diz o que a foto mostra).
 * Computador: com o bloco inteiro na tela, a página para (nada some em cima nem embaixo) e a roda troca do problema
 * para a solução (3 giros em cada). Celular: o bloco fica parado na tela e rolar para baixo com o dedo troca do problema
 * para a solução; voltar para cima volta ao problema. Fora desses dois casos, troca sozinho enquanto visível.
 * Os dois botões sobre a foto escolhem a etapa; arrastar o bloco para o lado (dedo ou mouse) também troca.
 */
const HEADER = 56; // cabeçalho fixo
const NOTCH = 300; // 3 giros da roda: tempo em cada etapa (padrão do site)
const STEP = 120; // dedo: quanto se rola em cada etapa
const TOP = HEADER + 12; // dedo: onde o bloco para

export default function ProblemSolution({ steps: steps0, ms = [3000, 7000], titleId, h2, lead, top, children }: {
  steps: [PSStep, PSStep]; ms?: [number, number]; titleId: string; h2: string; lead: string; top?: ReactNode; children?: ReactNode;
}) {
  const T = useT();
  const steps = T(steps0);
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  const kRef = useRef(0);
  const [wheel, setWheel] = useState(false); // computador: a página não anda enquanto a rolagem troca a etapa
  const [run, setRun] = useState(false); // celular: troca sozinho enquanto visível
  const [tick, setTick] = useState(0);
  const reduced = useRef(false);
  const go = (i: number) => { kRef.current = i; setK(i); };
  const outer = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState(0); // celular: altura do trecho em que o bloco fica parado (0 = não fica)
  // escolheu a etapa (botão ou arraste): a página vai para o ponto dela, sem o bloco se mexer
  const seek = (i: number) => {
    const o = outer.current;
    if (!o || !o.style.height) return;
    const at = window.scrollY + o.getBoundingClientRect().top - TOP;
    if (window.scrollY > at - 8 && window.scrollY < at + STEP * 2 + 8) window.scrollTo({ top: at + STEP * i, behavior: "instant" });
  };

  // celular: a rolagem do dedo conduz a troca
  useEffect(() => {
    const o = outer.current, b = box.current;
    if (!o || !b) return;
    const mq = window.matchMedia("(max-width: 767px), (max-width: 1023px) and (pointer: coarse)");
    let last = -1;
    const measure = () => {
      if (!mq.matches) return setPin(0);
      // altura com a solução aberta (a maior das duas etapas)
      const more = b.querySelector<HTMLElement>("[data-ps-more]");
      const full = b.offsetHeight - (more?.offsetHeight ?? 0) + (more?.firstElementChild?.scrollHeight ?? 0);
      setPin((old) => (Math.abs(old - full - STEP * 2) < 2 ? old : full + STEP * 2));
    };
    const onScroll = () => {
      if (!mq.matches) return;
      const i = TOP - o.getBoundingClientRect().top >= STEP / 2 ? 1 : 0;
      if (i !== last) { last = i; go(i); }
    };
    measure();
    onScroll();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    // ao soltar o dedo, a página para em uma das duas etapas
    const offSettle = settle(() => { const at = window.scrollY + o.getBoundingClientRect().top - TOP; return mq.matches ? [at, at + STEP] : []; });
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", measure);
    return () => { ro.disconnect(); offSettle(); window.removeEventListener("scroll", onScroll); mq.removeEventListener("change", measure); };
  }, []);

  // computador: com o bloco inteiro na tela, a página fica parada (o que está em cima e embaixo continua no lugar)
  // e os giros da roda trocam a etapa: 3 giros no problema, 3 na solução, e então a página volta a rolar.
  useEffect(() => {
    const b = box.current;
    if (!b) return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWheel(mq.matches);
    on();
    mq.addEventListener("change", on);
    let acc = 0, inside = false;
    // bloco inteiro na tela e perto do centro (a página centraliza os blocos ao rolar)
    const visible = () => {
      const r = b.getBoundingClientRect(), vh = window.innerHeight;
      return r.top >= HEADER - 8 && r.bottom <= vh + 8 && Math.abs((r.top + r.bottom) / 2 - (HEADER + vh) / 2) < vh * 0.15;
    };
    const onWheel = (e: WheelEvent) => {
      if (!mq.matches || e.ctrlKey) return;
      if (!visible()) { inside = false; return; }
      if (!inside) { inside = true; acc = kRef.current ? NOTCH * 2 : 0; }
      const next = acc + e.deltaY;
      if ((e.deltaY > 0 && acc >= NOTCH * 2) || (e.deltaY < 0 && acc <= 0)) return; // fim da etapa: a página segue
      e.preventDefault();
      acc = Math.min(NOTCH * 2, Math.max(0, next));
      go(acc >= NOTCH ? 1 : 0);
    };
    // fora da tela: passou para baixo = solução vista; voltou para cima = começa no problema
    const onScroll = () => {
      if (!mq.matches) return;
      const r = b.getBoundingClientRect();
      if (r.bottom < HEADER) go(1);
      else if (r.top > window.innerHeight) go(0);
      if (!visible()) inside = false;
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { mq.removeEventListener("change", on); window.removeEventListener("wheel", onWheel); window.removeEventListener("scroll", onScroll); };
  }, []);

  // celular: começa pelo problema ao entrar na tela e troca sozinho só enquanto visível
  useEffect(() => {
    const el = box.current;
    if (!el || wheel || pin) { setRun(false); return; }
    if (reduced.current) { go(1); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setRun(true); else { setRun(false); go(0); setTick((t) => t + 1); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [wheel, pin]);
  useEffect(() => {
    if (!run || wheel) return;
    const t = setTimeout(() => { go(1 - kRef.current); setTick((n) => n + 1); }, ms[k]);
    return () => clearTimeout(t);
  }, [run, wheel, k, tick, ms]);

  const pick = (i: number) => { go(i); seek(i); setTick((n) => n + 1); };

  useEffect(() => {
    const b = box.current;
    if (!b) return;
    return dragX(b, {
      end: (dx, v) => {
        if (Math.abs(dx) < 40 && Math.abs(v) < 0.3) return;
        go(dx < 0 ? 1 : 0);
        seek(dx < 0 ? 1 : 0);
        setTick((n) => n + 1);
      },
    });
  }, []);

  return (
    <div ref={outer} data-pinned={pin ? "" : undefined} style={pin ? { height: pin } : undefined}>
    <div ref={box} style={pin ? { position: "sticky", top: TOP } : undefined} className="touch-pan-y grid overflow-hidden rounded-[1rem] bg-[#f3f6fb] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col justify-center p-[clamp(1.5rem,3vw,2.5rem)]">
        {top}
        {/* os dois textos ocupam o mesmo lugar: a altura é a do maior e nada pula ao trocar */}
        <div className={`grid ${top ? "mt-[14px]" : ""}`} aria-live="polite">
          {steps.map((s, i) => (
            <div key={s.label} aria-hidden={i !== k} className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 motion-reduce:transition-none ${i === k ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[6px] opacity-0"}`}>
              {i === 1 ? <h2 id={titleId} className={h2}>{s.title}</h2> : <p className={h2}>{s.title}</p>}
              <p className={lead}>{s.text}</p>
            </div>
          ))}
        </div>
        {/* oferta e botões são a resposta: só aparecem com a solução. Computador: o espaço fica reservado (nada pula).
            Celular: começa fechado (sem espaço vazio) e, logo depois da troca da foto, abre e empurra a foto para baixo. */}
        <div data-ps-more className={`grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 motion-reduce:transition-none ${k === 1 ? "max-lg:delay-300" : "max-lg:grid-rows-[0fr]"}`}>
          <div inert={k !== 1} className={`min-h-0 transition-[opacity,transform] duration-500 motion-reduce:transition-none max-lg:overflow-hidden ${k === 1 ? "translate-y-0 opacity-100 max-lg:delay-500" : "translate-y-[8px] opacity-0"}`}>
            {children}
          </div>
        </div>
      </div>
      <div className="relative aspect-square overflow-hidden sm:aspect-video lg:aspect-auto">
        {steps.map((s, i) => (
          <img key={s.img} alt={i === k ? s.alt : ""} aria-hidden={i !== k} src={s.img} loading="lazy" style={s.pos ? { objectPosition: s.pos } : undefined}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${i === k ? "opacity-100" : "opacity-0"}`} />
        ))}
        {/* escolha da etapa, com a barra do tempo de cada uma */}
        <div className="absolute bottom-[14px] left-[14px] flex gap-[6px] rounded-full bg-v-ink/55 p-[4px] backdrop-blur">
          {steps.map((s, i) => (
            <button key={s.label} type="button" aria-pressed={i === k} onClick={() => pick(i)}
              className={`relative overflow-hidden rounded-full px-[14px] py-[6px] text-[14px] leading-[1.2] transition-colors ${i === k ? "bg-white font-heavy text-v-ink" : "text-white hover:bg-white/15"}`}>
              {s.label}
              {i === k && run && !wheel && (
                <span key={tick} aria-hidden className="ps-bar absolute bottom-0 left-0 h-[2px] bg-azul" style={{ animationDuration: `${ms[k]}ms` }} />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
}
