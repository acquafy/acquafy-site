"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATS as CATS_PT, POINTS as POINTS_PT, catOf as catOfPt, type CatId, type Point } from "@/lib/network";
import Icon from "./Icon";
import { useT } from "./LangProvider";

// Mapa da Acquafy Global Network (Tela 11). Mapa de verdade (países, divisas, cidades e nomes em português),
// locais como círculos na cor do tipo com o ícone do tipo, filtros, busca por cidade/país e zoom pela roda.
// Base provisória: MapLibre GL + OpenFreeMap (aberto, sem chave). Na integração final passa para o Google Maps
// JavaScript API (como na Tesla) e os pontos para a fonte oficial da rede; a interface continua a mesma.

export const LIB = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl";
export const STYLE = "https://tiles.openfreemap.org/styles/positron";
const NEAR = 3; // a partir deste zoom os locais mostram o ícone; antes (mapa mostrando muita coisa), só o ponto

/* eslint-disable @typescript-eslint/no-explicit-any */
let loading: Promise<any> | null = null;
export function loadLib(): Promise<any> {
  const w = window as any;
  if (w.maplibregl) return Promise.resolve(w.maplibregl);
  loading ??= new Promise((ok, fail) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${LIB}.css`;
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = `${LIB}.js`;
    js.async = true;
    js.onload = () => ok(w.maplibregl);
    js.onerror = () => { loading = null; fail(new Error("mapa")); };
    document.head.appendChild(js);
  });
  return loading;
}

// início: o mundo na largura do mapa, centrado na faixa onde está a rede (América do Norte, Europa, Ásia)
const HOME: [number, number] = [12, 28];
const homeZoom = (w: number) => Math.max(0.6, Math.log2(w / 512) + 0.05);
// O mapa aberto traz os nomes em português de Portugal; estes são trocados pela forma usada no Brasil.
const PT_BR: Record<string, string> = {
  "Gronelândia": "Groenlândia", "Irão": "Irã", "Teerão": "Teerã", "Quénia": "Quênia", "Seri-Lanca": "Sri Lanka",
  "Polónia": "Polônia", "Eslovénia": "Eslovênia", "Arménia": "Armênia", "Macedónia do Norte": "Macedônia do Norte",
  "Mónaco": "Mônaco", "Letónia": "Letônia", "Estónia": "Estônia", "Roménia": "Romênia", "Chéquia": "Tchéquia",
  "Turquemenistão": "Turcomenistão", "Usbequistão": "Uzbequistão", "Barém": "Bahrein", "Koweit": "Kuwait",
  "Iémen": "Iêmen", "Vietname": "Vietnã", "Benim": "Benin", "Zimbabué": "Zimbábue", "Malawi": "Malaui",
  "Burquina Faso": "Burkina Faso", "Maurícia": "Maurício", "Seicheles": "Seychelles", "Moscovo": "Moscou",
  "Nova Iorque": "Nova York", "Bombaim": "Mumbai", "Taipé": "Taipei", "Antárctida": "Antártida",
  "Oceano Árctico": "Oceano Ártico", "Oceano Antárctico": "Oceano Antártico", "Árctico": "Ártico",
  "Ilhas Faroé": "Ilhas Faroe", "Ceilão": "Sri Lanka", 
};
const NAME = ["coalesce", ["get", "name:pt"], ["get", "name:latin"], ["get", "name"]];
export const LABEL = ["match", ["get", "name:pt"], ...Object.entries(PT_BR).flat(), NAME];

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const bounds = (ps: Point[]) => {
  const lng = ps.map((p) => p.lng), lat = ps.map((p) => p.lat);
  return [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]];
};

export default function NetworkMap({ footer, actions }: { footer?: ReactNode; actions?: ReactNode }) {
  const T = useT();
  const CATS = T(CATS_PT);
  // só os textos visíveis (o campo `cat` é identificador e não pode ser traduzido)
  const POINTS = useMemo(() => POINTS_PT.map((p) => ({ ...p, name: T(p.name), city: T(p.city), country: T(p.country) })), [T]);
  const catOf = (c: Point["cat"]) => T(catOfPt(c));
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0); // redesenha os locais quando o mapa se move
  const [zoom, setZoom] = useState(1);
  const [on, setOn] = useState<Set<CatId>>(() => new Set(CATS.map((c) => c.id)));
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);

  useEffect(() => {
    let dead = false;
    loadLib().then((ml) => {
      if (dead || !box.current) return;
      const m = new ml.Map({
        container: box.current,
        style: STYLE,
        center: HOME,
        zoom: homeZoom(box.current.clientWidth),
        minZoom: 0.6,
        maxZoom: 16,
        renderWorldCopies: false,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: false,
        cooperativeGestures: window.matchMedia("(pointer: coarse)").matches, // no celular, um dedo rola a página
      });
      m.touchZoomRotate.disableRotation();
      m.addControl(new ml.AttributionControl({ compact: true }), "bottom-left");
      m.on("style.load", () => {
        // cores mais limpas (água azulada clara, terra quase branca) e nomes em português
        m.setPaintProperty("background", "background-color", "#f4f5f7");
        m.setPaintProperty("water", "fill-color", "#d5e0ea");
        for (const l of m.getStyle().layers) {
          if (l.type === "symbol" && /^label_|water_name/.test(l.id)) {
            m.setLayoutProperty(l.id, "text-field", LABEL);
          }
        }
      });
      const tick = () => { setTick((t) => t + 1); setZoom(m.getZoom()); };
      m.on("move", tick);
      m.on("load", () => { {
        // crédito do mapa (exigido pela licença dos dados) fica recolhido no "i"; abre só se clicar
        const a = m.getContainer().querySelector(".maplibregl-ctrl-attrib") as HTMLDetailsElement | null;
        a?.classList.remove("maplibregl-compact-show");
        a?.removeAttribute("open");
      } setReady(true); tick(); });
      m.on("click", (e: any) => { if (!(e.originalEvent.target as HTMLElement).closest("button")) setSel(null); });
      map.current = m;
    }).catch(() => {});
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, []);

  const visible = useMemo(() => {
    const t = norm(q.trim());
    return POINTS.filter((p) => (p.cat === "sede" || on.has(p.cat)) && (!t || norm(`${p.city} ${p.country} ${p.name}`).includes(t)));
  }, [on, q, POINTS]);

  // a sede e o local aberto ficam por cima
  const ordered = useMemo(() => {
    const o = (p: Point) => (p.id === sel ? 2 : p.cat === "sede" ? 1 : 0);
    return [...visible].sort((a, b) => o(a) - o(b));
  }, [visible, sel]);

  const m = map.current;
  const xy = (p: Point): [number, number] => { const r = m.project([p.lng, p.lat]); return [r.x, r.y]; };
  const W = box.current?.clientWidth ?? 0, H = box.current?.clientHeight ?? 0;

  const fitTo = (ps: Point[]) => {
    if (!m || !ps.length) return;
    if (ps.length === 1) m.flyTo({ center: [ps[0].lng, ps[0].lat], zoom: 11 });
    else m.fitBounds(bounds(ps), { padding: 60, maxZoom: 11 });
  };
  const open = (p: Point) => { setSel(p.id); setQ(""); m?.flyTo({ center: [p.lng, p.lat], zoom: Math.max(11, m.getZoom()) }); };
  const reset = () => { setSel(null); m?.flyTo({ center: HOME, zoom: homeZoom(W) }); };

  const results = q.trim() ? visible.slice(0, 6) : [];
  const selP = sel ? POINTS.find((p) => p.id === sel) : null;
  const selXY = selP && ready && m ? xy(selP) : null;
  const countries = new Set(POINTS.map((p) => p.country)).size;
  const count = (c: CatId) => POINTS.filter((p) => p.cat === c).length;
  const near = zoom >= NEAR;

  return (
    <div>
      {/* barra acima do mapa: busca e, ao lado, os filtros por categoria */}
      <div className="relative z-30 flex flex-wrap items-center gap-[12px] pb-[14px]">
        {/* filtros ao lado da busca; se não couberem, descem inteiros para uma linha abaixo (nunca quebram em 2) */}
        <div className="relative min-w-[200px] flex-1 basis-[200px]">
          <label className="flex h-[44px] items-center gap-[10px] rounded-[12px] border border-v-line bg-white px-[14px] focus-within:border-azul">
            <Icon name="search" size={20} className="text-v-text" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") fitTo(visible); }}
              placeholder={T("Buscar cidade ou país")}
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-v-ink outline-none placeholder:text-v-text/70"
            />
            {q && (
              <button type="button" aria-label={T("Limpar busca")} onClick={() => { setQ(""); reset(); }} className="text-v-text hover:text-v-ink">
                <Icon name="close" size={18} />
              </button>
            )}
          </label>
          {results.length > 0 && (
            <ul className="absolute inset-x-0 top-full mt-[6px] overflow-hidden rounded-[12px] bg-white py-[6px] shadow-[0_12px_30px_rgba(11,31,77,.16)]">
              {results.map((p) => {
                const c = catOf(p.cat);
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => open(p)} className="flex w-full items-center gap-[10px] px-[14px] py-[8px] text-left hover:bg-[#f2f5fa]">
                      <span className="grid size-[26px] shrink-0 place-items-center rounded-full text-white" style={{ background: c.color }}>
                        <Icon name={c.icon} size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-heavy text-v-ink">{p.city} · {p.country}</span>
                        <span className="block truncate text-[13px] text-v-text">{p.name}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="no-scrollbar -mx-[16px] flex max-w-[calc(100%+32px)] gap-[8px] overflow-x-auto px-[16px] lg:mx-0 lg:max-w-full lg:px-0">
          <Chips on={on} setOn={setOn} count={count} />
        </div>
      </div>

      <div className="relative isolate h-[300px] overflow-hidden rounded-[16px] bg-[#eef1f5] md:h-[clamp(320px,25vw,440px)]">
        <div ref={box} className="!absolute inset-0" aria-label={T("Mapa da rede Acquafy")} role="region" />

        {/* locais */}
        {ready && m && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {ordered.map((p) => {
              const [x, y] = xy(p);
              if (x < -30 || y < -30 || x > W + 30 || y > H + 30) return null;
              const c = catOf(p.cat), big = p.cat === "sede";
              const sz = near ? (big ? 30 : 24) : big ? 14 : 10;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`${p.name}, ${p.city}`}
                  onClick={() => setSel(p.id === sel ? null : p.id)}
                  className={`pointer-events-auto absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-white text-white shadow-[0_1px_4px_rgba(0,0,0,.28)] transition-[width,height,transform] duration-300 hover:scale-[1.15] ${sel === p.id ? "z-10 scale-[1.25]" : ""}`}
                  style={{ left: x, top: y, width: sz, height: sz, background: c.color }}
                >
                  {near && <Icon name={c.icon} size={big ? 16 : 13} />}
                </button>
              );
            })}
          </div>
        )}

        {/* cartão do local */}
        {selP && selXY && (
          <div
            className="absolute z-20 w-[260px] rounded-[14px] bg-white p-[16px] shadow-[0_18px_40px_rgba(11,31,77,.22)]"
            style={{ left: Math.min(W - 140, Math.max(140, selXY[0])), top: selXY[1] > H * 0.55 ? selXY[1] - 26 : selXY[1] + 24, transform: `translate(-50%, ${selXY[1] > H * 0.55 ? "-100%" : "0"})` }}
          >
            <p className="flex items-center gap-[6px] text-[13px] font-heavy" style={{ color: catOf(selP.cat).color }}>
              <Icon name={catOf(selP.cat).icon} size={16} />
              {catOf(selP.cat).label}
            </p>
            <p className="mt-[6px] font-heavy text-[17px] leading-[22px] text-v-ink">{selP.name}</p>
            <p className="mt-[2px] text-[14px] leading-[20px] text-v-text">{selP.city} · {selP.country}</p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selP.lat},${selP.lng}`}
              target="_blank"
              rel="noreferrer"
              className="mt-[12px] inline-flex items-center gap-[6px] font-heavy text-[14px] text-azul hover:underline"
            >
              {T("Ver no Google Maps")} <Icon name="arrow" size={16} />
            </a>
          </div>
        )}

        {/* zoom */}
        <div className="absolute bottom-[16px] right-[16px] z-20 flex flex-col overflow-hidden rounded-[12px] bg-white shadow-[0_6px_20px_rgba(11,31,77,.14)]">
          {[
            { l: T("Aproximar"), i: "plus", f: () => m?.zoomIn() },
            { l: T("Afastar"), i: "minus", f: () => m?.zoomOut() },
            { l: T("Ver a rede toda"), i: "globe", f: reset },
          ].map((b) => (
            <button key={b.l} type="button" aria-label={b.l} title={b.l} onClick={b.f} className="grid size-[42px] place-items-center text-v-ink transition-colors hover:bg-[#f2f5fa] [&+&]:border-t [&+&]:border-v-line">
              <Icon name={b.i} size={20} />
            </button>
          ))}
        </div>

        <p className="pointer-events-none absolute left-[16px] top-[16px] z-20 rounded-full bg-white/90 px-[12px] py-[5px] text-[12px] font-heavy text-v-text shadow-[0_2px_8px_rgba(11,31,77,.08)]">
          {T("Dados de demonstração")}
        </p>
      </div>

      {/* texto + números */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-[24px] px-[clamp(4px,2.4vw,40px)] pt-[clamp(24px,2.6vw,36px)] lg:grid-cols-[1fr_auto] lg:items-end">
        {/* no celular os números ficam entre o texto e os botões */}
        <div className="lg:self-start">{footer}</div>
        <dl className="mt-[24px] grid grid-cols-[auto_auto_auto] justify-between lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 gap-[16px] sm:flex sm:gap-[clamp(20px,3vw,48px)]">
          {[
            { n: POINTS.length, l: T("Locais na rede") },
            { n: countries, l: T("Países") },
            { n: count("media"), l: T("Neo Media em operação") },
          ].map((x) => (
            <div key={x.l}>
              <dt className="sr-only">{x.l}</dt>
              <dd className="font-heavy text-[clamp(30px,3vw,44px)] leading-none text-v-ink">{x.n}</dd>
              <dd aria-hidden className="mt-[8px] text-[14px] text-v-text">{x.l}</dd>
            </div>
          ))}
        </dl>
        {actions && <div>{actions}</div>}
      </div>
    </div>
  );
}

function Chips({ on, setOn, count }: { on: Set<CatId>; setOn: (s: Set<CatId>) => void; count: (c: CatId) => number }) {
  const T = useT();
  return (
    <>
      {T(CATS_PT).map((c) => {
        const active = on.has(c.id);
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            title={c.label}
            onClick={() => { const n = new Set(on); if (active) n.delete(c.id); else n.add(c.id); setOn(n); }}
            className={`flex shrink-0 items-center gap-[6px] whitespace-nowrap rounded-full border py-[6px] pl-[6px] pr-[12px] text-[13px] font-heavy transition-colors ${active ? "border-v-line bg-white text-v-ink" : "border-transparent bg-[#f1f3f6] text-v-text/70"}`}
          >
            <span className="grid size-[22px] place-items-center rounded-full text-white transition-colors" style={{ background: active ? c.color : "#b7c0cc" }}>
              <Icon name={c.icon} size={13} />
            </span>
            {c.short ?? c.label}
            <span className="text-v-text/70">{count(c.id)}</span>
          </button>
        );
      })}
    </>
  );
}
