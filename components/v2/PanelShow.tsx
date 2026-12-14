"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useT } from "./LangProvider";
import HomeScreen from "@/components/screens/premium/HomeScreen";
import NaturalScreen from "@/components/screens/premium/natural/NaturalScreen";
import ColdWaterScreen from "@/components/screens/premium/cold-water/ColdWaterScreen";
import HotWaterScreen from "@/components/screens/premium/hot-water/HotWaterScreen";
import SparklingScreen from "@/components/screens/premium/sparkling/SparklingScreen";
import HydrogenWaterScreen from "@/components/screens/premium/hydrogen-water/HydrogenWaterScreen";
import SpecialDrinksScreen from "@/components/screens/premium/special-drinks/SpecialDrinksScreen";
import WaterQualityScreen from "@/components/screens/premium/water-quality/WaterQualityScreen";
import MaintenanceScreen from "@/components/screens/premium/maintenance/MaintenanceScreen";

// Foto do produto aproximada na tela, com as telas reais do painel Platinum (components/screens/premium) trocando
// sozinhas por cima do vidro. A tela inicial muda com a versão: Standard (só os tipos de água padrão), SPARK (com gás)
// ou SPARK H₂ (com gás e hidrogenada); as telas de água com gás e hidrogenada só entram nas versões que as têm.
// `rect` = posição do vidro na foto (frações da largura e da altura).
export type PanelRect = { x: number; y: number; w: number; h: number; rx: number; ry: number }; // rx/ry = raio dos cantos de cima (frações do vidro)
const STEP_MS = 2000;

export default function PanelShow({ img, ratio, rect, gas, h2 }: { img: string; ratio: number; rect: PanelRect; gas: boolean; h2: boolean }) {
  const T = useT();
  const screens: ReactNode[] = [
    <HomeScreen key="home" variant={h2 ? "full" : gas ? "spark" : "basic"} />,
    <NaturalScreen key="natural" />,
    <ColdWaterScreen key="cold" />,
    <HotWaterScreen key="hot" />,
    ...(gas ? [<SparklingScreen key="spark" />] : []),
    ...(h2 ? [<HydrogenWaterScreen key="h2" />] : []),
    <SpecialDrinksScreen key="drinks" />,
    <WaterQualityScreen key="quality" />,
    <MaintenanceScreen key="maint" />,
  ];
  const n = screens.length;
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false); // com o mouse em cima, a tela atual fica parada
  useEffect(() => { setI(0); }, [n]);
  useEffect(() => {
    if (hold || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), STEP_MS);
    return () => clearInterval(t);
  }, [n, hold]);

  return (
    // a foto e o vidro andam juntos: caixa com a proporção da foto, cobrindo o espaço (como object-cover) em qualquer formato
    <div className="absolute inset-0 overflow-hidden [container-type:size]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ aspectRatio: ratio, width: `max(100cqw, ${ratio * 100}cqh)` }}>
      <img alt={T("Tela LCD IPS Touch do Neo INFINITY")} src={img} className="absolute inset-0 size-full" />
      {/* vidro da tela: fundo preto como o do painel; a tela fica pela altura, centrada (as laterais pretas somem no vidro) */}
      <div
        className="absolute overflow-hidden bg-black"
        style={{ left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%`, height: `${rect.h * 100}%`, borderTopLeftRadius: `${rect.rx * 100}% ${rect.ry * 100}%`, borderTopRightRadius: `${rect.rx * 100}% ${rect.ry * 100}%` }}
      >
        <div key={i} className="t-fade absolute inset-y-0 left-1/2 aspect-[2339.5/3821.84] h-full -translate-x-1/2">{screens[i % n]}</div>
        {/* reflexo leve do vidro, como na foto */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0)_45%,rgba(255,255,255,.07)_55%,rgba(255,255,255,0)_70%)]" />
      </div>
      </div>
    </div>
  );
}
