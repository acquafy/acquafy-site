"use client";

import { useEffect, useRef, useState } from "react";
import type React from "react";
import type { Slide } from "@/lib/home-v2";
import { HERO } from "@/lib/home-v2";
import Icon from "./Icon";
import Slot from "./Slot";
import A from "./A";
import StreamVideo from "./StreamVideo";
import { useT } from "./LangProvider";
import ScreenSlides from "./ScreenSlides";
import ProductFilm from "./ProductFilm";
import WaterBg from "./WaterBg";
import WorldLinks from "./WorldLinks";

type StripItem = { icon: string; title: string; text?: string };

// Banner da V2 (referências "… - BANNER"): foto de ambiente em toda a largura (provisória até a imagem final),
// texto à esquerda (centralizado no celular e tablet, < 1024) (linha, traço azul, título grande, frase, 2 botões), produto à direita,
// setas redondas nas laterais e bolinhas embaixo quando há mais de um slide. Troca sozinho a cada 7 s.
// Com `strip`, a faixa de destaques aparece logo abaixo, como nas referências.
// Celular e tablet (< 1024): a cena da foto (de `phone.top` a `phone.bottom` da altura da foto, centro horizontal em
// `phone.x`) fica entre o texto (até ~265 px do topo) e os botões (~102 px do pé), sem ficar por baixo deles.
// A foto cobre sempre a largura e o pé do banner; acima dela, a cor do topo da foto (`phone.fill`), com transição suave.
// --te = fim do texto (px do topo) e --bt = espaço dos botões (px do pé), medidos na página; abaixo, valores de reserva.
const TEXT_END = "var(--te, 280px)", BUTTONS = "var(--bt, 124px)";
const SAFE = 30; // espaço de segurança entre o produto e o texto / os botões (celular e tablet)

// Computador (≥ 1024): o bloco-base (`frame` da largura da foto) ocupa a coluna de 1440, com o centro em `cx` da
// largura da foto (padrão 0,5). O deslocamento é limitado para a foto sempre cobrir o banner nas telas mais largas.
// `after` = ponto da foto (fração da largura, ex.: borda esquerda do produto) que fica sempre depois do fim do texto
// (--tx, medido) com 32 px de folga: em telas menores a foto anda para a direita e, se preciso, cresce.
// `frameH` = altura do bloco-base (fração da altura da foto): o bloco cabe inteiro também na altura do banner (em telas
// mais baixas a foto não amplia além disso e mostra mais das laterais), sempre cobrindo o banner.
const TEXT_RIGHT = "var(--tx, 0px)";
// `scene` = começo e fim dos aparelhos/produtos na largura da foto: o conjunto cabe sempre inteiro na metade direita da
// coluna de 1440 (com a margem lateral) e fica centralizado nela; o texto fica na outra metade. Se a foto, nesse tamanho,
// não chegar ao topo/pé do banner (tela estreita e alta), a borda esfuma para `bg`, a mesma cor do fundo dela.
const COL = "min(100cqw, 1440px)", PAD = "clamp(16px, 3vw, 40px)", TEXT_PART = 0.48;
function sceneStyle(h: Slide): React.CSSProperties {
  const { l, r } = h.scene!;
  const ra = h.ratio ?? 2;
  const w = `max(100cqw, min(${(ra * 100).toFixed(2)}cqh, calc((${COL} * ${1 - TEXT_PART} - ${PAD}) / ${(r - l).toFixed(4)})))`;
  const center = `calc((100cqw - ${COL}) / 2 + (${COL} * ${1 + TEXT_PART} - ${PAD}) / 2)`;
  const edge = `calc(max(0px, 100cqh - ${w} / ${ra}) * 1000)`; // 0 quando a foto cobre a altura; grande quando sobra
  const soft = `min(14%, ${edge})`;
  const mask = `linear-gradient(180deg, transparent 0, #000 ${soft}, #000 calc(100% - ${soft}), transparent 100%)`;
  return { width: w, left: `clamp(calc(100cqw - ${w}), calc(${center} - ${((l + r) / 2).toFixed(4)} * ${w}), 0px)`, transform: "translateY(-50%)", maskImage: mask, WebkitMaskImage: mask };
}
function deskStyle(h: Slide): React.CSSProperties {
  if (h.scene) return sceneStyle(h);
  const a = h.after;
  const r = h.ratio ?? 2;
  const need = a ? `, calc((${TEXT_RIGHT} + 32px) / ${a})` : "";
  const byWidth = `calc(min(100cqw, 1440px) / ${h.frame})`;
  const box = h.frameH ? `min(${byWidth}, calc(100cqh * ${r} / ${h.frameH}))` : byWidth;
  const w = `max(100cqw, ${(r * 100).toFixed(2)}cqh, ${box}${need})`;
  const lim = `calc((${w} - 100cqw) / 2)`;
  const shift = `clamp(-1 * ${lim}, calc(${(h.cx ?? 0.5) - 0.5} * ${w}), ${lim})`;
  // borda esquerda da foto. Com diagrama (`frameH`): a borda esquerda do bloco fica sempre na borda esquerda da coluna
  // de 1440 (onde começa o texto); quando o bloco cabe pela altura e fica mais estreito que a coluna, a sobra aparece
  // à direita, e nada de fora do bloco (ex.: a planta) entra por trás do texto.
  const boxLeft = (h.cx ?? 0.5) - h.frame! / 2;
  const base = h.frameH
    ? `clamp(calc(100cqw - ${w}), calc(max(0px, (100cqw - 1440px) / 2) - ${boxLeft.toFixed(4)} * ${w}), 0px)`
    : `calc(50cqw - ${w} / 2 - ${shift})`;
  const left = a ? `clamp(calc(100cqw - ${w}), max(${base}, calc(${TEXT_RIGHT} + 32px - ${a} * ${w})), 0px)` : base;
  // `cy` = centro do bloco-base na altura da foto (padrão 0,5); o deslocamento vertical também não descobre o banner
  const limV = `calc((${w} / ${r} - 100cqh) / 2)`;
  const top = h.cy ? `calc(50% - clamp(-1 * ${limV}, calc(${h.cy - 0.5} * ${w} / ${r}), ${limV}))` : undefined;
  return { width: w, left, top, transform: "translateY(-50%)" };
}
// `clear` = até onde vai a parte limpa da foto à esquerda (fração da largura, ex.: a parede lisa): no computador o
// texto não passa dela (com 8 px de folga), acompanhando a foto conforme a tela muda; mínimo de 340 px.
// (usar `clear` ou `after`, não os dois: um depende do outro)
function textMax(h: Slide): string | undefined {
  if (h.scene) return `calc(${COL} * ${TEXT_PART} - ${PAD})`;
  if (!h.clear || !h.img || !h.frame) return undefined;
  const d = deskStyle(h);
  const col = "calc(max(0px, (100cqw - 1440px) / 2) + clamp(16px, 3vw, 40px))"; // início da coluna do texto
  return `max(340px, calc(${d.left} + ${h.clear} * ${d.width} - ${col} - 8px))`;
}
function phoneStyle(h: Slide): React.CSSProperties {
  const p = h.phone ?? { w: 150, x: 0.5, top: 0.2, bottom: 0.7, fill: "#eef4fd" };
  const r = h.ratio ?? 2;
  const fit = `calc(100cqw / ${r} * 0.85)`; // quase cobrindo a largura (em telas deitadas sobra uma margem que se funde à cor de fundo)
  const scale = `calc(${p.w}cqw / ${r})`; // tamanho máximo: a cena inteira (Neo UP até a moça) ainda cabe na largura
  const band = `calc((100cqh - ${TEXT_END} - ${BUTTONS}) / ${(p.bottom - p.top).toFixed(3)})`; // cabe entre texto e botões
  const hh = `max(${fit}, min(${scale}, ${band}))`;
  const ww = `calc(${hh} * ${r})`;
  const gap = `max(0px, calc((100cqw - ${ww}) / 2))`; // sobra lateral quando a foto é mais estreita que a tela
  const mask = `linear-gradient(180deg, transparent 0, #000 14%), linear-gradient(90deg, transparent 0, #000 ${gap}, #000 calc(100% - ${gap}), transparent 100%)`;
  return {
    height: hh,
    width: ww,
    // a cena fica centralizada na altura entre o texto e os botões (o que vem abaixo dela, como reflexos, é só complemento)
    top: `max(calc(${TEXT_END} + (100cqh - ${TEXT_END} - ${BUTTONS} - ${(p.bottom - p.top).toFixed(3)} * ${hh}) / 2 - ${p.top} * ${hh}), calc(100cqh - ${hh}))`,
    left: `clamp(min(calc(100cqw - ${ww}), ${gap}), calc(50cqw - ${p.x} * ${ww}), ${gap})`,
    maskImage: mask,
    WebkitMaskImage: mask,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
  };
}

// Vídeo do banner, no mesmo lugar e tamanho da foto-base (que fica por baixo). Há um para o computador (`desk`) e um
// para celular/tablet: só o da tela atual carrega e toca. Quando o slide fica ativo, o vídeo aparece por cima da foto e
// toca do início; ao chegar em `videoEnd` (ou no fim do arquivo), some e volta a foto-base. Com "reduzir movimento",
// fica só a foto. Um clique no banner (fora dos botões e setas) muda `tap`: tocando → pausa; pausado → continua de onde
// parou; já terminado (foto de volta) → toca de novo do início.
function BannerVideo({ h, desk = false, active, tap, onEnd, onPause, poster, className, style }: { h: Slide; desk?: boolean; active: boolean; tap: number; onEnd: () => void; onPause: (paused: boolean) => void; poster: string; className: string; style: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [show, setShow] = useState(false);
  const end = h.videoEnd;
  const frame = useRef(0);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setOn(mq.matches === desk && !still.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [desk]);
  // termina no quadro exato de `videoEnd` (o evento timeupdate chega só a cada ~250 ms)
  const watch = (v: HTMLVideoElement) => {
    if (frame.current) v.cancelVideoFrameCallback(frame.current);
    frame.current = 0;
    if (!end || !("requestVideoFrameCallback" in v)) return;
    const tick = (_: number, m: { mediaTime: number }) => {
      if (m.mediaTime >= end - 0.02) { frame.current = 0; finish(); }
      else frame.current = v.requestVideoFrameCallback(tick);
    };
    frame.current = v.requestVideoFrameCallback(tick);
  };
  useEffect(() => {
    const v = ref.current;
    if (!v || !on) return;
    if (!active) {
      v.pause();
      setShow(false);
      return;
    }
    v.currentTime = 0;
    v.play().catch(() => {});
    watch(v);
    return () => { if (frame.current) v.cancelVideoFrameCallback(frame.current); frame.current = 0; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, on, end]);
  // clique no banner: pausa / continua / toca de novo
  const lastTap = useRef(tap);
  useEffect(() => {
    if (tap === lastTap.current) return;
    lastTap.current = tap;
    const v = ref.current;
    if (!v || !on || !active) return;
    if (!v.paused) {
      v.pause();
      onPause(true);
      return;
    }
    if (!show) v.currentTime = 0;
    v.play().catch(() => {});
    watch(v);
    onPause(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tap]);
  const finish = () => {
    ref.current?.pause();
    setShow(false);
    onEnd();
  };
  const time = () => {
    const v = ref.current;
    if (v && end && v.currentTime >= end) finish();
  };
  return (
    <>
      <img alt="" src={poster} className={className} style={style} />
      {on && (
        <StreamVideo
          ref={ref}
          src={h.video!}
          muted
          playsInline
          preload="auto"
          onPlaying={() => setShow(true)}
          onTimeUpdate={time}
          onEnded={finish}
          aria-hidden
          className={`${className} transition-opacity duration-700 ${show ? "opacity-100" : "opacity-0"}`}
          style={style}
        />
      )}
    </>
  );
}

// celular/tablet com a posição medida: só esfuma a borda da foto que não chega ao topo/pé do banner (vira a cor `fill`)
function phonePlaced(q: { height: number; width: number; top: number; left: number; fadeTop: boolean; fadeBot: boolean }): React.CSSProperties {
  const m = `linear-gradient(180deg, ${q.fadeTop ? "transparent 0, #000 12%" : "#000 0"}, ${q.fadeBot ? "#000 88%, transparent 100%" : "#000 100%"})`;
  return { height: q.height, width: q.width, top: q.top, left: q.left, maskImage: m, WebkitMaskImage: m };
}

// sem a máscara de esfumado (a camada sobre a foto usa só o tamanho e a posição dela)
function noMask(st: React.CSSProperties): React.CSSProperties {
  const { maskImage, WebkitMaskImage, maskComposite, WebkitMaskComposite, ...rest } = st as React.CSSProperties & { WebkitMaskComposite?: string };
  void maskImage; void WebkitMaskImage; void maskComposite; void WebkitMaskComposite;
  return rest;
}

// `art`: conteúdo próprio no lugar do produto, à direita (ex.: um produto em 3D)
// `photoArt`: camada da cena para elementos que se enquadram sozinhos nela (ex.: aparelhos em 3D na Plataforma):
// computador = coluna direita do grid 1440 (com a margem lateral); celular/tablet = faixa da cena, na largura da tela
// com a margem lateral. Uma versão para o computador e outra para celular/tablet.
export default function Hero({ slides: slides0 = HERO, strip: strip0, label: label0 = "Destaques", art, photoArt }: { slides?: Slide[]; strip?: StripItem[]; label?: string; art?: React.ReactNode; photoArt?: { desk: React.ReactNode; mobile: React.ReactNode } }) {
  const T = useT();
  const slides = T(slides0);
  const strip = T(strip0);
  const strips = strip ? [strip, ...slides.flatMap((h) => (h.strip ? [h.strip] : []))] : []; // a da página e as próprias de algum slide
  const label = T(label0);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  // pausa a troca automática enquanto o foco do teclado está dentro do banner (dá tempo de ler)
  const [hold, setHold] = useState(false);
  const [landed, setLanded] = useState(false); // filme do produto terminou: o fundo de água passa a reagir
  const [tap, setTap] = useState(0); // clique no banner: pausa / continua / toca de novo o vídeo
  const [paused, setPaused] = useState(false); // vídeo pausado pelo clique: o banner não troca sozinho
  const n = slides.length;
  // troca sozinho: 7 s por slide; no slide com vídeo, 4 s depois que o vídeo termina (se o vídeo não tocar, 15 s)
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    setEnded(false);
    setPaused(false);
  }, [i]);
  useEffect(() => {
    if (n < 2 || !auto || hold || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vid = !!slides[i]?.video;
    const ms = vid ? (ended ? 4000 : 15000) : (slides[i]?.time ?? 1) * 7000; // `time` = fração dos 7 s (ex.: 0,6)
    const id = setTimeout(() => setI((x) => (x + 1) % n), ms);
    return () => clearTimeout(id);
  }, [auto, hold, paused, n, i, ended, slides]);
  // celular/tablet: arrastar para o lado troca o slide; ao entrar, uma seta pulsa por alguns segundos indicando isso
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    if (n < 2 || window.innerWidth >= 1024) return;
    setHint(true);
    const id = setTimeout(() => setHint(false), 4500);
    return () => clearTimeout(id);
  }, [n]);
  const go = (k: number) => {
    setAuto(false);
    setI(((k % n) + n) % n);
  };
  const s = slides[i];
  const stripAt = s.strip ? strips.indexOf(s.strip) : 0;
  const secRef = useRef<HTMLElement>(null);
  // celular/tablet: fundo escuro atrás do texto (top) ou dos botões (bot) → véu escuro e texto branco em vez do véu branco
  const [tones, setTones] = useState<{ top: boolean; bot: boolean; veil?: boolean }[]>([]);
  const dark = tones[i] ?? { top: false, bot: false }; // tom já medido de cada slide: troca na hora, sem atraso
  // celular/tablet: posição da foto de cada slide (px), calculada na medição; todos os slides com a mesma altura de banner
  // a posição da foto pode depender da largura do texto (--tx, --tw, medida na página) e os anúncios da tela só se
  // projetam depois de montados: nesses banners a foto só aparece depois da primeira medição, já no lugar e com o
  // anúncio por cima, de uma vez (sem esmaecer); a transição suave fica só para a troca de slides
  const [placed, setPlaced] = useState(false);
  const [fade, setFade] = useState(false); // transição só depois que a foto já apareceu (troca de slides)
  // a foto do slide inicial só aparece inteira: espera a imagem visível (computador ou celular) baixar e decodificar,
  // mede o texto e mostra de uma vez (sem ir surgindo de cima para baixo enquanto baixa)
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    let dead = false;
    const imgs = [...sec.querySelectorAll<HTMLImageElement>("[data-hero-slide='0'] img")].filter((im) => im.offsetWidth > 0);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const done = () => { if (!dead) requestAnimationFrame(() => setPlaced(true)); };
    Promise.all([fonts, ...imgs.map((im) => im.decode().catch(() => {}))]).then(done);
    const safety = setTimeout(done, 4000); // rede lenta: não deixa o banner vazio para sempre
    return () => { dead = true; clearTimeout(safety); };
  }, []);
  useEffect(() => { if (placed) { const id = requestAnimationFrame(() => requestAnimationFrame(() => setFade(true))); return () => cancelAnimationFrame(id); } }, [placed]);
  const [ph, setPh] = useState<{ height: number; width: number; top: number; left: number; fadeTop: boolean; fadeBot: boolean; te: number }[] | null>(null);
  // mede onde o texto termina e onde os botões começam, para a cena da foto ocupar exatamente o espaço entre eles
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const measure = () => {
      // altura da faixa de destaques (uma ou duas linhas), usada na altura do conjunto em telas ultrawide
      const strip = sec.nextElementSibling as HTMLElement | null;
      if (strip?.offsetHeight) sec.parentElement?.style.setProperty("--strip", `${strip.offsetHeight}px`);
      const r = sec.getBoundingClientRect();
      const t = sec.querySelector("[data-hero-text]")?.getBoundingClientRect();
      const b = sec.querySelector("[data-hero-btns]")?.getBoundingClientRect();
      if (t) sec.style.setProperty("--te", `${Math.round(t.bottom - r.top + SAFE)}px`);
      if (b && b.height) sec.style.setProperty("--bt", `${Math.round(r.bottom - b.top + SAFE)}px`);
      // celular e tablet (< 1024): todos os slides com a MESMA altura de banner. A foto cobre o banner inteiro (nada de
      // faixa de cor) e o produto (faixa `phone.top`–`phone.bottom`, centro `phone.x`) fica centralizado no espaço entre o
      // fim do texto de cada slide e os botões, no tamanho de `phone.w` (ou maior, se a foto precisar para cobrir).
      // A altura é a menor que funciona para todos os slides (e nunca menor que a do CSS).
      sec.style.minHeight = "";
      sec.style.maxHeight = "";
      const shots = slides.map((h) => (h.img && h.frame ? h : null));
      if (window.innerWidth < 1024 && t && b && b.height && shots.some(Boolean)) {
        const W = r.width;
        const bt = r.bottom - b.top + SAFE;
        // altura do texto de cada slide (cópias invisíveis na mesma largura)
        const hs = [...sec.querySelectorAll<HTMLElement>("[data-hero-measure] > div")].map((e) => e.getBoundingClientRect().height);
        const te0 = t.bottom - r.top + SAFE - t.height;
        // altura do banner = altura da tela menos o cabeçalho (56), igual em todos os slides (como no computador).
        // O produto fica no tamanho de `phone.w` (cena na largura) ou menor, se precisar caber entre o texto e os botões.
        // Texto alto em tela pequena: o banner passa da tela o necessário para a cena ainda cobrir a largura inteira.
        const H = Math.max(480, Math.round(document.documentElement.clientHeight - 56), ...slides.map((h, k) => (h.img && h.frame ? Math.round(te0 + (hs[k] ?? t.height) + bt + (W / (h.ratio ?? 2)) * ((h.phone?.bottom ?? 0.7) - (h.phone?.top ?? 0.2))) : 0)));
        sec.style.minHeight = `${H}px`;
        sec.style.maxHeight = `${H}px`;
        const tes = shots.map((_, k) => te0 + (hs[k] ?? t.height));
        const size = (h: Slide, k = 0) => {
          const p = h.phone ?? { w: 150, x: 0.5, top: 0.2, bottom: 0.7 };
          const ra = h.ratio ?? 2;
          const want = Math.max((p.w / 100) * (W / ra), W / ra);
          return { p, ra, hh0: Math.min(want, (H - tes[k] - bt) / (p.bottom - p.top)) };
        };
        // cada slide: produto no tamanho definido, centralizado entre o fim do texto e os botões (com o espaço de
        // segurança de 30 px de cada lado); onde a foto não chega ao topo/pé do banner, ela esfuma para a cor `fill`
        const next = shots.map((h, k) => {
          if (!h) return { height: 0, width: 0, top: 0, left: 0, fadeTop: false, fadeBot: false, te: 0 };
          const { p, ra, hh0 } = size(h, k);
          const te = tes[k];
          const yc = te + (H - te - bt) / 2;
          const hh = hh0;
          const top = yc - ((p.top + p.bottom) / 2) * hh;
          const ww = hh * ra;
          return { height: Math.round(hh), width: Math.round(ww), top: Math.round(top), left: Math.round(Math.min(0, Math.max(W - ww, W / 2 - p.x * ww))), fadeTop: top > 0.5, fadeBot: top + hh < H - 0.5, te: Math.round(te) };
        });
        setPh((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
      } else setPh(null);
      // --tx = onde o texto termina à direita (px da borda esquerda): só as letras e os botões, não a largura da coluna
      const box = sec.querySelector("[data-hero-text]");
      // --tw = largura da linha mais larga do título: a frase abaixo dele não passa dessa largura (computador)
      const h1 = box?.querySelector("h1");
      if (h1) {
        const range = document.createRange();
        range.selectNodeContents(h1);
        let w = 0;
        for (const q of range.getClientRects()) w = Math.max(w, q.width);
        if (w) sec.style.setProperty("--tw", `${Math.ceil(w)}px`);
      }
      if (box) {
        let right = 0;
        const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          range.selectNodeContents(n);
          for (const q of range.getClientRects()) if (q.width) right = Math.max(right, q.right);
        }
        box.querySelectorAll("a, span[aria-disabled]").forEach((e) => { const q = e.getBoundingClientRect(); if (q.width) right = Math.max(right, q.right); });
        if (right) sec.style.setProperty("--tx", `${Math.round(right - r.left)}px`);
      }
    };
    measure();
    // o texto muda de altura quando a fonte carrega ou quebra linha: observa ele também
    const ro = new ResizeObserver(measure);
    ro.observe(sec);
    const txt = sec.querySelector("[data-hero-text]");
    if (txt) ro.observe(txt);
    const late = setTimeout(measure, 800); // depois da animação de entrada do texto
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      clearTimeout(late);
    };
  }, [i]);
  // celular/tablet: lê a foto de CADA slide (do jeito que está na tela) atrás do texto e atrás dos botões e guarda o
  // tom de cada ponta; ao trocar de slide o texto já entra na cor certa. Refaz quando as posições mudam (ph).
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    let live = true;
    const run = () => {
      if (!live) return;
      if (window.innerWidth >= 1024) return setTones([]);
      const r = sec.getBoundingClientRect();
      const t = sec.querySelector("[data-hero-text]")?.getBoundingClientRect();
      const b = sec.querySelector("[data-hero-btns]")?.getBoundingClientRect();
      if (!t) return;
      const hs = [...sec.querySelectorAll<HTMLElement>("[data-hero-measure] > div")].map((e) => e.getBoundingClientRect().height);
      const k = 0.25;
      const res = slides.map((cur, n) => {
        if (!cur.img || !cur.frame) return { top: false, bot: false };
        const media = sec.children[n]?.querySelector<HTMLImageElement | HTMLVideoElement>("div.lg\\:hidden > img, div.lg\\:hidden > video");
        if (!media) return null;
        let pic: HTMLImageElement = media as HTMLImageElement;
        if (media instanceof HTMLVideoElement) {
          pic = new Image();
          pic.src = media.poster || cur.imgSm || cur.img;
        }
        if (!pic.naturalWidth) {
          pic.addEventListener("load", run, { once: true });
          return null;
        }
        const c = document.createElement("canvas");
        c.width = Math.ceil(r.width * k);
        c.height = Math.ceil(r.height * k);
        const g = c.getContext("2d", { willReadFrequently: true });
        if (!g) return null;
        g.fillStyle = cur.phone?.fill ?? "#eef4fd";
        g.fillRect(0, 0, c.width, c.height);
        const m = media.getBoundingClientRect();
        try {
          g.drawImage(pic, (m.left - r.left) * k, (m.top - r.top) * k, m.width * k, m.height * k);
        } catch {
          return null;
        }
        const lum = (q: DOMRect) => {
          const x = Math.max(0, Math.round((q.left - r.left) * k)), y = Math.max(0, Math.round((q.top - r.top) * k));
          const w = Math.max(1, Math.min(c.width - x, Math.round(q.width * k))), h = Math.max(1, Math.min(c.height - y, Math.round(q.height * k)));
          const d = g.getImageData(x, y, w, h).data;
          // escuro = média abaixo de 150 (o azul-marinho perde contraste) ou 30% ou mais da área bem escura
          let sum = 0, darkPx = 0;
          for (let j = 0; j < d.length; j += 4) {
            const v = 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2];
            sum += v;
            if (v < 100) darkPx++;
          }
          const px = d.length / 4;
          const isDark = sum / px < 150 || darkPx / px >= 0.3;
          // contraste mínimo de 4,5:1 (WCAG): pontos da foto em que a cor do texto (branco ou azul-marinho) não se lê
          let weak = 0;
          for (let j = 0; j < d.length; j += 4) {
            const v = 0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2];
            if (isDark ? v > 118 : v < 132) weak++;
          }
          return { dark: isDark, weak: weak / px > 0.03 };
        };
        const tq = new DOMRect(t.left, t.top, t.width, hs[n] ?? t.height);
        const bq = b && b.height ? new DOMRect(b.left, b.top, b.width, r.bottom - b.top) : undefined;
        const top = lum(tq);
        // com o véu, o fundo do texto passa a ser a cor do topo do banner (fill): o texto segue o tom dela
        const f = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(cur.phone?.fill ?? "#eef4fd");
        const fillDark = !!f && 0.2126 * parseInt(f[1], 16) + 0.7152 * parseInt(f[2], 16) + 0.0722 * parseInt(f[3], 16) < 150;
        return { top: top.weak ? fillDark : top.dark, bot: !!bq && lum(bq).dark, veil: top.weak };
      });
      setTones((old) => {
        const next = res.map((v, n) => v ?? old[n] ?? { top: false, bot: false });
        return JSON.stringify(next) === JSON.stringify(old) ? old : next;
      });
    };
    const id = setTimeout(run, 0);
    return () => {
      live = false;
      clearTimeout(id);
    };
  }, [ph, slides]);
  const photo = !!(s.img && s.frame); // banner com foto de ambiente (produto já na foto)

  return (
    // banner + faixa ocupam a tela abaixo do cabeçalho (56): a faixa fica no rodapé da tela
    // ultrawide (ex.: 2560×1080): a foto cobre a largura e fica mais alta que a tela; o banner sobe até 38% da largura (no
    // máximo a tela inteira) para os produtos altos (Neo Media) não encostarem no topo e no pé. A faixa vem logo abaixo.
    <div className={`flex min-h-[600px] flex-col ${strip?.length ? "lg:h-[max(calc(100svh-56px),calc(min(100svh-56px,38vw)+var(--strip,85px)))]" : "lg:h-[calc(100svh-56px)]"}`}>
      <section
        ref={secRef}
        onFocus={() => setHold(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHold(false)}
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          const t0 = touch.current;
          touch.current = null;
          if (!t0 || n < 2) return;
          const dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return; // só arraste lateral
          setHint(false);
          go(i + (dx < 0 ? 1 : -1));
        }}
        onClick={(e) => { if (s.video && !(e.target as HTMLElement).closest("a, button")) setTap((x) => x + 1); }} aria-roledescription={n > 1 ? T("carrossel") : undefined} aria-label={label} className={`relative min-h-0 flex-1 overflow-hidden bg-v-sky ${(art && !photo) || s.film ? "" : "max-lg:aspect-[4/5] max-lg:min-h-[500px] max-lg:max-h-[max(500px,calc(100svh-56px-260px))] sm:max-lg:max-h-[calc(100svh-56px-140px)] sm:max-lg:min-h-[min(600px,62vw)]"} lg:[container-type:size]`}>
        {slides.map((h, k) => (
          <div key={h.title} data-hero-slide={k} aria-hidden={k !== i} style={h.scene && { background: h.scene.bg }} className={`absolute inset-0 overflow-hidden ${fade ? "transition-opacity duration-700" : ""} ${k === i && (placed || !h.img) ? "opacity-100" : "opacity-0"}`}>
            {h.img && h.frame ? (
              <>
                {/* celular e tablet: a foto ocupa o banner inteiro, texto em cima e botões embaixo, sobre a foto */}
                {/* a foto fica apoiada no pé do banner, na escala de `phone.w`% da largura; acima dela, a cor do topo da foto */}
                <div className="absolute inset-0 [container-type:size] lg:hidden" style={{ background: h.phone?.fillBot ? `linear-gradient(180deg, ${h.phone.fill} 50%, ${h.phone.fillBot} 50%)` : h.phone?.fill ?? "#eef4fd" }}>
                  {h.video ? (
                    <BannerVideo h={h} active={k === i} tap={tap} onEnd={() => setEnded(true)} onPause={(p) => { setPaused(p); if (!p) setEnded(false); }} poster={h.imgSm ?? h.img} className="absolute max-w-none object-cover" style={ph?.[k]?.height ? phonePlaced(ph[k]) : phoneStyle(h)} />
                  ) : (
                    <img
                      alt=""
                      src={h.imgSm ?? h.img}
                      loading={k === 0 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : "auto"}
                      className="absolute max-w-none"
                      style={ph?.[k]?.height ? phonePlaced(ph[k]) : phoneStyle(h)}
                    />
                  )}
                  {/* tela baixa ou "tamanho de exibição" maior: a foto sobe e fica atrás do texto; um véu na cor do topo mantém a leitura */}
                  {!!ph?.[k]?.te && tones[k]?.veil && <div aria-hidden className="absolute inset-x-0 top-0 opacity-80" style={{ height: ph[k].te + 48, background: `linear-gradient(180deg, ${h.phone?.fill ?? "#eef4fd"} 72%, transparent)` }} />}
                  {h.screen && h.ads && <div className="absolute" style={{ ...noMask(ph?.[k]?.height ? phonePlaced(ph[k]) : phoneStyle(h)), ...adMask(h) }}><HeroAds quad={h.screen} ads={h.ads} /></div>}
                  {h.map && (
                    <div className="absolute" style={{ ...noMask(ph?.[k]?.height ? phonePlaced(ph[k]) : phoneStyle(h)), left: 0, right: 0, width: "auto" }}>
                      <WorldLinks className="absolute left-1/2 top-[53%] w-[min(94%,680px)] -translate-x-1/2 -translate-y-1/2" />
                    </div>
                  )}
                  {photoArt && k === 0 && <div className="absolute" style={{ ...noMask(ph?.[k]?.height ? phonePlaced(ph[k]) : phoneStyle(h)), left: "clamp(16px,3vw,40px)", right: "clamp(16px,3vw,40px)", width: "auto" }}>{photoArt.mobile}</div>}
                </div>
                {/* o bloco-base da foto (fração `frame` da largura) ocupa a coluna de 1440; as sobras aparecem em telas mais largas */}
                {h.video ? (
                  <BannerVideo desk h={h} active={k === i} tap={tap} onEnd={() => setEnded(true)} onPause={(p) => { setPaused(p); if (!p) setEnded(false); }} poster={h.img} className="absolute left-1/2 top-1/2 hidden max-w-none -translate-x-1/2 -translate-y-1/2 lg:block" style={{ ...deskStyle(h), aspectRatio: `${h.ratio ?? 2}` }} />
                ) : (
                  <img
                    alt=""
                    src={h.img}
                    loading={k === 0 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : "auto"}
                    className="absolute left-1/2 top-1/2 hidden h-auto max-w-none -translate-x-1/2 -translate-y-1/2 lg:block"
                    style={deskStyle(h)}
                  />
                )}
                {h.map && <WorldLinks className="absolute hidden -translate-y-1/2 lg:block" style={{ top: "41%", right: `calc((100cqw - ${COL}) / 2 + ${PAD})`, width: `min(calc(${COL} * 0.6), 148cqh)` }} />}
                {h.screen && h.ads && (
                  <div className="absolute left-1/2 top-1/2 hidden max-w-none -translate-x-1/2 -translate-y-1/2 lg:block" style={{ ...deskStyle(h), height: "auto", aspectRatio: `${h.ratio ?? 2}`, ...adMask(h) }}>
                    <HeroAds quad={h.screen} ads={h.ads} />
                  </div>
                )}
              </>
            ) : (
              <>
                <Slot src={h.img} label={T("Foto de ambiente do banner")} className="size-full" />
                {/* filme de produto: fundo de água que segue o mouse, o mesmo da seção 3D das linhas */}
                {h.film && k === i && <div className="absolute inset-0 bg-[#e5ecf0]"><div className={`absolute inset-0 transition-opacity duration-700 ${landed ? "opacity-100" : "opacity-0"}`}><WaterBg /></div></div>}
              </>
            )}
          </div>
        ))}
        {/* celular/tablet: cópias invisíveis do texto de cada slide, só para medir a altura (banner com a mesma altura em todos) */}
        <div aria-hidden data-hero-measure className="pointer-events-none invisible absolute inset-x-0 top-0 mx-auto max-w-[1440px] lg:hidden">
          {slides.map((h) => (
            <div key={h.title} className="absolute inset-x-[clamp(16px,3vw,40px)] mx-auto max-w-[600px] text-center">
              <div><span className="inline-block font-heavy text-[clamp(15px,1.3vw,20px)] leading-[1.3] after:mt-[8px] after:block after:h-[4px] after:w-[48px]">{h.eyebrow}</span></div>
              <div className="mt-[16px] font-heavy text-[clamp(34px,3.8vw,60px)] max-lg:text-[clamp(27.2px,3.04vw,48px)] leading-[1.06] tracking-[-0.03em]">{h.title}</div>
              <div className="mx-auto mt-[16px] max-w-[600px] font-mid text-[clamp(15px,1.2vw,19px)] leading-[1.45]">{h.text}</div>
              {h.offer && <div className="mt-[16px] h-[58px] sm:mt-[20px] sm:h-[78px]" />}
            </div>
          ))}
        </div>
        {/* mesma coluna e margem de segurança do cabeçalho: 1440 no máximo, 16–40 de respiro */}
        <div data-hero-pad={photo ? "" : undefined} className={`relative mx-auto grid h-full w-full max-w-[1440px] items-center gap-[24px] px-[clamp(16px,3vw,40px)] py-[40px] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] ${photo ? "max-lg:content-start max-lg:pt-[28px]" : ""}`}>
          <div className={photo ? `${s.scene ? "relative" : "hero-lift"} ${dark.top ? "hero-lift-dark" : ""} ${s.light ? "hero-lift-dark-lg" : ""} lg:justify-self-start` : s.film ? "relative z-[1]" : ""}>
          <div key={i} data-hero-text className={`t-fade mx-auto max-w-[600px] text-center lg:mx-0 lg:max-w-[min(600px,var(--tmax,600px))] lg:text-left ${s.map ? "lg:mb-[18cqh]" : ""}`} style={textMax(s) ? ({ "--tmax": textMax(s) } as React.CSSProperties) : undefined}>
            <p className={`inline-block font-heavy text-[clamp(15px,1.3vw,20px)] leading-[1.3] text-v-ink ${photo && dark.top ? "max-lg:text-white" : ""} ${photo && s.light ? "lg:text-white" : ""} after:mt-[8px] after:block after:h-[4px] after:w-[48px] after:mx-auto after:rounded-full after:bg-azul lg:after:mx-0`}>{s.eyebrow}</p>
            <h1 className={`mt-[16px] font-heavy text-[clamp(34px,3.8vw,60px)] max-lg:text-[clamp(27.2px,3.04vw,48px)] leading-[1.06] tracking-[-0.03em] text-v-ink ${photo && dark.top ? "max-lg:text-white" : ""} ${photo && s.light ? "lg:text-white" : ""}`}>{s.title}</h1>
            <p className={`mx-auto mt-[16px] max-w-[600px] lg:mx-0 lg:max-w-[var(--tw,600px)] font-mid text-[clamp(15px,1.2vw,19px)] leading-[1.45] text-v-ink ${photo && dark.top ? "max-lg:text-white" : ""} ${photo && s.light ? "lg:text-white" : ""}`}>{s.text}</p>
            {s.offer && (
              <dl className="mt-[16px] grid grid-cols-[repeat(auto-fit,minmax(calc(125px*var(--ts)),1fr))] gap-[8px] sm:mt-[20px] sm:inline-flex sm:flex-wrap sm:gap-[12px]">
                {s.offer.map((o) => (
                  // ofertas lado a lado, todas no mesmo cartão branco (destaque em azul parecia botão)
                  <div key={o.label} className="rounded-[12px] border border-v-line bg-white px-[10px] py-[8px] text-left sm:px-[18px] sm:py-[12px]">
                    <dt className="text-[12px] text-v-muted sm:text-[13px]">{o.label}</dt>
                    <dd className={`whitespace-nowrap font-heavy text-[18px] max-[400px]:text-[17px] max-[370px]:text-[16px] leading-[24px] text-v-ink sm:text-[22px] sm:leading-[28px]`}>{o.value}{o.note && <span className={`block text-[12px] font-normal leading-[16px] sm:ml-[6px] sm:inline sm:text-[13px] text-v-muted`}>{o.note}</span>}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className={`mt-[28px] btn-row flex flex-wrap justify-center gap-[14px] lg:justify-start ${photo ? "max-lg:hidden" : ""}`}>
              <A href={s.primary.href} className="press flex items-center gap-[10px] whitespace-nowrap rounded-[10px] bg-azul px-[22px] py-[13px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover">
                {s.primary.label}
                <Icon name="arrow" size={18} stroke={2} />
              </A>
              <A href={s.secondary.href} className="press whitespace-nowrap rounded-[10px] border border-v-ink/80 bg-white/85 px-[22px] py-[12px] font-heavy text-[15px] text-v-ink transition-colors hover:bg-white">{s.secondary.label}</A>
            </div>
          </div>
          </div>
          <div className={`relative ${photo ? `-mx-[clamp(16px,3vw,40px)] h-[min(90vw,560px)] max-lg:hidden ${photoArt ? "lg:h-[min(86%,640px)]" : "lg:h-[min(78%,560px)]"}` : s.film ? "max-lg:-mx-[clamp(16px,3vw,40px)] h-[min(78vw,560px)] lg:h-[min(78%,560px)]" : art ? "h-[min(84vw,520px)] lg:h-[min(86%,620px)]" : "h-[clamp(260px,32vw,520px)] lg:h-[min(78%,560px)]"}`}>
            {photoArt && i === 0 && <div className="absolute inset-y-0 -left-[24px] right-[clamp(16px,3vw,40px)] hidden lg:block">{photoArt.desk}</div>}
            {art ? <div className="absolute inset-0">{art}</div> : slides.map((h, k) =>
              h.img && h.frame ? (
                <img
                  key={h.title}
                  alt={k === i ? h.title : ""}
                  aria-hidden={k !== i}
                  src={h.imgSm ?? h.img}
                  style={{ objectPosition: h.focus ?? "50% 50%" }}
                  className={`absolute inset-0 size-full object-cover transition-opacity duration-500 lg:hidden ${k === i ? "opacity-100" : "opacity-0"}`}
                />
              ) : h.film ? (
                <div key={h.title} className={`absolute inset-0 transition-opacity duration-500 ${k === i ? "opacity-100" : "opacity-0"}`}><ProductFilm {...h.film} onLand={() => setLanded(true)} alt={k === i ? h.title : ""} /></div>
              ) : h.product ? (
                <img
                  key={h.title}
                  alt={k === i ? h.title : ""}
                  aria-hidden={k !== i}
                  src={h.product}
                  className={`absolute inset-0 size-full object-contain object-bottom transition-opacity duration-500 ${k === i ? "opacity-100 delay-200" : "opacity-0"}`}
                />
              ) : null,
            )}
          </div>
        </div>

        {/* celular e tablet, banner com foto: botões no pé do banner, sobre a foto */}
        {photo && (
          <div key={`b${i}`} data-hero-btns className="t-fade absolute inset-x-0 bottom-[56px] mx-auto flex max-w-[560px] flex-wrap gap-[12px] px-[16px] lg:hidden">
            <A href={s.primary.href} className={`press flex flex-1 items-center justify-center gap-[10px] ${s.primary.label.length > 24 ? "basis-full text-center max-[335px]:tracking-[-0.035em] max-[335px]:!gap-[6px] max-[335px]:!px-[8px]" : "whitespace-nowrap"} rounded-[10px] bg-azul px-[16px] py-[13px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover`}>
              {s.primary.label}
              <Icon name="arrow" size={18} stroke={2} />
            </A>
            <A href={s.secondary.href} className="press flex flex-1 items-center justify-center whitespace-nowrap rounded-[10px] border border-v-ink/80 bg-white/85 px-[16px] py-[12px] font-heavy text-[15px] text-v-ink transition-colors hover:bg-white">{s.secondary.label}</A>
          </div>
        )}

        {n > 1 && hint && (
          <span aria-hidden className="hero-swipe pointer-events-none absolute right-[12px] top-1/2 grid size-[44px] -translate-y-1/2 place-items-center rounded-full bg-white/90 text-v-ink shadow-[0_4px_16px_rgba(11,29,74,.2)] lg:hidden">
            <Icon name="right" size={22} />
          </span>
        )}
        {n > 1 && (
          <>
            {/* setas nas laterais só quando cabem fora da coluna do conteúdo (tela ≥ 1600); abaixo disso, junto das bolinhas */}
            <button type="button" aria-label={T("Anterior")} onClick={() => go(i - 1)} style={{ left: "max(12px, calc((100vw - 1440px) / 2 - 64px))" }} className="absolute top-1/2 hidden -translate-y-1/2 min-[1600px]:grid">
              <span className="grid size-[44px] place-items-center rounded-full bg-white text-v-ink shadow-[0_4px_16px_rgba(11,29,74,.15)] hover:bg-v-sky"><Icon name="left" size={20} /></span>
            </button>
            <button type="button" aria-label={T("Próximo")} onClick={() => go(i + 1)} style={{ right: "max(12px, calc((100vw - 1440px) / 2 - 64px))" }} className="absolute top-1/2 hidden -translate-y-1/2 min-[1600px]:grid">
              <span className="grid size-[44px] place-items-center rounded-full bg-white text-v-ink shadow-[0_4px_16px_rgba(11,29,74,.15)] hover:bg-v-sky"><Icon name="right" size={20} /></span>
            </button>
            <div className="absolute inset-x-0 bottom-[14px] flex items-center justify-center gap-[14px]">
              <button type="button" aria-label={T("Anterior")} onClick={() => go(i - 1)} className="hidden size-[32px] place-items-center rounded-full bg-white text-v-ink shadow-[0_2px_8px_rgba(11,29,74,.15)] hover:bg-v-sky md:grid min-[1600px]:hidden">
                <Icon name="left" size={16} />
              </button>
              <div role="tablist" aria-label={T("Slides")} className="flex">
                {/* área de toque de 20×24 (os pontos continuam com 10 px e o mesmo espaçamento) */}
                {slides.map((h, k) => (
                  <button key={h.title} type="button" role="tab" aria-selected={k === i} aria-label={h.title} onClick={() => go(k)} className="-my-[7px] grid h-[24px] w-[20px] place-items-center rounded-full">
                    <span aria-hidden className={`size-[10px] rounded-full transition-colors ${k === i ? (photo && dark.bot ? "bg-azul max-lg:bg-white" : "bg-azul") : photo && dark.bot ? "bg-v-ink/20 max-lg:bg-white/40" : "bg-v-ink/20"}`} />
                  </button>
                ))}
              </div>
              <button type="button" aria-label={T("Próximo")} onClick={() => go(i + 1)} className="hidden size-[32px] place-items-center rounded-full bg-white text-v-ink shadow-[0_2px_8px_rgba(11,29,74,.15)] hover:bg-v-sky md:grid min-[1600px]:hidden">
                <Icon name="right" size={16} />
              </button>
            </div>
          </>
        )}
      </section>

      {strip && (
        <section aria-label={T("Destaques")} className="grid shrink-0 border-b border-v-line bg-[linear-gradient(180deg,#f6f9fe_0%,#ffffff_100%)]">
          {/* slide com faixa própria: as faixas ficam sobrepostas (altura da maior), para a página não pular na troca */}
          {strips.map((strip, q) => (
          <ul key={q} aria-hidden={q !== stripAt} className={`[grid-area:1/1] w-full content-center transition-opacity duration-500 ${q === stripAt ? "" : "invisible opacity-0"} mx-auto grid max-w-[1440px] gap-x-[16px] gap-y-[16px] sm:grid-cols-2 lg:gap-x-0 px-[clamp(16px,3vw,40px)] py-[22px] sm:gap-y-[16px] ${strip.length > 5 ? "lg:grid-cols-[repeat(6,auto)]" : strip.length > 4 ? "sm:max-lg:[&>li:last-child]:col-span-2 lg:grid-cols-[repeat(5,auto)]" : "lg:grid-cols-[repeat(4,auto)]"} lg:divide-x lg:divide-v-line`}>
            {strip.map((h) => (
              <li key={h.title} className="flex items-center gap-[14px] text-left sm:gap-[12px] lg:justify-center lg:px-[12px] lg:first:pl-0 lg:last:pr-0">
                <span className="text-azul"><Icon name={h.icon} size={strip.length > 4 ? 30 : 32} stroke={1.3} /></span>
                <span>
                  <span className="block font-heavy text-[clamp(14px,1.15vw,17px)] leading-[1.3] text-v-ink">{h.title}</span>
                  {h.text && <span className="block text-[14px] leading-[19px] text-v-text sm:text-[13px] sm:leading-[18px]">{h.text}</span>}
                </span>
              </li>
            ))}
          </ul>
          ))}
        </section>
      )}
    </div>
  );
}

/** Recorte do que fica na frente da tela na foto (ex.: a cabeça de quem está ao lado), no tamanho da foto. */
function adMask(h: Slide): React.CSSProperties {
  if (!h.screenMask) return {};
  const m = `url(${h.screenMask})`;
  return { maskImage: m, WebkitMaskImage: m, maskSize: "100% 100%", WebkitMaskSize: "100% 100%", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat" };
}

/** Anúncios trocando na tela de um produto dentro da foto do banner (Neo Media): mesma projeção do bloco de cenas. */
function HeroAds({ quad, ads }: { quad: NonNullable<Slide["screen"]>; ads: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (ads.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => k + 1), 3500);
    return () => clearInterval(t);
  }, [ads.length]);
  return <ScreenSlides srcs={ads} quad={quad} index={i} />;
}
