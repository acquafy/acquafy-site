"use client";

import { useEffect, useRef, useState } from "react";
import { LABEL, STYLE, loadLib } from "./NetworkMap";
import { useT } from "./LangProvider";

// Mapa dos 16 idiomas da plataforma, só visual: a bandeira de cada idioma no país de origem do idioma
// (posição aproximada, não é um local específico). Sem interação.
// Base provisória: MapLibre GL + OpenFreeMap (aberto, sem chave), a mesma do mapa da rede; com a chave da
// Google Maps JavaScript API troca só a base.

export type Lang = { flag: string; label: string; lat: number; lng: number };

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function LanguagesMap({ items }: { items: Lang[] }) {
  const T = useT();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    let dead = false;
    loadLib().then((ml) => {
      if (dead || !box.current) return;
      const m = new ml.Map({
        container: box.current, style: STYLE, center: [20, 30], zoom: 1,
        interactive: false, renderWorldCopies: false, attributionControl: false,
      });
      m.addControl(new ml.AttributionControl({ compact: true }), "bottom-left");
      m.on("style.load", () => {
        m.setPaintProperty("background", "background-color", "#f4f5f7");
        m.setPaintProperty("water", "fill-color", "#d5e0ea");
        for (const l of m.getStyle().layers) if (l.type === "symbol" && /^label_|water_name/.test(l.id)) m.setLayoutProperty(l.id, "text-field", LABEL);
      });
      // enquadra todos os idiomas; ao mudar o tamanho da tela, enquadra de novo
      const fit = () => m.fitBounds([[-110, -25], [145, 66]], { padding: 32, duration: 0 });
      m.on("move", () => setTick((t) => t + 1));
      m.on("resize", fit);
      m.on("load", () => {
        const a = m.getContainer().querySelector(".maplibregl-ctrl-attrib");
        a?.classList.remove("maplibregl-compact-show");
        a?.removeAttribute("open");
        fit();
        setReady(true);
      });
      map.current = m;
    }).catch(() => {});
    return () => { dead = true; map.current?.remove(); map.current = null; };
  }, []);

  const m = map.current;
  return (
    <div className="relative mt-[clamp(24px,3vw,40px)] h-[clamp(320px,38vw,520px)] overflow-hidden rounded-[16px] bg-[#eef3f9]">
      <div ref={box} className="!absolute inset-0" role="img" aria-label={T("Mapa com os países dos 16 idiomas da plataforma")} />
      {ready && m && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {items.map((l) => {
            const r = m.project([l.lng, l.lat]);
            return (
              <img key={l.flag} alt="" src={`/site/flags/${l.flag}.svg`}
                className="absolute size-[24px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover ring-2 ring-white shadow-[0_2px_6px_rgba(11,31,77,.3)]"
                style={{ left: r.x, top: r.y }} />
            );
          })}
        </div>
      )}
    </div>
  );
}
