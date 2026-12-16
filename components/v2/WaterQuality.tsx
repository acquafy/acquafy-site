import { getT } from "@/lib/i18n-server";
import { FILTRAGEM } from "@/lib/page-filtragem";
import Icon from "./Icon";
import { wrap } from "./Sections";
import { Head, sec } from "./InfoBlocks";

// "Qualidade em cada gota": benefícios que valem para todos os filtros, água rica em hidrogênio e a escala de pH.
// Um bloco só, usado na página Filtragem e na Home (abaixo dos filtros).
const tile = "rounded-[16px] bg-[#f4f7fb]";
const dark = "bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] text-white";

export default async function WaterQuality({ intro = false }: { intro?: boolean }) {
  const T = await getT();
  const q = T(FILTRAGEM.quality);
  const ph = q.ph;
  const pos = (v: number) => `${((v - ph.marks[0]) / (ph.marks[ph.marks.length - 1] - ph.marks[0])) * 100}%`;
  return (
    <section id="qualidade" aria-labelledby="f-q" className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <Head id="f-q" title={q.title} text={intro ? q.text : undefined} />
      <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] sm:grid-cols-2 lg:grid-cols-5">
        {q.items.map((t) => (
          <li key={t.title} className={`ico-row ${tile} p-[clamp(20px,2vw,28px)]`}>
            <span className="text-azul"><Icon name={t.icon} size={32} stroke={1.3} /></span>
            <p className="mt-[14px] font-heavy text-[17px] leading-[1.3] text-v-ink">{t.title}</p>
            <p className="mt-[6px] text-[14px] leading-[1.5] text-v-text">{t.text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-[clamp(12px,1.6vw,24px)] grid gap-[clamp(12px,1.6vw,24px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        {/* ícone e título na mesma linha; os 3 pontos em faixas que dividem a altura do bloco (acompanha a escala de pH ao lado) */}
        <div className={`${dark} flex flex-col rounded-[16px] p-[clamp(24px,3vw,40px)]`}>
          <div className="flex items-center gap-[14px]">
            <span className="text-[#8fb4ff]"><Icon name="h2" size={36} stroke={1.3} /></span>
            <p className="font-heavy text-[clamp(20px,1.8vw,26px)] leading-[1.2]">{q.h2.title}</p>
          </div>
          <ul className="mt-[clamp(18px,2vw,24px)] grid flex-1 auto-rows-fr gap-[10px]">
            {q.h2.points.map((x) => (
              <li key={x} className="flex items-center gap-[12px] rounded-[12px] bg-white/10 px-[18px] py-[14px] font-heavy text-[clamp(15px,1.2vw,17px)] leading-[1.35]">
                <span className="shrink-0 text-[#8fb4ff]"><Icon name="check" size={22} /></span>{x}
              </li>
            ))}
          </ul>
        </div>
        <div className={`${tile} p-[clamp(24px,3vw,40px)]`}>
          <p className="font-heavy text-[clamp(18px,1.5vw,22px)] text-v-ink">{ph.title}</p>
          {/* régua: ácido (laranja) → neutro (verde) → alcalino (azul) */}
          <div className="relative mt-[clamp(56px,5vw,72px)]">
            {ph.refs.map((r, i) => (
              <span key={r.name} className={`absolute bottom-[calc(100%+10px)] ${r.value > ph.marks[0] ? "-translate-x-1/2" : ""} whitespace-nowrap rounded-full px-[10px] py-[3px] font-heavy text-[13px] text-white`} style={{ left: pos(r.value), background: i ? "#0233c3" : "#e0762b" }}>{r.label}</span>
            ))}
            <div className="h-[14px] rounded-full bg-[linear-gradient(90deg,#f0a04b_0%,#f3d34a_30%,#5cc27a_50%,#3aa6e0_75%,#0233c3_100%)]" />
            <div className="mt-[8px] flex justify-between text-[13px] text-v-muted">{ph.marks.map((m) => <span key={m}>{m}</span>)}</div>
            <div className="mt-[2px] flex justify-between text-[13px] font-heavy text-v-ink">{ph.zones.map((z) => <span key={z}>{z}</span>)}</div>
          </div>
          <ul className="mt-[clamp(18px,2vw,26px)] grid gap-[12px] sm:grid-cols-2">
            {ph.refs.map((r, i) => (
              <li key={r.name} className="rounded-[12px] bg-white px-[16px] py-[12px]">
                <p className="font-heavy text-[15px] text-v-ink">{r.name} <span className={i ? "text-azul" : "text-[#c65f17]"}>{r.label}</span></p>
                <p className="text-[14px] text-v-muted">{r.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
