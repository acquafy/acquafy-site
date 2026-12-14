import Screen from "../Screen";
import { ATIVO, AZUL, InfoItem, ScreenHeader, trim } from "../parts";
import { CupIcon, InfoPlus, NavRow, OptionPanel, OptionTile, PhotoBlock, Pic, ReadoutCard } from "../water-select/parts";

// Tela "Hydrogen Water" do painel Platinum (Figma 4274:28182). Só apresentação: Back/Confirm e as opções
// (volume 500 ml e concentração 300 ml em destaque) aparecem como no design, sem lógica.
const P = "hydrogen-water";
const CONC = [
  { icon: "hidro-01", label: "150 ml", sub: "Small Cup", selected: false },
  { icon: "hidro-02", label: "300 ml", sub: "Medium Cup", selected: true },
  { icon: "hidro-03", label: "500 ml", sub: "Large Cup", selected: false },
];
const VOL = [
  { label: "150 ml", sub: "Small Cup", selected: false },
  { label: "300 ml", sub: "Medium Cup", selected: false },
  { label: "500 ml", sub: "Large Cup", selected: true },
  { label: "1000 ml", sub: "Bottle / Jug", selected: false },
];

export default function HydrogenWaterScreen() {
  return (
    <Screen label="Tela do painel Platinum — Hydrogen Water">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        <div className="flex w-full shrink-0 flex-col items-start justify-center gap-[80px]">
          <div className="flex w-full shrink-0 flex-col items-start gap-[20px] text-pretty">
            <p className="w-full text-[64px]" style={trim}>Hydrogen Water</p>
            <p className="w-full text-[40px]" style={{ ...trim, color: AZUL }}>Purified and hydrogen-enriched water</p>
          </div>
          <div className="flex w-full shrink-0 items-center gap-[40px]">
            <ReadoutCard icon={`${P}-ico-batimentos.svg`} inset="-5.56% -7.22%" label="ORP">
              <p className="text-[56px]" style={trim}>-350</p>
              <p className="text-[48px]" style={trim}>mV</p>
            </ReadoutCard>
            <ReadoutCard icon={`${P}-ico-termostato.svg`} inset="-7.22%" label="Temperature">
              <p className="text-[56px]" style={trim}>8</p>
              <p className="text-[48px]" style={trim}>ºC</p>
            </ReadoutCard>
            <ReadoutCard icon={`${P}-ico-load-check.svg`} inset="-7.22% -12.78%" label="Electrolysis Cycle">
              <p className="whitespace-nowrap text-center text-[56px]" style={{ ...trim, color: ATIVO }}>OK</p>
            </ReadoutCard>
          </div>
        </div>

        <div className="flex min-h-px w-full flex-[1_0_0] items-center justify-center gap-[60px]">
          <PhotoBlock src={`${P}-foto.webp`} className="h-full shrink-0">
            <div className="flex w-full shrink-0 flex-col items-start justify-end">
              <p className="w-full shrink-0 text-pretty text-[48px]" style={trim}>Purity, lightness and active hydrogen for superior hydration.</p>
            </div>
          </PhotoBlock>
          <div className="flex min-w-px flex-[1_0_0] flex-col items-start justify-center gap-[80px]">
            <InfoItem icon="ph" inset="-8.57% 0" label="pH" value="9.0" unit="+" sub="ALKALINE WATER" />
            <InfoItem icon="tds-in" inset="-8.57%" label="TDS IN" value="500" unit="ppm" sub="INLET WATER" />
            <InfoItem icon="tds-out" inset="-8.57%" label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" />
            <InfoPlus icon={`${P}-ico-uv-led.svg`} label="UV LED" value="OK" />
            <InfoPlus
              icon={`${P}-ico-hidrogenio.svg`}
              label={<><span>H</span><span className="text-[20.64px]">t</span> Generator</>}
              value="Active"
              valueColor={ATIVO}
            />
          </div>
        </div>

        <OptionPanel icon={<Pic src={`${P}-ico-waves.svg`} size={60} inset="-6.67%" />} title="Select the volume">
          {VOL.map((v, i) => (
            <OptionTile key={v.label} gap={40} label={v.label} sub={v.sub} selected={v.selected} icon={<CupIcon src={`${P}-vol-${i + 1}.webp`} />} />
          ))}
        </OptionPanel>

        <OptionPanel icon={<Pic src={`${P}-ico-hidrogenio-titulo.svg`} size={60} inset="-10%" />} title="Hydrogen Concentration">
          {CONC.map((c) => (
            <OptionTile key={c.label} gap={40} label={c.label} sub={c.sub} selected={c.selected} icon={<Pic src={`${P}-ico-${c.icon}.svg`} size={100} inset="-6.5%" />} />
          ))}
        </OptionPanel>

        <NavRow back={`${P}-ico-arrow-left.svg`} confirm={`${P}-ico-checkin-stroke.svg`} />
      </div>
    </Screen>
  );
}
