"use client";

import { useEffect, useState } from "react";
import { useT } from "./LangProvider";

/** Telas que se revezam (troca suave a cada `ms`); para na tela atual se o usuário preferir menos movimento. */
export default function ScreenCycle({ imgs, alt = "", ms = 3200, className = "" }: { imgs: string[]; alt?: string; ms?: number; className?: string }) {
  const T = useT();
  const [k, setK] = useState(0);
  useEffect(() => {
    if (imgs.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setK((i) => (i + 1) % imgs.length), ms);
    return () => clearInterval(t);
  }, [imgs.length, ms]);
  return (
    <div className={`relative ${className}`}>
      {imgs.map((src, i) => (
        <img key={src} alt={i === k ? T(alt) : ""} aria-hidden={i !== k} src={src} loading={i === 0 ? undefined : "lazy"}
          className={`${i === 0 ? "relative" : "absolute inset-0"} size-full object-contain transition-opacity duration-700 motion-reduce:transition-none ${i === k ? "opacity-100" : "opacity-0"}`} />
      ))}
    </div>
  );
}
