import type { CSSProperties, ReactNode } from "react";
import Screen from "../Screen";
import { A, ATIVO, AZUL, ScreenHeader, trim } from "../parts";
import { AMBAR, Bar, Cell, Icon, NavButton, Panel, PanelTitle, VERMELHO } from "../panel-shared/parts";

// Tela Maintenance do painel Platinum (Figma nó 4274:27841). Pura apresentação, sem estado.
const m = (n: string) => `maintenance-${n}.svg`;
const cor = (c: string): CSSProperties => ({ ...trim, color: c });

/** Cartão da lista de filtros: ícone, sigla, nome, barra e porcentagem. */
function FilterCard({ icon, inset, code, name, pct }: { icon: string; inset: string; code: string; name: string; pct: number }) {
  return (
    <Cell className="min-w-px flex-[1_0_0] flex-col items-center gap-[30px] self-stretch px-[20px] py-[30px]">
      <div className="flex w-full shrink-0 flex-col items-center gap-[40px]">
        <Icon src={m(icon)} size={50} inset={inset} />
        <p className="w-full text-center text-[40px] text-pretty" style={trim}>{code}</p>
      </div>
      <div className="flex min-h-[62px] w-full shrink-0 flex-col justify-center">
        <p className="w-full text-center text-[32px] text-pretty" style={cor(AZUL)}>{name}</p>
      </div>
      <Bar pct={pct} border="none" />
      <p className="w-full shrink-0 text-center text-[40px] text-pretty" style={trim}>{pct}%</p>
    </Cell>
  );
}

/** Linha "rótulo ... valor" (refrigeração e UV, reservatório H2). */
function RowCell({ icon, inset, label, value, valueColor, className = "min-w-px flex-[1_0_0]" }: { icon: string; inset: string; label: ReactNode; value: string; valueColor?: string; className?: string }) {
  return (
    <Cell className={`items-center gap-[40px] p-[30px] ${className}`}>
      <div className="flex min-w-px flex-[1_0_0] items-center gap-[20px]">
        <Icon src={m(icon)} size={50} inset={inset} />
        <p className="min-w-px flex-[1_0_0] text-[40px] text-pretty" style={trim}>{label}</p>
      </div>
      <p className="min-w-[108px] shrink-0 whitespace-nowrap text-right text-[40px] text-pretty" style={valueColor ? cor(valueColor) : trim}>{value}</p>
    </Cell>
  );
}

/** Cartão de sensor / alerta: ícone, nome (42 de altura, centralizado) e valor. */
function StatusCell({ icon, inset, gap, h, name, value, valueColor, nameColor, tone }: { icon: string; inset: string; gap: number; h: number; name: string; value: string; valueColor?: string; nameColor?: string; tone?: "aviso" }) {
  return (
    <Cell tone={tone} className="min-w-px flex-[1_0_0] flex-col items-center px-[20px] py-[40px]" style={{ gap, height: h }}>
      <Icon src={m(icon)} size={50} inset={inset} />
      <div className="flex h-[42px] w-full shrink-0 flex-col items-center justify-center">
        <p className="w-full shrink-0 text-center text-[40px] text-pretty" style={nameColor ? cor(nameColor) : trim}>{name}</p>
      </div>
      <p className="w-full shrink-0 text-center text-[40px] text-pretty" style={valueColor ? cor(valueColor) : trim}>{value}</p>
    </Cell>
  );
}

/** Reservatório: ícone, nome, barra e porcentagem. */
function TankCard({ icon, inset, name, pct, color, border }: { icon: string; inset: string; name: ReactNode; pct: number; color: string; border: "azul" | "vermelho" }) {
  return (
    <Cell className="min-w-px flex-[1_0_0] h-[306px] flex-col items-center gap-[30px] px-[20px] py-[30px]">
      <div className="flex w-full shrink-0 flex-col items-center gap-[40px]">
        <Icon src={m(icon)} size={50} inset={inset} />
        <p className="w-full text-center text-[40px] text-pretty" style={trim}>{name}</p>
      </div>
      <Bar pct={pct} fill={color} border={border} />
      <p className="w-full shrink-0 text-center text-[40px] text-pretty" style={trim}>{pct}%</p>
    </Cell>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <span className="text-[20.64px]">{children}</span>;

export default function MaintenanceScreen() {
  return (
    <Screen label="Tela do painel Platinum — Maintenance">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        <div className="flex w-full shrink-0 flex-col items-start gap-[60px]">
          {/* Filters Lifespan */}
          <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
            <PanelTitle
              icon={m("ico-filtros")}
              inset="0 -10%"
              action={
                <div className="relative flex shrink-0 items-center gap-[40px] rounded-full py-[20px] pl-[50px] pr-[30px] ring-2 ring-inset ring-[rgba(61,148,210,0.8)]" style={{ background: "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, rgba(0,0,0,0) 0%, rgba(1,22,53,0.45) 50%, rgba(1,44,106,0.9) 100%)" }}>
                  <p className="shrink-0 whitespace-nowrap text-[40px] text-pretty" style={trim}>Replace Filters</p>
                  <Icon src={m("ico-replace-arrow")} size={60} inset="-3.33%" />
                </div>
              }
            >
              Filters Lifespan
            </PanelTitle>
            <div className="flex w-full shrink-0 items-stretch gap-[40px]">
              <FilterCard icon="ico-ppf" inset="-11% -6.54%" code="PPF" name="Polypropilene Filter" pct={99} />
              <FilterCard icon="ico-acf" inset="-11% -10.87%" code="ACF" name="Anti-Scale Activated Block Carbon Filter" pct={99} />
              <FilterCard icon="ico-uff" inset="-11% -4.34%" code="UFF" name="Ultra Filtration Filter" pct={99} />
              <FilterCard icon="ico-aaf" inset="-11%" code="AAF" name="Alkaline Antioxidant Filter" pct={99} />
            </div>
          </Panel>

          {/* Refrigeration and UV: a foto da máquina ocupa a altura toda à direita */}
          <Panel className="h-[487.84px] items-center">
            <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[60px] px-[60px] py-[40px]">
              <PanelTitle icon={m("ico-snowflake")} inset="-10% -3.33%">Refrigeration and UV</PanelTitle>
              <div className="flex w-full shrink-0 flex-col items-center gap-[40px]">
                <div className="flex w-full shrink-0 items-center gap-[40px]">
                  <RowCell icon="ico-refrigeration" inset="-11% 0" label="Refrigeration" value="Active" valueColor={ATIVO} />
                  <RowCell icon="ico-system-temp" inset="-11%" label="System Temperature" value="5ºC" />
                </div>
                <div className="flex w-full shrink-0 items-center gap-[40px]">
                  <RowCell icon="ico-uv-led" inset="-11%" label="UV LED" value="Operating" valueColor={ATIVO} />
                  <RowCell icon="ico-time" inset="-11%" label="UV operating hours" value="1,248 h" />
                </div>
              </div>
            </div>
            <div className="relative aspect-[3377/4096] h-full shrink-0">
                <img alt="" src={`${A}/maintenance-refrigeracao-uv.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
              </div>
          </Panel>

          {/* Sensors and Diagnostics */}
          <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
            <PanelTitle icon={m("ico-pulse")} inset="-6.67%">Sensors and Diagnostics</PanelTitle>
            <div className="flex w-full shrink-0 items-start gap-[40px]">
              <StatusCell icon="ico-flow" inset="-11% -13.22%" gap={40} h={280} name="Flow Sensor" value="OK" valueColor={ATIVO} />
              <StatusCell icon="ico-level" inset="0 -11%" gap={40} h={280} name="Level Sensor" value="OK" valueColor={ATIVO} />
              <StatusCell icon="ico-pump" inset="-11%" gap={40} h={280} name="Pump / Pressure" value="Normal" valueColor={ATIVO} />
              <StatusCell icon="ico-tds-in" inset="-11%" gap={40} h={280} name="TDS IN Sensor" value="OK" valueColor={ATIVO} />
              <StatusCell icon="ico-tds-out" inset="-11%" gap={40} h={280} name="TDS OUT Sensor" value="OK" valueColor={ATIVO} />
            </div>
          </Panel>

          {/* Alerts and Faults */}
          <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
            <PanelTitle icon={m("ico-alert-title")} inset="-3.32% -10%">Alerts and Faults</PanelTitle>
            <div className="flex w-full shrink-0 items-center gap-[40px]">
              <StatusCell icon="ico-alert-red" inset="-4.32% -11%" gap={30} h={260} name="Alerts and Faults" value="99%" />
              <StatusCell tone="aviso" icon="ico-alert-amber" inset="-4.32% -11%" gap={30} h={260} name="Low water level in inlet tank" nameColor={AMBAR} value="99%" />
              <StatusCell icon="ico-gear" inset="-11%" gap={30} h={260} name="Preventive maintenance in" value="18 days" valueColor={AMBAR} />
              <StatusCell icon="ico-fault" inset="-11%" gap={30} h={260} name="Critical faults" value="None" valueColor={ATIVO} />
              <StatusCell icon="ico-calendar" inset="-11% -6%" gap={30} h={260} name="Last maintenance" value="08/12/2026" />
            </div>
          </Panel>

          {/* Reservoirs */}
          <Panel className="flex-col items-start gap-[60px] px-[60px] py-[40px]">
            <PanelTitle icon={m("ico-reservoir")} inset="-10%">Reservoirs</PanelTitle>
            <div className="flex w-full shrink-0 flex-col items-start justify-center gap-[40px]">
              <div className="flex w-full shrink-0 items-center gap-[40px]">
                <TankCard icon="ico-inlet" inset="-11.66% -11% -10.07% -11%" name="Inlet water" pct={22} color={VERMELHO} border="vermelho" />
                <TankCard icon="ico-purified" inset="-11%" name="Purified water" pct={78} color={AZUL} border="azul" />
                <TankCard icon="ico-co2" inset="-10.93% -11%" name={<>CO<Sub>2</Sub></>} pct={55} color={AZUL} border="azul" />
              </div>
              <RowCell icon="ico-h2" inset="-11%" label={<>H<Sub>2</Sub> system</>} value="Normal" valueColor={ATIVO} className="w-full shrink-0" />
            </div>
          </Panel>
        </div>

        <div className="flex w-full shrink-0 items-center justify-center gap-[100px]">
          <NavButton icon="maintenance-ico-nav-back.svg" inset="0 -8.75%" label="Back" />
          <NavButton icon="maintenance-ico-nav-home.svg" inset="-8.75% -5.05%" label="Home" />
          <NavButton icon="maintenance-ico-nav-water.svg" inset="-8.75%" label="Water Quality" />
        </div>
      </div>
    </Screen>
  );
}
