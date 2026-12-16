"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { centerBlock } from "@/lib/align-top";
import { playStep } from "@/lib/voice-sounds";
import { useSwipe } from "@/lib/use-swipe";
import { useT } from "./LangProvider";
import Icon from "./Icon";

type Step = { icon?: string; title: string; text?: string };
type Props = { head: ReactNode; video: { poster: string; steps: Step[]; quote: string; order: string[]; serving: string; done: string } };

// duração de cada etapa (ms) e quanto tempo a água corre na etapa 3
const MS = [4000, 3400, 5200, 3800];
const POUR = 4;
const BARS = [6, 12, 18, 10, 22, 14, 8, 16, 11, 20, 9, 5];

// A foto (16:9) cobre o quadro inteiro; `--w` é a largura dela no quadro e a sobra é cortada mais da direita,
// para o purificador e a moça ficarem sempre inteiros. As animações usam as medidas da própria foto (1920 × 1080).
const photoBox = { "--w": "max(100cqw, 177.78cqh)", width: "var(--w)", left: "calc((100cqw - var(--w)) * 0.3)", top: "calc((100cqh - var(--w) * 0.5625) / 2)" } as React.CSSProperties;

/** Demonstração do Voice + AI: as etapas à esquerda passam sozinhas (ou no clique) e a cena acompanha, com som opcional. */
export default function VoiceDemo({ head, video: V }: Props) {
  const T = useT();
  const [k, setK] = useState(0);
  const [run, setRun] = useState(0); // recomeça a etapa mesmo quando ela já é a atual
  const [seen, setSeen] = useState(false);
  const [sound, setSound] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  useSwipe(scene, (d) => { setK((i) => (i + d + MS.length) % MS.length); setRun((r) => r + 1); });

  // só anda (e só toca) enquanto o bloco está na tela e a aba está aberta
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let inView = false;
    const set = () => setSeen(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; set(); }, { threshold: 0.35 });
    io.observe(el);
    document.addEventListener("visibilitychange", set);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", set); };
  }, []);
  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => { setK((i) => (i + 1) % MS.length); setRun((r) => r + 1); }, MS[k]);
    return () => clearTimeout(t);
  }, [k, run, seen]);
  useEffect(() => {
    if (!sound || !seen || !audio.current) return;
    return playStep(audio.current, k, POUR);
  }, [k, run, seen, sound]);
  useEffect(() => () => { audio.current?.close(); }, []);

  const go = (i: number) => { setK(i); setRun((r) => r + 1); centerBlock(box.current, null); };
  const toggleSound = () => {
    if (!sound) {
      audio.current ??= new AudioContext(); // o navegador só libera o som depois de um toque
      audio.current.resume();
      setK(0);
      setRun((r) => r + 1);
    }
    setSound(!sound);
  };

  const card = "vd-in flex min-h-[56px] w-fit max-w-full items-center gap-[12px] rounded-[14px] bg-white/90 px-[14px] py-[10px] font-heavy text-[clamp(14px,1.15vw,17px)] leading-[1.3] text-v-ink shadow-[0_14px_40px_-16px_rgba(11,29,74,.45)] backdrop-blur-md";
  const dot = "grid size-[36px] shrink-0 place-items-center rounded-full bg-azul text-white";

  return (
    <div ref={box} className="grid overflow-hidden rounded-[16px] bg-[#f3f6fb] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr]">
      <div className="p-[clamp(20px,2.4vw,36px)] lg:pb-0">{head}</div>

      {/* a cena */}
      <div ref={scene} className="relative overflow-hidden bg-[#e6ddd3] [container-type:size] max-lg:aspect-[4/3] lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="absolute aspect-video" style={photoBox}>
          <img alt={T("Mulher pede água por voz ao Neo TOUCH, pelo celular, na cozinha")} src={V.poster} className="absolute inset-0 size-full" />
          <svg viewBox="0 0 1920 1080" aria-hidden className="absolute inset-0 size-full">
            <defs>
              <clipPath id="vd-glass"><path d="M531 735 L634 735 L629 914 Q628 924 618 925 L548 927 Q537 926 536 916 Z" /></clipPath>
              <linearGradient id="vd-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe3f3" stopOpacity=".62" /><stop offset="1" stopColor="#6fb7d8" stopOpacity=".62" /></linearGradient>
              <linearGradient id="vd-jet" x1="0" x2="1"><stop offset="0" stopColor="#8cc6e0" stopOpacity=".75" /><stop offset=".45" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#7fbcd9" stopOpacity=".7" /></linearGradient>
            </defs>
            {/* voz: ondas saindo do círculo azul do celular */}
            {k === 0 && [0, 1, 2].map((i) => (
              <circle key={`${run}-${i}`} cx="870" cy="649" r="34" fill="none" stroke="#1f6bff" strokeWidth="4" className="vd-wave" style={{ animationDelay: `${i * 0.6}s` }} />
            ))}
            {/* a AI entende: o pedido vai do celular ao botão de água do painel, que acende */}
            {k === 1 && (
              <g key={run}>
                <path d="M850 625 Q740 470 597 543" fill="none" stroke="#1f6bff" strokeWidth="5" strokeLinecap="round" pathLength={1} className="vd-link" />
                <circle cx="590" cy="545" r="20" fill="none" stroke="#7fd4ff" strokeWidth="5" className="vd-wave" style={{ animationDelay: "1s" }} />
              </g>
            )}
            {/* a água: o jato cai no copo e o nível sobe; na etapa 4 o copo continua cheio */}
            <g clipPath="url(#vd-glass)">
              {k >= 2 && (
                <g key={k === 2 ? run : "cheio"} className={k === 2 ? "vd-fill" : ""} style={{ animationDuration: `${POUR}s` }}>
                  <rect x="525" y="786" width="115" height="150" fill="url(#vd-water)" />
                  <ellipse cx="582.500" cy="786" rx="51" ry="7" fill="#e9f7fd" fillOpacity=".85" stroke="#7fbcd9" strokeOpacity=".7" strokeWidth="1.500" />
                </g>
              )}
            </g>
            {k === 2 && <rect key={run} x="572" y="662" width="9" height="262" rx="4" fill="url(#vd-jet)" className="vd-jet" style={{ animationDuration: `${POUR}s` }} />}
          </svg>
        </div>

        {/* o que acontece em cada etapa, no canto livre da foto */}
        <div aria-hidden className="absolute left-[clamp(12px,1.6vw,24px)] top-[clamp(12px,1.6vw,24px)] max-w-[min(62cqw,360px)]">
          {k === 0 && (
            <div key={run} className={card}>
              <span className={dot}><Icon name="mic" size={20} /></span>
              <span>
                <span className="flex h-[22px] items-center gap-[3px] text-azul">{BARS.map((h, i) => <span key={i} className="vd-bar w-[3px] rounded-full bg-current" style={{ height: h, animationDelay: `${-i * 0.13}s` }} />)}</span>
                <span className="mt-[2px] block">{V.quote}</span>
              </span>
            </div>
          )}
          {k === 1 && (
            <div key={run} className={card}>
              <span className={dot}><Icon name="chip" size={20} /></span>
              <span className="flex flex-wrap gap-[6px]">{V.order.map((o, i) => <span key={o} className="vd-in rounded-full bg-[#e8effc] px-[12px] py-[5px] text-azul" style={{ animationDelay: `${0.5 + i * 0.35}s` }}>{o}</span>)}</span>
            </div>
          )}
          {k === 2 && (
            <div key={run} className={card}>
              <span className={dot}><Icon name="drop" size={20} /></span>
              <span className="pr-[6px]">{V.serving}<span className="mt-[7px] block h-[4px] overflow-hidden rounded-full bg-[#dbe5f7]"><span className="vd-grow block h-full rounded-full bg-azul" style={{ animationDuration: `${POUR}s` }} /></span></span>
            </div>
          )}
          {k === 3 && (
            <div key={run} className={card}>
              <span className={dot}><Icon name="check2" size={20} /></span>
              <span className="pr-[6px]">{V.done}</span>
            </div>
          )}
        </div>

        {/* exemplo até o vídeo final existir */}
        <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(11,29,74,.7),transparent)] px-[clamp(12px,1.6vw,24px)] pb-[clamp(20px,2.2vw,34px)] pt-[40px] text-[14px] text-white">{T("Vídeo em desenvolvimento")}</p>

        <button type="button" aria-pressed={sound} onClick={toggleSound}
          className="press absolute bottom-[clamp(12px,1.6vw,24px)] right-[clamp(12px,1.6vw,24px)] inline-flex items-center gap-[8px] rounded-full bg-white/90 px-[16px] py-[10px] font-heavy text-[14px] text-v-ink backdrop-blur-md transition-colors hover:bg-white">
          <Icon name={sound ? "sound" : "mute"} size={20} />
          {sound ? T("Desligar som") : T("Ligar som")}
        </button>
      </div>

      {/* as etapas */}
      <ol aria-label={T("Etapas da demonstração")} className="grid content-center gap-[8px] p-[clamp(16px,2.4vw,36px)] lg:pt-[18px]">
        {V.steps.map((s, i) => {
          const on = i === k;
          return (
            <li key={s.title}>
              <button type="button" aria-current={on ? "step" : undefined} onClick={() => go(i)}
                className={`relative flex w-full items-center gap-[14px] overflow-hidden rounded-[12px] px-[14px] py-[10px] text-left transition-colors duration-300 ${on ? "bg-white" : "hover:bg-white/60"}`}>
                <span className={`grid size-[40px] shrink-0 place-items-center rounded-[10px] transition-colors duration-300 ${on ? "bg-azul text-white" : "bg-white text-azul"}`}><Icon name={s.icon ?? "check"} size={22} /></span>
                <span>
                  <span className="block font-heavy text-[16px] leading-[1.3] text-v-ink">{i + 1}. {s.title}</span>
                  <span className="block text-[14px] leading-[1.4] text-v-text">{s.text}</span>
                </span>
                {on && seen && <span key={run} aria-hidden className="vd-grow absolute inset-x-0 bottom-0 h-[3px] bg-azul motion-reduce:hidden" style={{ animationDuration: `${MS[i]}ms` }} />}
              </button>
            </li>
          );
        })}
      </ol>

      <style>{`
@keyframes vd-in{from{opacity:0;transform:translateY(8px)}}
@keyframes vd-wave{0%{opacity:.9;transform:scale(.8)}100%{opacity:0;transform:scale(3.4)}}
@keyframes vd-link{0%{stroke-dashoffset:1;opacity:1}45%{stroke-dashoffset:0;opacity:1}75%,100%{stroke-dashoffset:-1;opacity:.6}}
@keyframes vd-fill{0%,6%{transform:translateY(146px)}100%{transform:none}}
@keyframes vd-jet{0%{clip-path:inset(0 0 100% 0)}6%,92%{clip-path:inset(0)}100%{clip-path:inset(100% 0 0 0)}}
@keyframes vd-grow{from{transform:scaleX(0)}}
@keyframes vd-bar{0%,100%{transform:scaleY(.4)}50%{transform:none}}
.vd-in{animation:vd-in .45s ease-out backwards}
.vd-wave{transform-box:fill-box;transform-origin:center;opacity:0;animation:vd-wave 1.8s ease-out infinite}
.vd-link{stroke-dasharray:1;animation:vd-link 2s ease-in-out infinite}
.vd-fill{animation:vd-fill linear both}
.vd-jet{animation:vd-jet linear both}
.vd-grow{transform-origin:left;animation:vd-grow linear both}
.vd-bar{animation:vd-bar .9s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.vd-in,.vd-wave,.vd-link,.vd-fill,.vd-jet,.vd-grow,.vd-bar{animation:none}}
`}</style>
    </div>
  );
}
