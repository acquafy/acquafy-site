import type { CSSProperties, ReactNode } from "react";
import Screen from "../Screen";
import { A, ATIVO, AZUL, RADIAL, ScreenHeader, Sep, trim } from "../parts";
import { Bar, Cell, Icon, NavButton, Panel, PanelTitle } from "../panel-shared/parts";

// Tela Water Quality do painel Platinum (Figma nó 4274:27922). Pura apresentação, sem estado.
const w = (n: string) => `water-quality-${n}.svg`;
const cor = (c: string): CSSProperties => ({ ...trim, color: c });
const RING = "ring-2 ring-inset ring-[rgba(61,148,210,0.8)]";

/** Resumo grande do topo: ícone + rótulo + valor + unidade, e a legenda azul embaixo. */
function MetricCard({ icon, inset, label, value, unit, sub }: { icon: string; inset: string; label: string; value: string; unit: string; sub: string }) {
  return (
    <div className={`relative flex min-w-px flex-[1_0_0] flex-col items-center gap-[40px] rounded-[32px] px-[30px] py-[40px] ${RING}`} style={{ background: RADIAL }}>
      <div className="flex w-full shrink-0 items-center justify-center gap-[20px]">
        <Icon src={w(icon)} size={80} inset={inset} />
        <p className="shrink-0 whitespace-nowrap text-center text-[48px] text-pretty" style={trim}>{label}</p>
        <p className="shrink-0 whitespace-nowrap text-center text-[72px] text-pretty" style={trim}>{value}</p>
        <p className="shrink-0 whitespace-nowrap text-center text-[56px] text-pretty" style={trim}>{unit}</p>
      </div>
      <p className="w-full shrink-0 text-center text-[36px] text-pretty" style={cor(AZUL)}>{sub}</p>
    </div>
  );
}

/** Cartão menor da segunda fileira: rótulo, valor (com unidade) e legenda azul. */
function StatCard({ label, children, sub }: { label: string; children: ReactNode; sub: string }) {
  return (
    <div className={`relative flex min-w-px flex-[1_0_0] flex-col items-center gap-[40px] rounded-[32px] px-[30px] py-[40px] ${RING}`} style={{ background: RADIAL }}>
      <p className="w-full shrink-0 text-center text-[36px] text-pretty" style={trim}>{label}</p>
      <div className="flex w-full shrink-0 items-end justify-center gap-[20px] whitespace-nowrap text-center">{children}</div>
      <p className="w-full shrink-0 text-center text-[36px] text-pretty" style={cor(AZUL)}>{sub}</p>
    </div>
  );
}

/** Cartão de filtro: foto do filtro à esquerda; sigla, nome, barra, porcentagem e "Useful life". */
function FilterCard({ photo, code, name, pct }: { photo: string; code: string; name: string; pct: number }) {
  return (
    <div className={`relative flex items-start justify-center gap-[30px] self-start rounded-[32px] px-[30px] py-[40px] ${RING}`} style={{ background: RADIAL }}>
      <div className="flex w-[150px] shrink-0 flex-col items-center self-stretch">
        <div className="relative h-[279px] w-[67.4px] shrink-0">
          <img alt="" src={`${A}/water-quality-filter-${photo}.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
        </div>
      </div>
      <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[30px]">
        <p className="w-full text-[40px] text-pretty" style={trim}>{code}</p>
        <p className="w-full text-[32px] text-pretty" style={cor(AZUL)}>{name}</p>
        <Bar pct={pct} />
        <p className="shrink-0 whitespace-nowrap text-center text-[56px] text-pretty" style={trim}>{pct}%</p>
        <p className="shrink-0 whitespace-nowrap text-center text-[40px] text-pretty" style={cor(AZUL)}>Useful life</p>
      </div>
    </div>
  );
}

/** Cartão de sensor: ícone de "ok" e nome. */
function SensorCard({ name }: { name: string }) {
  return (
    <Cell className="min-w-px flex-[1_0_0] h-[256px] flex-col items-center gap-[40px] px-[20px] py-[40px]">
      <Icon src={w("ico-check")} size={60} inset="-9.17%" />
      <div className="flex min-h-[76px] w-full shrink-0 flex-col justify-center">
        <p className="w-full text-center text-[40px] text-pretty" style={trim}>{name}</p>
      </div>
    </Cell>
  );
}

export default function WaterQualityScreen() {
  return (
    <Screen label="Tela do painel Platinum — Water Quality">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center justify-between">
        <ScreenHeader />

        {/* título da página, data e hora */}
        <div className="flex w-full shrink-0 items-center gap-[40px]">
          <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px]">
            <p className="w-full text-[64px] text-pretty" style={trim}>Water Quality</p>
            <p className="w-full text-[40px] text-pretty" style={cor(AZUL)}>Real-time monitoring and diagnostics</p>
          </div>
          <div className="flex shrink-0 items-center gap-[40px] self-stretch">
            <p className="shrink-0 whitespace-nowrap text-[40px] text-pretty" style={trim}>Set 21, 2026</p>
            <Sep />
            <p className="shrink-0 whitespace-nowrap text-[40px] text-pretty" style={trim}>14:30</p>
          </div>
        </div>

        {/* destaque: foto da gota, título e nota 98/100 */}
        <div className={`relative flex h-[750px] w-full shrink-0 items-center gap-[40px] rounded-[32px] px-[30px] py-[40px] ${RING}`}>
          <img alt="" src={`${A}/water-quality-hero.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none rounded-[32px] object-cover" />
          <div className="relative flex min-w-px flex-[1_0_0] flex-row items-center self-stretch">
            <div className="flex h-full min-w-px flex-[1_0_0] flex-col items-start gap-[40px] p-[40px] text-pretty">
              <p className="w-full text-[72px]" style={trim}>Water Quality</p>
              <p className="w-full text-[56px]" style={trim}>Pure, safe and healthy for you.</p>
            </div>
          </div>
          <div className="relative flex shrink-0 flex-row items-center self-stretch">
            <div className="flex h-full shrink-0 flex-col items-center justify-center">
              <div className="relative flex size-[527px] shrink-0 flex-col items-center justify-center gap-[40px]">
                <div className="absolute left-1/2 top-0 size-[407px] -translate-x-1/2">
                  <img alt="" src={`${A}/water-quality-score-ring.svg`} className="absolute block size-full max-w-none" />
                </div>
                <div className="relative flex min-h-px flex-[1_0_0] flex-col items-center justify-end gap-[20px] whitespace-nowrap text-center">
                  <p className="shrink-0 text-[140px]" style={trim}>98</p>
                  <p className="shrink-0 text-[56px]" style={trim}>/100</p>
                </div>
                <div
                  className="relative flex shrink-0 flex-col items-center justify-center rounded-full px-[60px] py-[40px] ring-8 ring-inset ring-[#08da78]"
                  style={{ background: "linear-gradient(90deg, rgba(8,218,120,0.3), rgba(8,218,120,0.3)), linear-gradient(90deg, rgba(0,0,0,0.9), rgba(0,0,0,0.9))" }}
                >
                  <p className="shrink-0 whitespace-nowrap text-center text-[56px] text-pretty" style={trim}>EXCELLENT</p>
                </div>
                <div className="relative flex min-h-[80px] w-[524px] shrink-0 flex-col justify-center">
                  <p className="text-center text-[40px] text-pretty" style={trim}>Water within quality standards</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* pH, TDS IN, TDS OUT, pureza, UV LED, temperatura e vazão */}
        <div className="flex w-full shrink-0 flex-col items-start gap-[60px]">
          <div className="flex h-[225px] w-full shrink-0 items-center gap-[30px]">
            <MetricCard icon="ico-ph" inset="-8.13% 0" label="pH" value="9.0" unit="+" sub="ALKALINE WATER" />
            <MetricCard icon="ico-tds-in" inset="-8.13%" label="TDS IN" value="500" unit="ppm" sub="INLET WATER" />
            <MetricCard icon="ico-tds-out" inset="-8.12% -8.13% -8.13% -8.13%" label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" />
          </div>
          <div className="flex w-full shrink-0 items-center gap-[30px]">
            <StatCard label="Purity" sub="PURE WATER">
              <p className="shrink-0 text-[72px] text-pretty" style={trim}>99.9%</p>
            </StatCard>
            <StatCard label="UV LED" sub="OPERATING">
              <p className="shrink-0 text-[64px] text-pretty" style={cor(ATIVO)}>Active</p>
            </StatCard>
            <StatCard label="Temperature" sub="COLD WATER">
              <p className="shrink-0 text-[72px]" style={trim}>8</p>
              <p className="shrink-0 text-[56px]" style={trim}>ºC</p>
            </StatCard>
            <StatCard label="FLOW RATE" sub="NORMAL FLOW">
              <p className="shrink-0 text-[72px]" style={trim}>1.2</p>
              <p className="shrink-0 text-[56px]" style={trim}>L/min</p>
            </StatCard>
          </div>
        </div>

        {/* Filter Status */}
        <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
          <PanelTitle icon={w("ico-filtros")} inset="0 -10%">Filter Status</PanelTitle>
          <div className="grid w-full shrink-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-[40px]">
            <FilterCard photo="ppf" code="PPF" name="Polypropilene Filter" pct={90} />
            <FilterCard photo="acf" code="ACF" name="Anti-Scale Activated Block Carbon Filter" pct={80} />
            <FilterCard photo="uff" code="UFF" name="Ultra Filtration Filter" pct={70} />
            <FilterCard photo="aaf" code="AAF" name="Alkaline Antioxidant Filter" pct={85} />
          </div>
        </Panel>

        {/* Sensors Status */}
        <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
          <PanelTitle icon={w("ico-sensors")} inset="-8.33% -10%" grow={false}>Sensors Status</PanelTitle>
          <div className="flex w-full shrink-0 items-start justify-center gap-[40px]">
            <SensorCard name="pH Sensor" />
            <SensorCard name="TDS Sensor" />
            <SensorCard name="Flow Sensor" />
            <SensorCard name="Temperature Sensor" />
            <SensorCard name="Tank Level" />
          </div>
        </Panel>

        <div className="flex w-full shrink-0 items-center justify-center gap-[100px]">
          <NavButton icon="water-quality-ico-nav-back.svg" inset="0 -7.5%" label="Back" />
          <NavButton icon="water-quality-ico-nav-home.svg" inset="-7.5% -3.8%" label="Home" />
          <NavButton icon="water-quality-ico-nav-maintenance.svg" inset="-8.75% -9.63%" label="Maintenance" />
        </div>
      </div>
    </Screen>
  );
}
