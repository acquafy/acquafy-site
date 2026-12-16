"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "./LangProvider";

export type ProductSlide = { name: string; text: string; img: string; href: string };

/** Fotos dos produtos em ambiente real, de ponta a ponta do bloco, que passam para o lado sozinhos; pausa com o mouse ou o foco em cima, arrasta no celular e respeita "menos movimento". */
export default function ProductSlides({ items, label, ms = 4000, className = "" }: { items: ProductSlide[]; label: string; ms?: number; className?: string }) {
  const T = useT();
  const [k, setK] = useState(0);
  const [hold, setHold] = useState(false);
  const x0 = useRef<number | null>(null);
  const n = items.length;
  useEffect(() => {
    if (hold || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setK((i) => (i + 1) % n), ms);
    return () => clearTimeout(t);
  }, [k, hold, n, ms]);
  return (
    <div role="region" aria-roledescription={T("carrossel")} aria-label={T(label)} className={`relative min-w-0 overflow-hidden ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHold(true)} onBlur={() => setHold(false)}
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const d = x0.current === null ? 0 : e.changedTouches[0].clientX - x0.current;
        x0.current = null;
        if (Math.abs(d) > 40) setK((i) => (i + (d < 0 ? 1 : n - 1)) % n);
      }}>
      <ul className="flex h-full touch-pan-y transition-transform duration-[900ms] ease-[cubic-bezier(.65,0,.25,1)] motion-reduce:transition-none" style={{ transform: `translateX(-${k * 100}%)` }}>
        {items.map((p, i) => (
          <li key={p.name} aria-hidden={i !== k} className="relative h-full w-full shrink-0">
            <Link href={p.href} tabIndex={i === k ? 0 : -1} draggable={false} className="absolute inset-0 block">
              <img src={p.img} alt={p.name} draggable={false} loading="lazy" className="size-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(6,16,44,.82)_0%,rgba(6,16,44,.5)_55%,rgba(6,16,44,0)_100%)] px-[clamp(20px,2.4vw,36px)] pb-[clamp(46px,4vw,56px)] pt-[72px]">
                <span className="block font-heavy text-[clamp(20px,1.6vw,24px)] leading-[1.2] text-white">{p.name}</span>
                <span className="mt-[4px] block text-[16px] leading-[1.4] text-white/90">{T(p.text)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="absolute bottom-[14px] left-[clamp(15px,calc(2.4vw-5px),31px)] flex">
        {items.map((p, i) => (
          <button key={p.name} type="button" aria-label={p.name} aria-current={i === k} onClick={() => setK(i)} className="flex h-[28px] items-center px-[5px]">
            <span className={`block h-[8px] rounded-full transition-all duration-300 ${i === k ? "w-[26px] bg-white" : "w-[8px] bg-white/50"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
