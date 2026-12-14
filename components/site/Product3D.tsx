"use client";

import { useEffect, useRef, useState } from "react";
import type { Model3D } from "@/lib/models3d";
import { useT } from "@/components/v2/LangProvider";

// Produto em 3D no lugar do recorte (home: banner, WaaS, cartões das linhas, Acquafy Media).
// O 3D roda em public/demo/viewer.js: um WebGL só para a página toda, desenhando cada produto no seu canvas.
// Enquanto o modelo carrega (ou sem WebGL), aparece o recorte de sempre.

type Spec = { url: string; screen?: string | null; label?: string | null; co2?: boolean };
type Handle = { setActive: (on: boolean) => void; remove: () => void; set: (o: Spec) => Promise<void>; setColour: (c: string | null) => void; zoomBy: (f: number) => void; zoomReset: () => void; zoomLevel: () => number };
type Viewer = {
  add: (
    c: HTMLCanvasElement,
    o: { url: string; screen?: string | null; label?: string | null; colour?: string | null; drag?: boolean; az?: number; el?: number; fill?: number; fit?: "box" | "height"; align?: "center" | "bottom"; active?: boolean; zoom?: boolean; onReady?: () => void; onError?: () => void },
  ) => Handle;
  preload: (urls: string[], screens?: (string | null | undefined)[]) => void;
} | null;
declare global {
  interface Window {
    AcquafyViewer?: Viewer;
  }
}

let loading: Promise<Viewer> | null = null;
function viewer(): Promise<Viewer> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.AcquafyViewer !== undefined) return Promise.resolve(window.AcquafyViewer);
  loading ??= new Promise((done) => {
    addEventListener("acquafy-viewer-ready", () => done(window.AcquafyViewer ?? null), { once: true });
    const s = document.createElement("script");
    s.type = "module";
    s.src = "/demo/viewer.js";
    s.onerror = () => done(null);
    document.body.appendChild(s);
  });
  return loading;
}

/** Baixa e prepara os modelos 3D (e as telas) antes de aparecerem, para a troca de produto ser imediata. */
export function preload3D(models: Model3D[]) {
  viewer().then((v) => v?.preload(models.map((m) => m.url), models.map((m) => m.screen)));
}

export default function Product3D({
  model,
  fallback,
  alt,
  className = "",
  imgClassName = "object-contain",
  align = "center",
  fill,
  fit,
  active = true,
  label,
  drag = false,
  swap = false,
  colour,
  externalZoom = false,
  zoomable = true,
  co2,
}: {
  model: Model3D;
  /** garrafa de CO2 do 3D: false esconde (versão sem gás), true mostra; sem a opção, como o GLB vem. */
  co2?: boolean;
  fallback: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  align?: "center" | "bottom";
  fill?: number;
  /** "height": todos os produtos com a mesma altura na tela (não o mesmo quadro). */
  fit?: "box" | "height";
  active?: boolean;
  /** nome na bandeja (ex.: "ULTRA SPARK"); sem ele fica o rótulo que veio no arquivo 3D */
  label?: string;
  /** girar o produto arrastando (mouse ou dedo) */
  drag?: boolean;
  /** troca de produto no mesmo quadro (o atual fica até o novo estar pronto) e sem a foto enquanto carrega */
  swap?: boolean;
  /** cor do corpo (hex), para os modelos que trocam de cor */
  colour?: string | null;
  /** botões de zoom fora do quadro: este quadro passa a obedecer aos eventos "acq-zoom" (in | out | reset) e avisa "acq-zoom-state" */
  externalZoom?: boolean;
  /** false: sem zoom (sem botões e sem Ctrl + roda / pinça / duplo clique) — ex.: quadro das especificações */
  zoomable?: boolean;
}) {
  const T = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<Handle | null>(null);
  const failed0 = useRef(false);
  const [ready, setReady] = useState(false);
  // carregando: ao entrar na página (modelo ainda baixando) e a cada troca de produto; o anel só aparece se demorar mais de 150 ms
  const [pending, setPending] = useState(0);
  const [showSpin, setShowSpin] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const zoom = (f: number) => {
    handle.current?.zoomBy(f);
    setZoomed((handle.current?.zoomLevel() ?? 1) > 1.001);
  };
  // botões de zoom em outro lugar da página (ex.: embaixo do seletor de modelos): este quadro obedece aos eventos e avisa o nível
  useEffect(() => {
    if (!externalZoom) return;
    const tell = () => window.dispatchEvent(new CustomEvent("acq-zoom-state", { detail: { zoomed: (handle.current?.zoomLevel() ?? 1) > 1.001 } }));
    const on = (e: Event) => {
      const a = (e as CustomEvent).detail as string;
      if (a === "in") handle.current?.zoomBy(1.35);
      else if (a === "out") handle.current?.zoomBy(1 / 1.35);
      else if (a === "reset") handle.current?.zoomReset();
      tell();
    };
    window.addEventListener("acq-zoom", on);
    return () => window.removeEventListener("acq-zoom", on);
  }, [externalZoom]);
  const busy = swap && (!ready || pending > 0) && !failed0.current;

  const spec = useRef<Spec>({ url: model.url, screen: model.screen, label, co2 });
  spec.current = { url: model.url, screen: model.screen, label, co2 };
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    viewer().then((v) => {
      if (!alive || !canvas.current) return;
      if (!v) return (failed0.current = true), setFailed(true);
      handle.current = v.add(canvas.current, { ...spec.current, colour, drag, align, fill, fit, active, zoom: zoomable, onReady: () => alive && setReady(true), onError: () => alive && ((failed0.current = true), setFailed(true)) });
    });
    return () => {
      alive = false;
      handle.current?.remove();
      handle.current = null;
    };
    // com "swap" o quadro fica montado e só troca o produto (efeito de baixo); sem ele, refaz ao mudar o modelo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, swap ? [] : [model.url, model.screen]);

  useEffect(() => {
    if (!swap || !handle.current) return;
    setPending((n) => n + 1);
    handle.current.set(spec.current).finally(() => setPending((n) => n - 1));
  }, [swap, model.url, model.screen, label, co2]);

  useEffect(() => {
    if (!busy) return setShowSpin(false);
    const t = setTimeout(() => setShowSpin(true), 150);
    return () => clearTimeout(t);
  }, [busy]);

  useEffect(() => handle.current?.setActive(active), [active]);
  useEffect(() => handle.current?.setColour(colour ?? null), [colour]);

  return (
    <div className={`relative ${className}`}>
      {(!swap || failed) && (
        <img alt={ready ? "" : alt} aria-hidden={ready} src={fallback} loading="lazy" className={`absolute inset-0 size-full transition-opacity duration-500 ${imgClassName} ${ready ? "opacity-0" : "opacity-100"}`} />
      )}
      {swap && (
        <div role="status" aria-live="polite" className={`pointer-events-none absolute inset-0 z-10 grid place-items-center transition-opacity duration-300 ${showSpin ? "opacity-100" : "opacity-0"}`}>
          <span className="sr-only">{T("Carregando o produto em 3D")}</span>
          <span aria-hidden="true" className="size-[46px] rounded-full border-[3px] border-v-ink/15 border-t-v-ink motion-safe:animate-spin motion-reduce:animate-pulse" />
        </div>
      )}
      {drag && ready && !externalZoom && zoomable && (
        <div className="absolute bottom-[10px] right-[10px] z-10 flex flex-col items-center gap-[6px]" role="group" aria-label={T("Zoom do produto")}>
          <button type="button" onClick={() => zoom(1.35)} aria-label={T("Aproximar")} title={T("Aproximar (Ctrl + roda do mouse, ou pinça)")} className="grid size-[40px] place-items-center rounded-full border border-black/10 bg-white/90 text-[22px] leading-none text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.14)] backdrop-blur transition-colors hover:bg-white">+</button>
          <button type="button" onClick={() => zoom(1 / 1.35)} aria-label={T("Afastar")} title={T("Afastar")} className="grid size-[40px] place-items-center rounded-full border border-black/10 bg-white/90 text-[22px] leading-none text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.14)] backdrop-blur transition-colors hover:bg-white">−</button>
          {zoomed && (
            <button type="button" onClick={() => { handle.current?.zoomReset(); setZoomed(false); }} aria-label={T("Voltar ao tamanho original")} title={T("Voltar ao tamanho original (duplo clique)")} className="grid h-[28px] place-items-center rounded-full border border-black/10 bg-white/90 px-[10px] text-[12px] text-v-ink shadow-[0_1px_4px_rgba(11,29,74,.14)] backdrop-blur hover:bg-white">1×</button>
          )}
        </div>
      )}
      <canvas ref={canvas} role="img" aria-label={alt} aria-hidden={!ready} className={`absolute inset-0 size-full transition-opacity ${swap ? "duration-200" : "duration-500"} ${ready ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
