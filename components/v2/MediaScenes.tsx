"use client";

import type React from "react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ScreenSlides, { type Quad } from "./ScreenSlides";
import { useT } from "./LangProvider";
import { useSwipe } from "@/lib/use-swipe";
import { settle } from "@/lib/settle";

// Bloco do Corporate Media: os locais (shopping, aeroporto, academia) trocam com a rolagem da página e os
// anúncios na tela do Neo Media trocam sozinhos. No computador o bloco fica parado na tela enquanto a
// rolagem passa pelos locais (folga de 3 giros da roda no começo e no fim, padrão do site); quando o bloco
// não cabe na tela (ou no celular), o local troca conforme o bloco atravessa a tela.
// Cada foto tem o produto num lugar diferente; s/t/r/ml põem o produto no mesmo tamanho e posição em todas:
// s = altura da foto, t = topo, r = sobra à direita (em alturas do bloco, --h); ml = esquerda no celular.
export type Scene = { img: string; alt: string; screen: Quad; s: number; t: number; r: number; ml: string };

const HEADER = 56; // cabeçalho fixo
const SLACK = 300; // 3 giros da roda
const STEP = 400; // rolagem para passar de um local para o outro
const AD_MS = 4000; // tempo de cada anúncio

export default function MediaScenes({ scenes, ads, children }: { scenes: Scene[]; ads: string[]; children: ReactNode }) {
  const T = useT();
  const outer = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ height: number; top: number; step: number; slack: number; touch: boolean } | null>(null);
  const [cur, setCur] = useState(0);
  const [ad, setAd] = useState(0);
  const manual = useRef(false); // local escolhido com o dedo: a rolagem só volta a trocar quando o bloco sai da tela

  useEffect(() => {
    const t = setInterval(() => setAd((k) => k + 1), AD_MS);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const o = outer.current, p = pin.current;
    if (!o || !p) return;
    const n = scenes.length;
    let pinned = false, touch = false, top = HEADER, step = STEP, slack = SLACK;

    const measure = () => {
      // celular: o bloco também para, e cada gesto do dedo troca o local (se for mais alto que a tela, encosta embaixo)
      touch = window.innerWidth < 768 || (window.innerWidth < 1024 && window.matchMedia("(pointer: coarse)").matches);
      step = touch ? 120 : STEP;
      slack = touch ? 60 : SLACK;
      const avail = (touch ? document.documentElement.clientHeight : window.innerHeight) - HEADER;
      const h = p.offsetHeight;
      pinned = touch || h <= avail;
      top = Math.round(h > avail ? HEADER + avail - h - 8 : HEADER + (avail - h) / 2);
      setLayout(pinned ? { height: h + step * (n - 1) + slack * 2, top, step, slack, touch } : null);
    };

    const sync = () => {
      const r = o.getBoundingClientRect();
      let k: number;
      if (pinned) {
        const done = top - r.top - slack; // quanto já rolou com o bloco parado
        k = Math.min(n - 1, Math.max(0, Math.round(done / step)));
      } else {
        const vh = window.innerHeight; // fração do caminho do bloco pela tela
        if (r.bottom < 0 || r.top > vh) manual.current = false;
        if (manual.current) return;
        const f = Math.min(0.999, Math.max(0, (vh - r.top - r.height * 0.35) / (vh * 0.6)));
        k = Math.floor(f * n);
      }
      setCur(k);
    };

    const offSettle = settle(() => { const at = scrollY + o.getBoundingClientRect().top - top + slack; return touch ? scenes.map((_, i) => at + step * i) : []; });
    measure();
    sync();
    const ro = new ResizeObserver(() => { measure(); sync(); });
    ro.observe(p);
    const onResize = () => { measure(); sync(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      offSettle();
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", sync);
    };
  }, [scenes]);

  // dedo: arrastar para o lado troca o local; com o bloco fixo, a página vai para o ponto de rolagem desse local
  useSwipe(pin, (d) => {
    const k = Math.min(scenes.length - 1, Math.max(0, cur + d));
    if (layout && outer.current) return window.scrollTo({ top: scrollY + outer.current.getBoundingClientRect().top - layout.top + layout.slack + layout.step * k, behavior: "instant" });
    manual.current = true;
    setCur(k);
  });

  return (
    <div ref={outer} data-pinned={layout?.touch ? "" : undefined} style={layout ? { height: layout.height } : undefined}>
      <div ref={pin} className={layout ? "sticky" : undefined} style={layout ? { top: layout.top } : undefined}>
        <div className="relative isolate overflow-hidden rounded-[16px] bg-v-ink [--h:clamp(480px,72vw,760px)] max-sm:flex max-sm:min-h-[min(calc(100svh-80px),740px)] max-sm:flex-col sm:h-[var(--h)]">
          {/* celular: o bloco inteiro cabe na tela abaixo do menu; a foto fica com a altura que sobra do texto */}
          <div className="relative overflow-hidden max-sm:min-h-[calc((100vw-32px)/1.79)] max-sm:flex-1 sm:absolute sm:inset-0">
            {scenes.map((c, k) => (
              <div
                key={c.img}
                aria-hidden={k !== cur}
                style={{ "--s": c.s, "--t": c.t, "--r": c.r, "--f": `${(parseFloat(c.ml) / -34.33) * 100}%` } as React.CSSProperties}
                className={`absolute left-[var(--f)] top-0 aspect-[2400/1340] h-full w-auto -translate-x-[var(--f)] transition-opacity duration-700 motion-reduce:transition-none sm:left-auto sm:translate-x-0 sm:right-[calc(var(--r)*var(--h))] sm:top-[calc(var(--t)*var(--h))] sm:h-[calc(var(--s)*var(--h))] ${k === cur ? "opacity-100" : "opacity-0"}`}
              >
                <img alt={T(c.alt)} src={c.img} loading="lazy" className="absolute inset-0 size-full" />
                <ScreenSlides srcs={ads} quad={c.screen} index={ad} />
              </div>
            ))}
            {/* escurece a região dos textos (mesma máscara de antes, agora sobre qualquer local) */}
            <div aria-hidden className="lvl-media absolute inset-0 max-sm:hidden" style={{ backdropFilter: "brightness(.32) contrast(1.08)", WebkitBackdropFilter: "brightness(.32) contrast(1.08)" }} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
