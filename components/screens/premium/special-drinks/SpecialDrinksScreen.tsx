import type { ReactNode } from "react";
import Screen from "../Screen";
import { A, ATIVO, BORDA, RADIAL, ScreenHeader, trim } from "../parts";
import { Cup, GLOW, NavFooter, OptionTile, Panel, Pic, SELECTED_BG, TitleRow, edge } from "./parts";

// Tela 06 do painel Platinum: Special Drinks (Milk, Tea, Coffee), com volume e temperatura.
const S = "special-drinks";

/** Bloco de uma bebida: foto, nome embaixo e círculo de seleção. */
function DrinkCard({ photo, label, on = false }: { photo: string; label: string; on?: boolean }) {
  return (
    <div className="relative flex min-w-[604px] flex-[1_0_0] flex-col items-start justify-center gap-[40px] rounded-[32px] px-[30px] py-[40px]">
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[32px]">
        <img alt="" src={`${A}/${S}-foto-${photo}.webp`} className="absolute size-full max-w-none rounded-[32px] object-cover" />
        <div className="absolute inset-0 rounded-[32px] bg-gradient-to-b from-[rgba(0,0,0,0)] from-50% to-[#012c6a]" />
        <div className="absolute inset-0 rounded-[32px]" style={edge(on ? 4 : 3, on)} />
      </div>
      <div className="min-h-px w-full flex-[1_0_0]" />
      <div className="relative flex w-full shrink-0 items-center justify-center gap-[10px]">
        <p className="min-w-px flex-[1_0_0] text-pretty text-[64px]" style={trim}>{label}</p>
        <div
          className="relative flex size-[60px] shrink-0 flex-col items-center justify-center rounded-full py-[15px] pl-[15px] pr-[10px]"
          style={{ background: on ? SELECTED_BG : RADIAL, boxShadow: `inset 0 0 0 2px ${BORDA}${on ? GLOW : ""}` }}
        >
          {on && (
            <div className="relative aspect-square min-h-px flex-[1_0_0]">
              <div className="absolute" style={{ inset: "0 -8.33%" }}>
                <img alt="" src={`${A}/${S}-ico-check.svg`} className="block size-full max-w-none" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Célula da faixa de status: ícone 70 + título 40 + linha de valor. */
function StatusCell({ icon, inset, title, children }: { icon: string; inset: string; title: string; children: ReactNode }) {
  return (
    <div className="relative flex shrink-0 items-center justify-center gap-[80px] self-start justify-self-stretch rounded-[32px] px-[60px] py-[40px]" style={{ background: RADIAL, ...edge(2) }}>
      <Pic src={icon} size={70} inset={inset} />
      <div className="flex shrink-0 flex-col items-start justify-center gap-[20px] self-stretch whitespace-nowrap py-[10px] text-pretty">
        <p className="shrink-0 text-[40px]" style={trim}>{title}</p>
        <div className="flex shrink-0 items-center gap-[10px]">{children}</div>
      </div>
    </div>
  );
}

const Tds = ({ v }: { v: string }) => (
  <>
    <p className="shrink-0 text-[40px]" style={trim}>TDS</p>
    <p className="shrink-0 text-[48px]" style={trim}>{v}</p>
    <p className="shrink-0 text-[40px]" style={trim}>ppm</p>
  </>
);

const TEMPS = [
  { n: 1, value: "45ºC", label: "Warm", on: false },
  { n: 2, value: "65ºC", label: "Hot", on: false },
  { n: 3, value: "85ºC", label: "Very Hot", on: true },
  { n: 4, value: "95ºC", label: "Extra Hot", on: false },
];

export default function SpecialDrinksScreen() {
  return (
    <Screen label="Tela do painel Platinum — Special Drinks">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        <TitleRow title="Special Drinks" sub="Wellness and technology in every drink." end={<div className="w-[560px] shrink-0 self-stretch" />} />

        {/* bebidas: a faixa ocupa a altura que sobra */}
        <div className="flex min-h-px w-full flex-[1_0_0] items-stretch gap-[40px]">
          <DrinkCard photo="milk" label="Milk" />
          <DrinkCard photo="tea" label="Tea" />
          <DrinkCard photo="coffee" label="Coffee" on />
        </div>

        {/* faixa de status */}
        <div className="relative grid w-full shrink-0 grid-cols-2 gap-[40px] rounded-[32px] p-[40px]" style={{ background: RADIAL, ...edge(2) }}>
          <StatusCell icon={`${S}-ico-tds-in.svg`} inset="-9.29%" title="Inlet Water"><Tds v="500" /></StatusCell>
          <StatusCell icon={`${S}-ico-waves.svg`} inset="-5.71%" title="Puried Walter"><Tds v="100" /></StatusCell>
          <StatusCell icon={`${S}-ico-maintenance.svg`} inset="-9.29%" title="Beverage Module">
            <p className="shrink-0 text-[48px]" style={{ ...trim, color: ATIVO }}>Operating</p>
          </StatusCell>
          <StatusCell icon={`${S}-ico-lock.svg`} inset="-9.29% -4.29%" title="Child Lock">
            <p className="shrink-0 text-[48px]" style={trim}>Disabled</p>
          </StatusCell>
        </div>

        <Panel icon={`${S}-ico-filters-v.svg`} iconInset="0 -10%" title="Volume">
          <OptionTile icon={<Cup src={`${S}-vol-1.webp`} />} value="150 ml" label="Small Cup" />
          <OptionTile icon={<Cup src={`${S}-vol-2.webp`} />} value="300 ml" label="Medium Cup" on />
          <OptionTile icon={<Cup src={`${S}-vol-3.webp`} />} value="500 ml" label="Large Cup" />
        </Panel>

        <Panel icon={`${S}-ico-filters-t.svg`} iconInset="0 -10%" title="Temperature">
          {TEMPS.map((t) => (
            <OptionTile key={t.n} icon={<Pic src={`${S}-ico-hot-${t.n}.svg`} size={100} inset="-6.5% 0" />} value={t.value} label={t.label} on={t.on} />
          ))}
        </Panel>

        <NavFooter slug={S} />
      </div>
    </Screen>
  );
}
