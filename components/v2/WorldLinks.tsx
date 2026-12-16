"use client";

import { useEffect, useRef, useState } from "react";

// Planeta de pontos, em 3D (perspectiva, eixo inclinado, o outro lado ao fundo, rede flutuando em volta). Os pontos saem
// dele e se reorganizam no mapa dos países (o mesmo da seção "Presença global", recortado sem o mar).
// Depois, conexões saem da sede (Orlando) e se desenham devagar, quatro por vez (.wl-* em app/globals.css).
// Com "reduzir movimento", o mapa já aparece aberto e as linhas ficam paradas.
// paises.json: contornos (Natural Earth) em décimos de grau, [lng, lat, lng, lat…].
const RAD = Math.PI / 180, L0 = -169, L1 = 191;
const W = 1000, K = W / ((L1 - L0) * RAD);
const proj = (la: number) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * la * RAD)); // Miller: como o mapa da página, com menos exagero nos polos
const TOP = proj(83.7), H = Math.round((TOP - proj(-56)) * K);
const xy = (lng: number, lat: number): [number, number] => [(lng - L0) * RAD * K, (TOP - proj(lat)) * K];

const SLOT = 2.2; // segundos entre o começo de uma conexão e o da próxima: 4 aparecem ao mesmo tempo (ver wl-line)
// tudo sai da sede, em Orlando, para países da seção "Presença global" (na ordem em que aparecem, alternando as regiões)
const HOME = xy(-81.46, 28.45);
const PTS = ([
  [-46.63, -23.55], // São Paulo
  [-0.13, 51.51], // Londres
  [103.82, 1.35], // Singapura
  [28.05, -26.2], // Joanesburgo
  [-79.38, 43.65], // Toronto
  [55.27, 25.2], // Dubai
  [151.21, -33.87], // Sydney
  [-3.7, 40.42], // Madri
  [139.65, 35.68], // Tóquio
] as [number, number][]).map(([a, b]) => xy(a, b));
const f1 = (p: number[]) => p.map((v) => v.toFixed(1)).join(" ");
const ARCS = PTS.map((b) => {
  const a = HOME;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; // arco sempre curvado para cima
  if (ny > 0) { nx = -nx; ny = -ny; }
  return `M${f1(a)}Q${f1([(a[0] + b[0]) / 2 + nx * d * 0.2, (a[1] + b[1]) / 2 + ny * d * 0.2])} ${f1(b)}`;
});

const SPIN = 6400, OPEN_AT = 3300; // ms: duração total e momento em que os pontos começam a sair do planeta
const smooth = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (u * (6 * u - 15) + 10); };
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

type Ring = { p: Float32Array; c: number };
type Dot = { la: number; lo: number; mx: number; my: number; delay: number; keep: boolean };
const BLUE = "0,50,200";
const INK = "6,13,32"; // traços e pontos quase pretos; o azul fica só nos destaques (sede, cidades, conexões, rede)
// pontos sobre a terra (a terra é pintada num mapa pequeno e lida de volta)
function landDots(rings: Ring[], step: number): Dot[] {
  const c = document.createElement("canvas"); c.width = 1440; c.height = 720;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  for (const { p } of rings) for (const sh of [0, 360, -360]) {
    g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo((p[i] + sh - L0) * 4, (90 - p[i + 1]) * 4); g.fill();
  }
  const px = g.getImageData(0, 0, 1440, 720).data, o: Dot[] = [];
  for (let la = 83; la > -56; la -= step) for (let lo = L0 + 0.5; lo < L1; lo += step) {
    if (px[(Math.round((90 - la) * 4) * 1440 + Math.round((lo - L0) * 4)) * 4 + 3] <= 128) continue;
    const n = o.length, q = Math.round((lo - L0) / step), [mx, my] = xy(lo, la);
    // no planeta, menos pontos por volta perto dos polos (a distância entre eles fica igual em toda a superfície)
    o.push({ la: la * RAD, lo: lo * RAD, mx, my, delay: 0.42 * (Math.abs(mx - W / 2) / (W / 2)) * 0.6 + 0.2 * noise(n), keep: Math.floor(q * Math.cos(la * RAD)) !== Math.floor((q - 1) * Math.cos(la * RAD)) });
  }
  return o;
}
// rede que flutua em volta do planeta: pontos em alturas diferentes, ligados aos vizinhos
const NET = Array.from({ length: 78 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 78, a = i * 2.39996 + noise(i) * 0.7;
  return { la: Math.asin(y), lo: a, h: 1.06 + 0.12 * noise(i + 50), r: 1.6 + 3.6 * noise(i + 90) ** 2 };
});
const unit = (la: number, lo: number) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
const LINKS = NET.flatMap((a, i) => {
  const u = unit(a.la, a.lo);
  return NET.map((b, q) => { const v = unit(b.la, b.lo); return [q, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]]; })
    .filter(([q]) => q > i).sort((x, y) => y[1] - x[1]).slice(0, 2).filter(([, d]) => d > 0.8).map(([q]) => [i, q]);
});

const R = H * 0.42, CX = W / 2, CY = H * 0.5, CAM = 3.4; // planeta visto em perspectiva, com o eixo inclinado
const TX = 16 * RAD, TZ = -14 * RAD;
// países em branco, com divisas finas quase pretas, sem sombra (pronto uma vez, só copiado a cada quadro)
const LP = 40;
function landArt(rings: Ring[], k: number) {
  const c = document.createElement("canvas"); c.width = Math.round((W + 2 * LP) * k); c.height = Math.round((H + 2 * LP) * k);
  const g = c.getContext("2d")!;
  g.setTransform(k, 0, 0, k, LP * k, LP * k); g.beginPath();
  for (const { p } of rings) { for (let i = 0; i < p.length; i += 2) { const [x, y] = xy(p[i], p[i + 1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); }
  g.fillStyle = "#fff"; g.fill();
  g.strokeStyle = `rgba(${INK},.72)`; g.lineWidth = 0.4; g.lineJoin = "round"; g.stroke();
  return c;
}
function draw(cv: HTMLCanvasElement, land: HTMLCanvasElement, dots: Dot[], ms: number) {
  const g = cv.getContext("2d"), w = cv.clientWidth, live = ms < SPIN, dpr = Math.min(live ? 1.5 : 2, devicePixelRatio || 1);
  if (!g || !w) return;
  const pad = cv.clientHeight / 4; // folga em volta do desenho, para a rede nunca ser cortada (o canvas é 200% da altura da caixa)
  const pw = Math.round(w * dpr), phh = Math.round(cv.clientHeight * dpr);
  if (cv.width !== pw || cv.height !== phh) { cv.width = pw; cv.height = phh; }
  const s = w / W;
  g.setTransform(dpr * s, 0, 0, dpr * s, 0, pad * dpr);
  g.clearRect(-10, -H, W + 20, H * 3);
  const intro = smooth(ms / 1100), o = Math.max(0, (ms - OPEN_AT) / (SPIN - OPEN_AT)), globe = 1 - smooth(o / 0.5);
  const lng0 = (52 - 0.021 * ms) * RAD; // gira como a Terra, devagar e sempre no mesmo ritmo
  const cx = Math.cos(TX), sx = Math.sin(TX), cz = Math.cos(TZ), sz = Math.sin(TZ), grow = R * (0.94 + 0.06 * intro);
  const at = (la: number, lo: number, h: number): [number, number, number] => {
    const c = Math.cos(la), x0 = c * Math.sin(lo - lng0), y0 = Math.sin(la), z0 = c * Math.cos(lo - lng0);
    const y1 = y0 * cx - z0 * sx, z = (y0 * sx + z0 * cx) * h, x = x0 * cz - y1 * sz, y = x0 * sz + y1 * cz, f = (CAM / (CAM - z)) * h * grow;
    return [CX + x * f, CY - y * f, z];
  };
  if (globe > 0.004) {
    const rr = grow * CAM / Math.sqrt(CAM * CAM - 1), a = globe * intro;
    // atmosfera e corpo do planeta: luz de cima à esquerda, sombra embaixo à direita
    let gr = g.createRadialGradient(CX, CY, rr * 0.96, CX, CY, rr * 1.13);
    gr.addColorStop(0, "rgba(120,160,225,.20)"); gr.addColorStop(1, "rgba(120,160,225,0)");
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(CX, CY, rr * 1.13, 0, 6.3); g.fill();
    gr = g.createRadialGradient(CX - rr * 0.38, CY - rr * 0.42, rr * 0.05, CX - rr * 0.12, CY - rr * 0.14, rr * 1.2);
    gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.5, "#f6f9fe"); gr.addColorStop(0.8, "#e0e9f6"); gr.addColorStop(1, "#b9cae4");
    g.fillStyle = gr; g.beginPath(); g.arc(CX, CY, rr, 0, 6.3); g.fill();
    g.globalAlpha = 1;
  }
  // divisas dos países: aparecem quando o mapa termina de se formar
  const bd = smooth((o - 0.72) / 0.28);
  if (bd > 0) {
    g.globalAlpha = bd; g.drawImage(land, -LP, -LP, W + 2 * LP, H + 2 * LP); g.globalAlpha = 1;
  }
  // pontos agrupados por intensidade (10 níveis) para desenhar rápido
  const band: number[][] = Array.from({ length: 10 }, () => []), r0 = Math.max(1.3, 0.62 / s);
  for (const d of dots) {
    const t = o <= 0 ? 0 : smooth((o - d.delay) / 0.5);
    let x = d.mx, y = d.my, al = 0.35, r = r0;
    if (t < 1) {
      const [gx, gy, z] = at(d.la, d.lo, 1 + 0.16 * Math.sin(Math.PI * t));
      // frente: mais forte perto da borda, como na referência; atrás: bem leve, dá para ver através
      const ga = (d.keep ? 1 : 0) * (z > 0.28 ? 0.5 + 0.42 * (1 - z) : 0.1) * intro, gs = r0 * (z > 0.28 ? 0.95 + 0.25 * z : 0.75);
      x = gx + (d.mx - gx) * t; y = gy + (d.my - gy) * t; al = ga + (al - ga) * t; r = gs + (r - gs) * t;
    }
    if (al > 0.02) band[Math.min(9, Math.floor(al * 10))].push(x, y, r);
  }
  band.forEach((b, n) => {
    if (!b.length) return;
    g.fillStyle = `rgba(${INK},${(n + 0.5) / 10})`; g.beginPath();
    for (let i = 0; i < b.length; i += 3) { g.moveTo(b[i] + b[i + 2], b[i + 1]); g.arc(b[i], b[i + 1], b[i + 2], 0, 6.3); }
    g.fill();
  });
  if (globe > 0.004) { // rede em volta: some quando os pontos saem
    const far = 1 + 0.06 * smooth(o / 0.5), P = NET.map((n) => at(n.la, n.lo + ms * 0.00005, n.h * far)), a = globe * smooth((ms - 500) / 1200);
    const hid = (q: number[]) => q[2] < 0 && Math.hypot(q[0] - CX, q[1] - CY) < grow;
    g.lineWidth = 0.8;
    for (const [i, q] of LINKS) { const A = P[i], B = P[q], k = hid(A) || hid(B) ? 0.05 : A[2] + B[2] < 0 ? 0.14 : 0.26; g.strokeStyle = `rgba(${BLUE},${(k * a).toFixed(3)})`; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
    P.forEach((q, i) => { const k = hid(q) ? 0.07 : q[2] < 0 ? 0.22 : 0.5; g.fillStyle = `rgba(${BLUE},${(k * a).toFixed(3)})`; g.beginPath(); g.arc(q[0], q[1], NET[i].r * (1 + 0.25 * q[2]), 0, 6.3); g.fill(); });
  }
}

export default function WorldLinks({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const el = cv.current!;
    let rings: Ring[] | null = null, land: HTMLCanvasElement | null = null, dots: Dot[] = [], raf = 0, t0 = 0, done = false, dead = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = (now: number) => {
      t0 ||= now;
      const ms = now - t0;
      draw(el, land!, dots, Math.min(ms, SPIN));
      if (ms < SPIN) raf = requestAnimationFrame(run);
      else { done = true; setOpen(true); }
    };
    setOpen(false); // recomeça do planeta sempre que o efeito é refeito
    const start = () => {
      if (!rings || !el.clientWidth) return; // a versão escondida (celular × computador) não anima
      dots = landDots(rings, el.clientWidth < 520 ? 2.6 : 1.8);
      land = landArt(rings, (el.clientWidth / W) * Math.min(2, devicePixelRatio || 1));
      if (done) draw(el, land, dots, SPIN);
      else if (still) { done = true; draw(el, land, dots, SPIN); setOpen(true); }
      else if (!raf) raf = requestAnimationFrame(run);
    };
    const ro = new ResizeObserver(start);
    ro.observe(el);
    fetch("/site/expansao/paises.json").then((r) => r.json()).then((d: number[][]) => {
      if (dead) return;
      rings = d.map((r) => {
        let a = Infinity, b = -Infinity;
        for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); b = Math.max(b, r[i]); }
        return { p: Float32Array.from(r, (v) => v / 10), c: (a + b) / 20 };
      });
      start();
    }).catch(() => {});
    return () => { dead = true; ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const total = `${ARCS.length * SLOT}s`;
  return (
    <div aria-hidden className={`pointer-events-none ${className}`} style={{ aspectRatio: `${W} / ${H}`, ...style }}>
      {/* clarão branco suave atrás do mapa */}
      <div className="absolute -inset-x-[8%] -inset-y-[16%] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(255,255,255,.34)_0%,rgba(255,255,255,.22)_50%,rgba(255,255,255,0)_100%)]" />
      <canvas ref={cv} className="absolute -top-[50%] left-0 h-[200%] w-full" />
      {open && (
        <svg viewBox={`0 0 ${W} ${H}`} className="wl-in absolute inset-0 size-full overflow-visible" fill="none">
          {ARCS.map((d, i) => (
            <path key={d} d={d} pathLength={1} className="wl-line" stroke="#0032c8" strokeWidth={1.5} strokeLinecap="round" vectorEffect="non-scaling-stroke"
              style={{ animationDuration: total, animationDelay: `${0.4 + i * SLOT}s` }} />
          ))}
          <circle cx={HOME[0]} cy={HOME[1]} r={5} fill="#0032c8" stroke="#fff" strokeWidth={1.6} />
          {PTS.map(([x, y], i) => (
            <g key={x}>
              <circle cx={x} cy={y} r={9} fill="#0032c8" className="wl-ring" style={{ animationDuration: total, animationDelay: `${0.4 + i * SLOT}s` }} />
              <circle cx={x} cy={y} r={3.2} fill="#0032c8" stroke="#fff" strokeWidth={1.2} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
