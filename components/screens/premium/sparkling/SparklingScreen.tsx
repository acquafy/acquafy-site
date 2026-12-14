import type { ReactNode } from "react";
import Screen from "../Screen";
import { A, ATIVO, AZUL, ScreenHeader, trim } from "../parts";
import { Cup, NavFooter, OptionTile, Panel, Pic, TitleRow, edge } from "../special-drinks/parts";

// Tela 07 do painel Platinum: Sparkling (água com gás), com volume e nível de carbonatação.
const S = "sparkling";
const PILL_BG = "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, rgba(0,28,69,1) 0%, rgba(1,44,106,0.9) 100%)";

/** Selo "To make soda at home" à direita do título. */
function SodaBadge() {
  return (
    <div className="flex shrink-0 items-center self-stretch">
      <div className="relative flex shrink-0 items-center gap-[40px] rounded-[32px] px-[30px] py-[40px]" style={{ background: PILL_BG, ...edge(2) }}>
        <div className="relative size-[80px] shrink-0">
          <div className="absolute" style={{ inset: "-53.13% -43.09% -53.12% -43.09%" }}>
            <img alt="" src={`${A}/${S}-ico-soda.svg`} className="block size-full max-w-none" />
          </div>
        </div>
        <p className="shrink-0 whitespace-nowrap text-pretty text-[48px]" style={trim}>To make soda at home</p>
      </div>
    </div>
  );
}

/** Informação ao lado da foto: ícone 70 + texto. */
function Info({ icon, inset, children }: { icon: string; inset: string; children: ReactNode }) {
  return (
    <div className="flex shrink-0 items-center gap-[40px]">
      <Pic src={`${S}-ico-${icon}.svg`} size={70} inset={inset} />
      {children}
    </div>
  );
}

/** pH, TDS IN e TDS OUT: "rótulo valor unidade" + legenda azul. */
function Reading({ label, value, unit, sub }: { label: string; value: string; unit: string; sub: string }) {
  return (
    <div className="flex shrink-0 flex-col items-start justify-center gap-[20px] self-stretch whitespace-nowrap py-[10px] text-pretty">
      <div className="flex shrink-0 items-center gap-[10px]">
        <p className="shrink-0 text-[40px]" style={trim}>{label}</p>
        <p className="shrink-0 text-[48px]" style={trim}>{value}</p>
        <p className="shrink-0 text-[40px]" style={trim}>{unit}</p>
      </div>
      <p className="shrink-0 text-[32px]" style={{ ...trim, color: AZUL }}>{sub}</p>
    </div>
  );
}

/** UV LED e Sparkling: título 32 branco + valor 48 colorido. */
function Status({ title, value, color }: { title: string; value: string; color: string }) {
  return (
    <div className="flex shrink-0 flex-col items-start justify-center gap-[25px] whitespace-nowrap text-pretty">
      <p className="shrink-0 text-[32px]" style={trim}>{title}</p>
      <p className="shrink-0 text-[48px]" style={{ ...trim, color }}>{value}</p>
    </div>
  );
}

const VOLUMES = [
  { n: 1, value: "150 ml", label: "Small Cup", on: false },
  { n: 2, value: "300 ml", label: "Medium Cup", on: false },
  { n: 3, value: "500 ml", label: "Large Cup", on: true },
  { n: 4, value: "1000 ml", label: "Bottle / Jug", on: false },
];

const LEVELS = [
  { gas: 1, value: "Light", label: "Slightly carbonated", on: false },
  { gas: 3, value: "Medium", label: "Ideal balance", on: true },
  { gas: 2, value: "Strong", label: "More carbonated", on: false },
];

export default function SparklingScreen() {
  return (
    <Screen label="Tela do painel Platinum — Sparkling">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        <TitleRow title="Sparkling Walter" sub="Purified and carbonated water" end={<SodaBadge />} />

        {/* foto grande (quadrada) e informações da água */}
        <div className="flex min-h-px w-full flex-[1_0_0] items-center gap-[60px]">
          <div className="relative flex aspect-square h-full shrink-0 flex-col items-start justify-center gap-[40px] px-[30px] py-[40px]">
            <img alt="" src={`${A}/${S}-foto.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
            <div className="relative flex min-h-px w-full flex-[1_0_0] flex-col items-start justify-end gap-[20px] text-pretty">
              <p className="w-full text-[56px]" style={trim}>Refreshing with the perfect balance</p>
              <p className="w-full text-[40px]" style={trim}>Purify, great taste and the right amount of bubbles.</p>
            </div>
          </div>
          <div className="flex h-full min-w-px flex-[1_0_0] flex-col items-start justify-center gap-[80px]">
            <Info icon="ph" inset="-8.57% 0"><Reading label="pH" value="9.0" unit="+" sub="ALKALINE WATER" /></Info>
            <Info icon="tds-in" inset="-8.57%"><Reading label="TDS IN" value="500" unit="ppm" sub="INLET WATER" /></Info>
            <Info icon="tds-out" inset="-8.57%"><Reading label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" /></Info>
            <Info icon="uv-led" inset="-9.29%"><Status title="UV LED" value="OK" color={AZUL} /></Info>
            <Info icon="co2-info" inset="-9.22% -9.29%"><Status title="Sparkling" value="Active" color={ATIVO} /></Info>
          </div>
        </div>

        <Panel icon={`${S}-ico-waves.svg`} iconInset="-6.67%" title="Select the volume">
          {VOLUMES.map((v) => (
            <OptionTile key={v.n} icon={<Cup src={`${S}-vol-${v.n}.webp`} />} value={v.value} label={v.label} gap={60} on={v.on} />
          ))}
        </Panel>

        <Panel icon={`${S}-ico-co2.svg`} iconInset="-9.93% -10%" title="Select the carbonation level" gap={30}>
          {LEVELS.map((l) => (
            <OptionTile key={l.gas} icon={<Pic src={`${S}-ico-gas-${l.gas}.svg`} size={100} inset="-6%" />} value={l.value} label={l.label} on={l.on} />
          ))}
        </Panel>

        <NavFooter slug={S} />
      </div>
    </Screen>
  );
}
