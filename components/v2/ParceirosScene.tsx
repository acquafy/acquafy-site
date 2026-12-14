"use client";

import { useEffect, useRef } from "react";
import Product3D from "@/components/site/Product3D";
import { model3d } from "@/lib/models3d";
import Icon from "./Icon";
import { ICONS } from "./icon-set";
import { useT } from "./LangProvider";

// Cena do banner da Parceria Global: Neo Infinity em 3D (girar arrastando) no centro, blocos de vidro flutuando dos
// dois lados (acompanham o mouse e se erguem ao passar por cima) e três cubos de ícone em 3D (public/site/cubes3d.js).
// O planeta e a plataforma de fundo vêm da foto do banner (o usuário cria). Tudo é medido na largura da cena (cqw),
// então a composição é a mesma em qualquer tela.

type Card = { icon: string; title: string; text: string; x: number; y: number; d: number };
// x, y = canto superior esquerdo (% da cena); d = profundidade (quanto acompanha o mouse)
const CARDS: Card[] = [
  { icon: "phone", title: "App + AI + IoT", text: "Controle total na palma da mão", x: 2, y: 16, d: 1.2 },
  { icon: "translate", title: "16 idiomas", text: "Plataforma pronta para o mundo", x: 0, y: 36, d: 0.8 },
  { icon: "globe", title: "Preparado para 180+ países", text: "Estrutura pronta para a expansão global", x: 2, y: 56, d: 1 },
  { icon: "play", title: "Media Network", text: "Rede global de conteúdo e valor", x: 72, y: 21, d: 0.9 },
  { icon: "bars", title: "Expansão Global", text: "Presença em 6 regiões comerciais", x: 73, y: 42, d: 1.3 },
];
const CUBES = [
  { from: "#a78bfa", to: "#6d28d9", icon: ICONS.people },
  { from: "#60a5fa", to: "#1d4ed8", icon: ICONS.drop },
  { from: "#5eead4", to: "#16a34a", icon: ICONS.play },
];
const INFINITY = "/img/p/neo-infinity.webp";

type CubesAPI = { mount: (el: HTMLElement, cubes: typeof CUBES) => () => void };

function Cubes({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    let dead = false;
    const api = () => (window as unknown as { AcquafyCubes?: CubesAPI }).AcquafyCubes;
    const go = () => {
      const a = api();
      if (a && !dead && !stop) stop = a.mount(el, CUBES);
    };
    if (api()) go();
    else {
      window.addEventListener("acquafy-cubes-ready", go, { once: true });
      if (!document.querySelector("script[data-cubes3d]")) {
        const s = document.createElement("script");
        s.type = "module";
        s.src = "/site/cubes3d.js";
        s.dataset.cubes3d = "";
        document.head.appendChild(s);
      }
    }
    return () => {
      dead = true;
      window.removeEventListener("acquafy-cubes-ready", go);
      stop?.();
    };
  }, []);
  return <div ref={ref} aria-hidden className={className} />;
}

export default function ParceirosScene({ className = "" }: { className?: string }) {
  const T = useT();
  const box = useRef<HTMLDivElement>(null);
  // mouse sobre a cena: --px/--py de -1 a 1 (os blocos se deslocam conforme a profundidade)
  const move = (e: React.PointerEvent) => {
    const el = box.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const leave = () => {
    box.current?.style.setProperty("--px", "0");
    box.current?.style.setProperty("--py", "0");
  };
  // cada bloco inclina na direção do mouse enquanto ele está por cima
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 14).toFixed(2) + "deg");
    el.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(2) + "deg");
  };
  const untilt = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  const m = model3d(INFINITY);

  return (
    <div className={`relative [container-type:size] ${className}`}>
      <div
        ref={box}
        onPointerMove={move}
        onPointerLeave={leave}
        className="absolute left-1/2 top-1/2 aspect-[953/774] w-[min(100cqw,123cqh)] -translate-x-1/2 lg:w-[min(108cqw,123cqh)] lg:-translate-x-[52%] -translate-y-1/2 [container-type:inline-size] [perspective:1200px]"
      >
        {/* produto: girar arrastando */}
        {m && (
          <Product3D
            model={m}
            fallback={INFINITY}
            alt="Acquafy Neo Infinity"
            drag
            zoomable={false}
            align="bottom"
            className="!absolute left-[33%] top-[14%] h-[68%] w-[34%]"
            imgClassName="object-contain object-bottom"
          />
        )}

        {CARDS.map((c, i) => (
          <div
            key={c.title}
            className="absolute w-[26%] [animation:pscene-float_6s_ease-in-out_infinite] motion-reduce:animate-none"
            style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: `${-i * 1.3}s`, transform: `translate3d(calc(var(--px,0) * ${(c.d * 1.2).toFixed(2)}cqw), calc(var(--py,0) * ${(c.d * 1).toFixed(2)}cqw), 0)`, transition: "transform .5s cubic-bezier(.2,.7,.2,1)" }}
          >
            <div
              onPointerMove={tilt}
              onPointerLeave={untilt}
              className="group flex items-center gap-[1.6cqw] rounded-[1.8cqw] bg-white/60 p-[1.7cqw] shadow-[0_1.2cqw_3cqw_rgba(30,64,175,.14)] backdrop-blur-md transition-[transform,background-color,box-shadow] duration-300 [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] hover:bg-white/80 hover:shadow-[0_2cqw_4.5cqw_rgba(30,64,175,.22)] hover:[transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))_translateZ(30px)]"
            >
              <span className="grid size-[4.6cqw] shrink-0 place-items-center text-azul transition-transform duration-300 group-hover:scale-110">
                <Icon name={c.icon} size={30} className="size-full" />
              </span>
              <span className="min-w-0">
                <span className="block font-heavy text-[max(14px,1.75cqw)] leading-[1.2] text-v-ink">{T(c.title)}</span>
                <span className="mt-[0.3cqw] block text-[max(14px,1.3cqw)] leading-[1.3] text-v-muted max-lg:hidden">{T(c.text)}</span>
              </span>
            </div>
          </div>
        ))}

        <Cubes className="absolute left-[55%] top-[74%] h-[20%] w-[38%]" />
      </div>
      <style>{`@keyframes pscene-float{0%,100%{translate:0 0}50%{translate:0 -1.1cqw}}`}</style>
    </div>
  );
}
