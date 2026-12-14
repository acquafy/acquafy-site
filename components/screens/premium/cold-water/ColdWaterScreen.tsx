import Screen from "../Screen";
import { A, RADIAL, ScreenHeader, Sep, trim } from "../parts";
import { CARD_BG, InfoColumn, NavRow, Panel, Pic, TitleRow, VolumePanel, edge } from "../water-panel/parts";

// Tela Cold Water do painel Platinum (Figma "TELAS - ACQUAFY PREMIUM", nó 4274:28124).
const P = "cold-water";

/** Botão quadrado de menos/mais da temperatura. */
function StepButton({ icon, inset }: { icon: string; inset: string }) {
  return (
    <div className="relative flex size-[140px] shrink-0 flex-col items-center justify-center rounded-[32px] p-[30px]" style={{ background: RADIAL, ...edge(2) }}>
      <Pic src={icon} size={80} inset={inset} />
    </div>
  );
}

export default function ColdWaterScreen() {
  return (
    <Screen label="Tela do painel Platinum — Cold Water">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />
        <TitleRow title="Cold Water" sub="Refreshing purity at the ideal temperature" badgeIcon={`${P}-ico-badge-snowflake.svg`} badgeInset="-50% -43.33%" badge="Direct from refrigeration" />

        {/* foto (maior que a faixa, como no Figma) com a temperatura atual embaixo; informações ao lado */}
        <div className="flex min-h-px w-full flex-[1_0_0] items-center justify-center gap-[60px]">
          <div className="relative flex aspect-square min-w-px flex-[1_0_0] flex-col items-start justify-end gap-[40px] px-[30px] py-[40px]">
            <img alt="" src={`${A}/${P}-foto.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
            <div className="relative flex w-full shrink-0 items-center gap-[40px] rounded-[32px] px-[30px] py-[40px]" style={{ background: CARD_BG, ...edge(2) }}>
              <Pic src={`${P}-ico-snowflake.svg`} size={80} inset="-53.13% -46.46%" />
              <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
                <p className="w-full text-[40px]" style={trim}>Current Temperature</p>
                <p className="w-full text-[64px]" style={trim}>5ºC</p>
              </div>
              <Sep />
              <p className="shrink-0 whitespace-nowrap text-pretty text-[40px]" style={trim}>Always cold and pure</p>
            </div>
          </div>
          <InfoColumn uvIcon={`${P}-ico-uv-led.svg`} className="h-full shrink-0" />
        </div>

        {/* temperatura: menos, valor, mais | Cooling Control */}
        <Panel icon={`${P}-ico-termostato.svg`} iconInset="-10%" title="Water Temperature">
          <div className="flex w-full shrink-0 items-center gap-[40px]">
            <StepButton icon={`${P}-ico-menos.svg`} inset="0 -5%" />
            <div className="flex min-w-px flex-[1_0_0] flex-col items-center justify-center rounded-[32px] p-[30px]" style={{ background: RADIAL, ...edge(2) }}>
              <div className="flex min-h-[80px] shrink-0 flex-col justify-center text-center text-[72px]">
                <p className="whitespace-nowrap text-pretty" style={trim}>5ºC</p>
              </div>
            </div>
            <StepButton icon={`${P}-ico-mais.svg`} inset="-5%" />
            <div className="relative min-h-[5px] w-0 shrink-0 self-stretch">
              <div className="absolute" style={{ inset: "-0.39% -1px" }}>
                <img alt="" src={`${A}/${P}-ico-linha.svg`} className="block size-full max-w-none" />
              </div>
            </div>
            <div className="flex min-w-px flex-[1_0_0] flex-col items-center justify-center gap-[60px]">
              <div className="flex w-full shrink-0 items-center gap-[40px]">
                <p className="min-w-px flex-[1_0_0] text-pretty text-[48px]" style={trim}>Cooling Control</p>
                <div className="relative flex shrink-0 items-center gap-[40px] rounded-full p-[15px]" style={{ background: RADIAL, ...edge(4, true) }}>
                  <p className="min-w-[150px] shrink-0 whitespace-nowrap text-pretty text-center text-[56px]" style={trim}>ON</p>
                  <Pic src={`${P}-ico-ellipse.svg`} size={90} inset="-44.44%" />
                </div>
              </div>
              <p className="w-full shrink-0 text-pretty text-center text-[40px]" style={trim}>Keeps the water at the ideal temperature for you</p>
            </div>
          </div>
        </Panel>

        <VolumePanel p={P} />
        <NavRow p={P} />
      </div>
    </Screen>
  );
}
