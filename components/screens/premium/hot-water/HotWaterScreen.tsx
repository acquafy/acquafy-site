import Screen from "../Screen";
import { A, ScreenHeader, trim } from "../parts";
import { CARD_BG, InfoColumn, NavRow, OptionRow, OptionTile, Panel, Pic, TitleRow, VolumePanel, edge } from "../water-panel/parts";

// Tela Hot Water / Temperatures do painel Platinum (Figma "TELAS - ACQUAFY PREMIUM", nó 4274:28073).
const P = "hot-water";
const TEMPS = [
  { t: "45ºC", label: "Warm" },
  { t: "65ºC", label: "Hot" },
  { t: "85ºC", label: "Very Hot" },
  { t: "95ºC", label: "Extra Hot" },
  { t: "100ºC", label: "Boiling" },
];

export default function HotWaterScreen() {
  return (
    <Screen label="Tela do painel Platinum — Hot Water">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />
        <TitleRow title="Hot Water / Temperatures" sub="Select the ideal temperature and desired volume" badgeIcon={`${P}-ico-badge-heat.svg`} badgeInset="-53.13% -44.62%" badge="Direct from heating system" />

        {/* foto com o aviso embaixo; informações ao lado */}
        <div className="flex min-h-px w-full flex-[1_0_0] items-center gap-[60px]">
          <div className="relative flex aspect-square h-full shrink-0 flex-col items-start justify-end gap-[40px] px-[30px] py-[40px]">
            <img alt="" src={`${A}/${P}-foto.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
            <div className="relative flex w-full shrink-0 items-start justify-center gap-[40px] rounded-[32px] px-[30px] py-[40px]" style={{ background: CARD_BG, ...edge(2) }}>
              <Pic src={`${P}-ico-alerta.svg`} size={80} inset="-46.44% -53.13%" />
              <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
                <p className="h-[34px] w-full shrink-0 text-[56px]" style={trim}>Caution: Hot Water</p>
                <p className="w-full text-[40px]" style={trim}>Risk of burns. Keep out reach of children.</p>
              </div>
            </div>
          </div>
          <InfoColumn uvIcon={`${P}-ico-uv-led.svg`} className="h-full min-w-px flex-[1_0_0]" />
        </div>

        <Panel icon={`${P}-ico-termostato.svg`} iconInset="-10%" title="Water Temperature">
          <OptionRow>
            {TEMPS.map((x, i) => (
              <OptionTile key={x.t} on={i === 1} value={x.t} label={x.label} icon={<Pic src={`${P}-ico-hot-0${i + 1}.svg`} size={100} inset="-6% 0" />} />
            ))}
          </OptionRow>
        </Panel>

        <VolumePanel p={P} />
        <NavRow p={P} />
      </div>
    </Screen>
  );
}
