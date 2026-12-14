"use client";

import { useEffect, useRef, useState } from "react";
import { lib, type Inst } from "./FilterStages";
import StreamVideo from "./StreamVideo";
import { useT } from "./LangProvider";

// Os filtros em 3D da home (public/site/filters3d.js) lado a lado, no fundo de água da home. Usado na mídia do
// item de filtragem das páginas de linha (Essentials e Professional): PPF, ACF, UFF ou ROF (conforme o modelo) e AAF.
export default function FilterRow3D({ labels, alt, className = "" }: { labels: string[]; alt: string; className?: string }) {
  const T = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const inst = useRef<Inst | null>(null);
  const [vid, setVid] = useState(false); // vídeo de água da home: só carrega quando o bloco está chegando
  const key = labels.join("|");
  const cur = useRef(key); // o 3D monta só quando o bloco chega na tela: usa os filtros do modelo escolhido naquele momento
  cur.current = key;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let alive = true, started = false;
    const start = async () => {
      if (started) return;
      started = true;
      io.disconnect();
      removeEventListener("scroll", near);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setVid(true);
      const api = await lib().catch(() => null);
      if (!api || !alive) return;
      try { inst.current = await api.mount(el); } catch { return; }
      if (!alive) return inst.current.destroy();
      inst.current.show(cur.current.split("|"), 0, false); // troca direta, sem a entrada animada (piscava a cada troca)
    };
    // carrega quando o bloco está chegando na tela. Além do observador, confere a posição na rolagem e logo ao montar:
    // o observador às vezes não avisava (o bloco ficava só com o fundo de água, sem os filtros)
    const near = () => { const r = el.getBoundingClientRect(); if (r.width && r.top < innerHeight + 300 && r.bottom > -300) start(); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); }, { rootMargin: "300px 0px" });
    io.observe(el);
    addEventListener("scroll", near, { passive: true });
    near();
    return () => { alive = false; io.disconnect(); removeEventListener("scroll", near); inst.current?.destroy(); inst.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // troca de modelo (UFF ↔ ROF): os filtros novos entram direto, sem animação
  useEffect(() => {
    inst.current?.show(key.split("|"), 0, false);
  }, [key]);

  return (
    <div className={`isolate bg-[#e8f1fd] bg-[url(/site/filtros/agua-fundo.webp)] bg-cover bg-center ${className}`}>
      {vid && <StreamVideo aria-hidden src="/site/v/agua-fundo" poster="/site/filtros/agua-fundo.webp" autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />}
      <canvas ref={canvas} role="img" aria-label={T(alt)} className="absolute inset-0 size-full" />
    </div>
  );
}
