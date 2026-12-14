import Screen from "./Screen";
import { A, ATIVO, AZUL, DrinkTile, InfoItem, ScreenHeader, Sep, StatusCard, TileRow, trim } from "./parts";

// Tela inicial do painel Platinum. Três versões: "basic" (Standard, 6 bebidas), "spark" (com gás, 7) e "full" (com gás e hidrogênio, 8).
export type HomeVariant = "basic" | "spark" | "full";
type Drink = "natural" | "cold" | "sparkling" | "hydrogen" | "milk" | "tea" | "coffee" | "hot";
const NAME: Record<Drink, string> = { natural: "Natural", cold: "Cold", sparkling: "Sparkling", hydrogen: "Hydrogen", milk: "Milk", tea: "Tea", coffee: "Coffee", hot: "Hot" };
const ROWS: Record<HomeVariant, Drink[][]> = {
  basic: [["natural", "cold", "milk"], ["tea", "coffee", "hot"]],
  spark: [["natural", "cold", "sparkling"], ["milk", "tea", "coffee", "hot"]],
  full: [["natural", "cold", "sparkling", "hydrogen"], ["milk", "tea", "coffee", "hot"]],
};
const LABEL: Record<HomeVariant, string> = { basic: "Home · Standard", spark: "Home · SPARK", full: "Home · SPARK H₂" };

export default function HomeScreen({ variant = "full" }: { variant?: HomeVariant }) {
  return (
    <Screen label={`Tela do painel Platinum — ${LABEL[variant]}`}>
      <div className="flex min-h-px w-full flex-[1_0_0] flex-col items-center gap-[120px]">
        <ScreenHeader />

        {/* título e frase; a gota fica atrás, com mistura "clarear" */}
        <div className="relative isolate flex h-[1067px] w-full shrink-0 flex-col items-start gap-[63px] py-[100px]">
          <div className="relative z-[3] shrink-0 whitespace-nowrap text-[120px]" style={{ ...trim, color: AZUL }}>
            <p className="text-pretty">PURE WATER.</p>
            <p className="text-pretty">FULL LIFE.</p>
          </div>
          <p className="relative z-[2] w-[770px] shrink-0 text-pretty font-sans text-[80px]" style={trim}>Global Smart Water Platform</p>
          <div className="absolute left-[calc(50%+0.25px)] top-[calc(50%+1px)] z-[1] h-[1149px] w-[2340px] -translate-x-1/2 -translate-y-1/2 mix-blend-lighten">
            <img alt="" src={`${A}/drop.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
          </div>
        </div>

        {/* bebidas: as linhas dividem a altura que sobra */}
        <div className="relative flex min-h-px w-full flex-[1_0_0] flex-col flex-wrap items-center justify-center gap-[40px]">
          {ROWS[variant].map((row, i) => (
            <TileRow key={i}>
              {row.map((d) => (
                <DrinkTile key={d} photo={d} label={NAME[d]} />
              ))}
            </TileRow>
          ))}
        </div>

        <div className="relative flex w-full shrink-0 items-center justify-center gap-[80px]">
          <InfoItem icon="ph" inset="-8.57% 0" label="pH" value="9.0" unit="+" sub="ALKALINE WATER" />
          <Sep />
          <InfoItem icon="tds-in" inset="-8.57%" label="TDS IN" value="500" unit="ppm" sub="INLET WATER" />
          <Sep />
          <InfoItem icon="tds-out" inset="-8.57%" label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" />
          <Sep />
          <InfoItem icon="uv-led" inset="-8.57%" label="UV LED" sub="ON" />
        </div>

        <div className="relative flex w-full shrink-0 flex-wrap content-center items-center justify-center gap-[40px]">
          <StatusCard icon="thermostat" inset="-7.22%" top="COLD WATER" value={<><span className="text-[56px]" style={trim}>5</span><span className="text-[48px]" style={trim}>ºC</span></>} />
          <StatusCard icon="system-status" inset="-7.22%" top="System Status" value={<span style={{ ...trim, color: ATIVO }}>Operating</span>} />
          <StatusCard icon="maintenance" inset="-7.22% -8.11%" value={<span style={trim}>Maintenance</span>} />
          <StatusCard icon="water-quality" inset="-7.22%" value={<span style={trim}>Water Quality</span>} />
          <StatusCard icon="child-lock" inset="-7.22% -2.22%" top="Child Lock" value={<span style={trim}>Disabled</span>} />
        </div>
      </div>
    </Screen>
  );
}
