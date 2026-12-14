"use client";

import { useEffect, useRef, useState } from "react";
import MediaAd, { isAd } from "./MediaAd";

// Anúncios na tela de um produto dentro de uma foto. A tela da foto está em perspectiva,
// então os anúncios são projetados nos 4 cantos mapeados (frações da largura/altura da foto).
export type Pt = [number, number];
export type Quad = [Pt, Pt, Pt, Pt]; // sup. esq., sup. dir., inf. dir., inf. esq.
const W0 = 720, H0 = 1269; // tamanho dos anúncios (1080 × 1903 reduzido)
// A perspectiva (matrix3d) é desenhada pela placa de vídeo sem suavizar a redução: encolher 720 px para ~150 px
// quebra traços finos (ícones, letras pequenas). Por isso há versões já reduzidas (nome-240/360/480.webp) e o
// anúncio usa a menor que ainda cobre a largura real da tela × densidade de pixels; a camada tem esse mesmo tamanho.
const SIZES = [240, 360, 480, W0];

function homography(q: Quad, W: number, H: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, h = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${x0},${y0},0,1)`;
}

export default function ScreenSlides({ srcs, quad, index }: { srcs: string[]; quad: Quad; index: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<string>();
  const [w, setW] = useState(W0);
  const h = Math.round((w * H0) / W0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const { offsetWidth: bw, offsetHeight: bh } = el;
      if (!bw) return;
      // largura da tela na foto (maior dos lados de cima e de baixo) em pixels reais
      const sw = Math.max(quad[1][0] - quad[0][0], quad[2][0] - quad[3][0]) * bw * (window.devicePixelRatio || 1);
      const nw = SIZES.find((n) => n >= sw * 1.25) ?? W0;
      setW(nw);
      // a borda do anúncio sai um pouco por cima da moldura preta da tela (3% da largura, 1,5% da altura de cada lado):
      // sem isso a beira serrilhada deixava ver um fio do anúncio azul gravado na foto
      const cx = quad.reduce((a, p) => a + p[0], 0) / 4, cy = quad.reduce((a, p) => a + p[1], 0) / 4;
      const qw = Math.max(quad[1][0] - quad[0][0], quad[2][0] - quad[3][0]), qh = Math.max(quad[3][1] - quad[0][1], quad[2][1] - quad[1][1]);
      const grown = quad.map(([x, y]) => [(x + Math.sign(x - cx) * qw * 0.03) * bw, (y + Math.sign(y - cy) * qh * 0.015) * bh]) as Quad;
      setM(homography(grown, nw, Math.round((nw * H0) / W0)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [quad]);

  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {m && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: w, height: h, transform: m }}>
          {/* "" = o banner original da foto (nada por cima) */}
          {srcs.map((s, k) => {
            const on = k === index % srcs.length ? "opacity-100" : "opacity-0";
            if (!s) return null;
            // "ad:<id>" = anúncio montado pelo site (traduzido); senão, imagem
            return isAd(s)
              ? <MediaAd key={s} id={s} className={`absolute inset-0 size-full transition-opacity duration-700 motion-reduce:transition-none ${on}`} />
              : <img key={s} alt="" src={w < W0 && s.startsWith("/site/media-ads/") ? s.replace(/\.webp$/, `-${w}.webp`) : s} loading="lazy" className={`absolute inset-0 size-full transition-opacity duration-700 motion-reduce:transition-none ${on}`} />;
          })}
        </div>
      )}
    </div>
  );
}
