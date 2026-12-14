"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    AcquafyWater?: { mount: (canvas: HTMLCanvasElement) => () => void };
  }
}

let loading: Promise<boolean> | null = null;
/** Carrega public/demo/water-bg.js uma vez (o three.js vem da CDN, como no viewer). */
function loadWater(): Promise<boolean> {
  if (window.AcquafyWater) return Promise.resolve(true);
  loading ??= new Promise((done) => {
    addEventListener("acquafy-water-ready", () => done(true), { once: true });
    const s = document.createElement("script");
    s.type = "module";
    s.src = "/demo/water-bg.js";
    s.onerror = () => done(false);
    document.body.appendChild(s);
  });
  return loading;
}

/** Fundo de água que segue o mouse (o efeito de /demo). Preenche o elemento pai (que deve ser `relative` e ter a cor da água como
 *  reserva, sem WebGL ou com o script bloqueado); o conteúdo vem depois no DOM e fica por cima. */
export default function WaterBg() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let off: (() => void) | undefined;
    let dead = false;
    loadWater().then((ok) => {
      if (!ok || dead || !ref.current || !window.AcquafyWater) return;
      off = window.AcquafyWater.mount(ref.current);
    });
    return () => {
      dead = true;
      off?.();
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
