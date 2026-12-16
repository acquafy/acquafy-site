"use client";

import { useEffect, useState } from "react";
import StreamVideo from "./StreamVideo";

// Filme do produto no banner (fundo branco): toca uma vez e para no último quadro. O modo "multiply" faz o branco do
// vídeo sumir no fundo do banner (as bordas do filme já são brancas), então não aparece nenhum retângulo. O quadro do filme é maior
// que o espaço do produto, para a água ter folga: os filtros parados ocupam o mesmo lugar da foto que havia antes.
// Com "reduzir movimento" no aparelho, aparece só a imagem final.
const frame = "absolute left-1/2 w-auto max-w-none -translate-x-1/2 pointer-events-none";

// `cut` é o recorte (silhueta branca) do pilar e dos filtros parados: fica atrás do filme, para o efeito de água do fundo não
// aparecer por cima deles. O fundo só começa a reagir (onLand) quando os filtros encostam no pilar e o recorte passa a valer.
const LAND = 4.6; // segundo em que o último filtro já está parado
export default function ProductFilm({ src, first, last, cut, alt, onLand }: { src: string; first: string; last: string; cut?: string; alt: string; onLand?: () => void }) {
  const [still, setStill] = useState(false);
  const [landed, setLanded] = useState(false);
  const land = () => { if (!landed) { setLanded(true); onLand?.(); } };
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); land(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // --h = altura que a foto anterior (2400 × 1945) tinha neste espaço; o filme é 1,456× maior, com o pé dos filtros no mesmo lugar
  const box = { "--h": "min(100cqh, var(--k))", height: "calc(var(--h) * 1.456)", bottom: "calc(var(--h) * -0.125)", aspectRatio: "5 / 4" } as React.CSSProperties;
  return (
    <>
    {/* clarão atrás: sem ele, o azul do fundo tingiria os filtros brancos */}
    <div aria-hidden className="absolute -inset-x-[14%] -bottom-[14%] -top-[22%] bg-[radial-gradient(50%_50%_at_50%_50%,#fff_35%,rgba(255,255,255,.75)_60%,rgba(255,255,255,0)_100%)]" />
    {cut && <div aria-hidden className={`absolute inset-0 transition-opacity duration-500 [--k:72cqw] [container-type:size] lg:[--k:81cqw] ${landed ? "opacity-100" : "opacity-0"}`}><img alt="" src={cut} className={frame} style={box} /></div>}
    <div className="absolute inset-0 mix-blend-multiply [--k:72cqw] [container-type:size] lg:[--k:81cqw]">
      {still
        ? <img alt={alt} src={last} className={frame} style={box} />
        : <StreamVideo src={src} poster={first} autoPlay muted playsInline preload="auto" aria-label={alt} onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= LAND) land(); }} onEnded={land} className={frame} style={box} />}
    </div>
    </>
  );
}
