"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Moldura de uma tela do painel Platinum (Figma "TELAS - ACQUAFY PREMIUM", 2339,5 × 3821,84 px).
// Todo o conteúdo dentro dela usa os valores do Figma em px (auto layout = flex) e a moldura inteira é
// reduzida para a largura do espaço onde estiver, mantendo a proporção. Dá para reutilizar em qualquer largura.
export const SCREEN_W = 2339.5;
export const SCREEN_H = 3821.84;

export default function Screen({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / SCREEN_W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={box}
      role="img"
      aria-label={label}
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: `${SCREEN_W} / ${SCREEN_H}` }}
    >
      <div
        aria-hidden
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${k})`, visibility: k ? "visible" : "hidden" }}
      >
        <div className="flex size-full flex-col items-center justify-center overflow-clip rounded-[35px] bg-black p-[100px] font-heavy leading-[1.2] text-white">
          {children}
        </div>
      </div>
    </div>
  );
}
