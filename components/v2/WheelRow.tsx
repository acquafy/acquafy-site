"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Carrossel que anda para o lado com a rolagem da página (computador, ≥768px).
// O bloco (título + cartões) fica fixo e inteiro na tela enquanto a rolagem para baixo passa os
// cartões para o lado; quando chega no último, a página segue (com folga de 3 giros da roda no começo e no fim). Funciona com roda, trackpad, teclado
// e barra de rolagem, e com o mouse em qualquer ponto. No celular, continua o arraste lateral normal.
// (Interceptar a roda direto não é confiável: no Chrome, durante uma rolagem contínua, o evento da
// roda não pode ser cancelado e a página passa reto.)

const HEADER = 56; // altura do cabeçalho fixo
const SLACK = 300; // 3 giros da roda do mouse (~100 px cada)

export default function WheelRow({ head, className, children }: { head?: ReactNode; className?: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [layout, setLayout] = useState<{ height: number; top: number } | null>(null);

  useEffect(() => {
    const o = outer.current, p = pin.current, el = list.current;
    if (!o || !p || !el) return;
    let dist = 0, top = HEADER, slack = 0;

    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const avail = window.innerHeight - HEADER;
      const h = p.offsetHeight;
      if (window.innerWidth < 768 || max <= 1 || h > avail) {
        dist = 0;
        setLayout(null);
        return;
      }
      dist = max;
      top = Math.round(HEADER + Math.max(0, (avail - h) / 2));
      // folga no começo e no fim: o bloco fica parado por 3 giros da roda (padrão de rolagem do site)
      // antes de os cartões começarem a andar e depois do último, antes de a página seguir
      slack = SLACK;
      setLayout({ height: h + max + slack * 2, top });
    };

    const sync = () => {
      if (!dist) return;
      const progress = Math.min(1, Math.max(0, (top - o.getBoundingClientRect().top - slack) / dist));
      el.scrollLeft = progress * (el.scrollWidth - el.clientWidth);
    };

    measure();
    sync();
    const ro = new ResizeObserver(() => { measure(); sync(); });
    ro.observe(p);
    const onResize = () => { measure(); sync(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <div ref={outer} style={layout ? { height: layout.height } : undefined}>
      <div ref={pin} className={layout ? "sticky" : undefined} style={layout ? { top: layout.top } : undefined}>
        {head}
        <ul ref={list} className={`${className ?? ""} ${layout ? "!snap-none" : ""}`}>
          {children}
        </ul>
      </div>
    </div>
  );
}
