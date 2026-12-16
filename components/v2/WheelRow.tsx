"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { dragX } from "@/lib/drag-x";
import { settle } from "@/lib/settle";

// Carrossel que anda para o lado com a rolagem da página, com o mouse no computador e com o dedo no celular.
// Celular: se título + cartões não cabem juntos na tela, o bloco para com os cartões inteiros à vista (o título sobe).
// O bloco (título + cartões) fica fixo e inteiro na tela enquanto a rolagem para baixo passa os
// cartões para o lado; quando chega no último, a página segue (com folga de 3 giros da roda no começo e no fim). Funciona com roda, trackpad, teclado
// e barra de rolagem, e com o mouse em qualquer ponto. Também dá para arrastar os cartões para o lado, com o dedo ou
// com o mouse, em qualquer tela (no celular, com o dedo, é o arraste do próprio navegador).
// (Interceptar a roda direto não é confiável: no Chrome, durante uma rolagem contínua, o evento da
// roda não pode ser cancelado e a página passa reto.)

const HEADER = 56; // altura do cabeçalho fixo
const SLACK = 300; // 3 giros da roda do mouse (~100 px cada)
const SLACK_TOUCH = 90; // com o dedo a folga é curta: o gesto já percorre bastante

export default function WheelRow({ head, className, children }: { head?: ReactNode; className?: string; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [layout, setLayout] = useState<{ height: number; top: number; touch: boolean } | null>(null);

  useEffect(() => {
    const o = outer.current, p = pin.current, el = list.current;
    if (!o || !p || !el) return;
    let dist = 0, top = HEADER, slack = 0, hold = false, raf = 0, from = 0, marks: number[] = [];

    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      // celular: clientHeight não muda quando a barra do navegador some ou aparece (innerHeight muda e faria o bloco pular)
      const touch = window.innerWidth < 1024 && window.matchMedia("(pointer: coarse)").matches;
      const screen = touch ? document.documentElement.clientHeight : window.innerHeight;
      const avail = screen - HEADER;
      const h = p.offsetHeight;
      const tall = h > avail;
      const fits = tall ? touch && p.getBoundingClientRect().bottom - el.getBoundingClientRect().top <= avail - 8 : true;
      if ((!touch && window.innerWidth < 768) || max <= 1 || !fits) {
        dist = 0;
        marks = [];
        setLayout(null);
        return;
      }
      dist = max;
      top = Math.round(tall ? screen - h - 8 : HEADER + (avail - h) / 2);
      // folga no começo e no fim: o bloco fica parado por 3 giros da roda (padrão de rolagem do site)
      // antes de os cartões começarem a andar e depois do último, antes de a página seguir
      slack = touch ? SLACK_TOUCH : SLACK;
      // dedo: ao soltar, a rolagem para num cartão inteiro (lib/settle), nunca no meio de dois
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const left = el.getBoundingClientRect().left + pad - el.scrollLeft;
      marks = touch ? [...new Set([...el.children].map((c) => Math.round(Math.min(max, Math.max(0, c.getBoundingClientRect().left - left)) + slack)))] : [];
      const next = { height: h + max + slack * 2, top, touch };
      setLayout((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };

    const sync = () => {
      if (!dist || hold) return;
      const progress = Math.min(1, Math.max(0, (top - o.getBoundingClientRect().top - slack) / dist));
      el.scrollLeft = progress * (el.scrollWidth - el.clientWidth);
    };

    // arraste: os cartões acompanham a mão; ao soltar, param no cartão mais próximo e, com o bloco fixo, a página vai
    // para o ponto de rolagem desse cartão (o bloco não se mexe), para a roda continuar dali.
    const glide = (to: number) => {
      const a = el.scrollLeft, t0 = performance.now();
      const ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 420;
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        el.scrollLeft = a + (to - a) * (1 - (1 - p) ** 3);
        if (p < 1) { raf = requestAnimationFrame(step); return; }
        el.style.scrollSnapType = "";
        if (dist) window.scrollTo({ top: window.scrollY + o.getBoundingClientRect().top - top + slack + to, behavior: "instant" });
        raf = requestAnimationFrame(() => { hold = false; });
      };
      raf = requestAnimationFrame(step);
    };
    const offDrag = dragX(el, {
      accept: (e) => el.scrollWidth - el.clientWidth > 1 && (e.pointerType === "mouse" || dist > 0),
      start: () => { cancelAnimationFrame(raf); hold = true; from = el.scrollLeft; el.style.scrollSnapType = "none"; },
      move: (dx) => { el.scrollLeft = from - dx; },
      end: (dx, v) => {
        const max = el.scrollWidth - el.clientWidth;
        const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
        const base = el.getBoundingClientRect().left + pad;
        const stops = [...el.children].map((c) => Math.min(max, Math.max(0, el.scrollLeft + c.getBoundingClientRect().left - base)));
        const aim = el.scrollLeft - v * 220;
        let to = stops.reduce((b, s) => (Math.abs(s - aim) < Math.abs(b - aim) ? s : b), stops[0] ?? 0);
        // um arraste curto, mas decidido, já passa para o cartão do lado
        if (Math.abs(dx) > 40 && Math.abs(to - from) < 2) {
          const side = stops.filter((s) => (dx < 0 ? s > from + 2 : s < from - 2));
          if (side.length) to = dx < 0 ? Math.min(...side) : Math.max(...side);
        }
        glide(to);
      },
    });

    const offSettle = settle(() => { const at = window.scrollY + o.getBoundingClientRect().top - top; return hold ? [] : marks.map((m) => at + m); });
    measure();
    sync();
    const ro = new ResizeObserver(() => { measure(); sync(); });
    ro.observe(p);
    const onResize = () => { measure(); sync(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      offDrag();
      offSettle();
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <div ref={outer} data-pinned={layout?.touch ? "" : undefined} style={layout ? { height: layout.height } : undefined}>
      <div ref={pin} className={layout ? "sticky" : undefined} style={layout ? { top: layout.top } : undefined}>
        {head}
        <ul ref={list} className={`${className ?? ""} ${layout ? "!snap-none touch-pan-y" : ""}`}>
          {children}
        </ul>
      </div>
    </div>
  );
}
