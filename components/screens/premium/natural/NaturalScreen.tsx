import Screen from "../Screen";
import { AZUL, BORDA, InfoItem, RADIAL, ScreenHeader, trim } from "../parts";
import { CupIcon, InfoPlus, NavRow, OptionPanel, OptionTile, PhotoBlock, Pic, RADIAL_SOLID } from "../water-select/parts";

// Tela "Natural" (água ambiente) do painel Platinum (Figma 4274:28229). Só apresentação: o volume 500 ml
// aparece em destaque e Back/Confirm como no design, sem lógica.
const P = "natural";
const VOL = [
  { label: "150 ml", sub: "Small Cup", selected: false },
  { label: "300 ml", sub: "Medium Cup", selected: false },
  { label: "500 ml", sub: "Large Cup", selected: true },
  { label: "1000 ml", sub: "Bottle / Jug", selected: false },
];

export default function NaturalScreen() {
  return (
    <Screen label="Tela do painel Platinum — Natural">
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        <div className="flex w-full shrink-0 items-center gap-[40px]">
          <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
            <p className="w-full text-[64px]" style={trim}>Ambient Water</p>
            <p className="w-full text-[40px]" style={{ ...trim, color: AZUL }}>Pure water at ambient temperature</p>
          </div>
          <div className="flex shrink-0 items-center self-stretch">
            <div
              className="flex shrink-0 items-center gap-[40px] rounded-[32px] border-2 border-solid px-[30px] py-[40px]"
              style={{ borderColor: BORDA, background: RADIAL_SOLID }}
            >
              <Pic src={`${P}-ico-gota.svg`} size={80} inset="-50%" />
              <p className="shrink-0 whitespace-nowrap text-pretty text-[48px]" style={trim}>Direct, pure and refreshing</p>
            </div>
          </div>
        </div>

        <div className="flex min-h-px w-full flex-[1_0_0] items-center justify-center gap-[60px]">
          <PhotoBlock src={`${P}-foto.webp`} className="min-w-px flex-[1_0_0]">
            <div
              className="relative flex w-full shrink-0 items-start justify-center gap-[40px] rounded-[32px] border-2 border-solid px-[30px] py-[40px]"
              style={{ borderColor: BORDA, background: RADIAL_SOLID }}
            >
              <Pic src={`${P}-ico-waves.svg`} size={80} inset="-50%" />
              <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
                <p className="h-[34px] w-full shrink-0 text-[56px]" style={trim}>Select the volume</p>
                <p className="w-full shrink-0 text-[40px]" style={trim}>and tap Confirm</p>
              </div>
            </div>
          </PhotoBlock>
          <div className="flex shrink-0 flex-col items-start justify-center gap-[80px] self-stretch">
            <InfoItem icon="ph" inset="-8.57% 0" label="pH" value="9.0" unit="+" sub="ALKALINE WATER" />
            <InfoItem icon="tds-in" inset="-8.57%" label="TDS IN" value="500" unit="ppm" sub="INLET WATER" />
            <InfoItem icon="tds-out" inset="-8.57%" label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" />
            <InfoPlus icon={`${P}-ico-uv-led.svg`} label="UV LED" value="OK" />
          </div>
        </div>

        <OptionPanel icon={<Pic src={`${P}-ico-waves-titulo.svg`} size={60} inset="-6.67%" />} title="Select the volume">
          {VOL.map((v, i) => (
            <OptionTile key={v.label} gap={60} label={v.label} sub={v.sub} selected={v.selected} icon={<CupIcon src={`${P}-vol-${i + 1}.webp`} />} />
          ))}
        </OptionPanel>

        <div
          className="relative flex w-full shrink-0 items-center gap-[60px] rounded-[32px] border-2 border-solid px-[100px] py-[80px]"
          style={{ borderColor: BORDA, background: RADIAL }}
        >
          <Pic src={`${P}-ico-agua-pura.svg`} size={166} inset="-4.25% -4.22% -3.29% -4.22%" />
          <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[40px] text-pretty">
            <p className="w-full shrink-0 text-[64px]" style={trim}>Ready to dispense</p>
            <p className="w-full shrink-0 text-[48px]" style={{ ...trim, color: AZUL }}>After confirmation, ambiente water will be dispensed in the selected volume.</p>
          </div>
        </div>

        <NavRow back={`${P}-ico-arrow-left.svg`} confirm={`${P}-ico-checkin-stroke.svg`} />
      </div>
    </Screen>
  );
}
