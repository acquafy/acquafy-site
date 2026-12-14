import { CLOSING, FILTERS, FOOTER, GLOBAL, HIGHLIGHTS, LINES, MEDIA, PARTNERS, STEPS, VOICE, WATER } from "@/lib/home-v2";
import Icon, { FlagBR } from "./Icon";
import Slot from "./Slot";
import A from "./A";
import FooterCol from "./FooterCol";
import { getT } from "@/lib/i18n-server";

// Blocos da Home V2, na ordem da referência (SITE NEW V2\IMAGENS BASE\HOME.jpeg).

import { wrap } from "./wrap";
export { wrap };
const card = "overflow-hidden rounded-[16px] border border-v-line bg-white";
const h2 = "font-heavy text-[clamp(24px,2.2vw,34px)] leading-[1.15] text-v-ink";
const lead = "mt-[8px] text-[15px] leading-[22px] text-v-text";
const btnBlue = "inline-flex whitespace-nowrap items-center gap-[8px] rounded-[8px] bg-azul px-[18px] py-[11px] font-heavy text-[14px] text-white transition-colors hover:bg-azul-hover press";
const btnLine = "inline-flex whitespace-nowrap items-center gap-[8px] rounded-[8px] border border-v-line bg-white px-[18px] py-[10px] font-heavy text-[14px] text-v-ink transition-colors hover:border-azul hover:text-azul press";
const Arrow = () => <Icon name="arrow" size={16} stroke={2} />;
const Accent = ({ text, accent }: { text: string; accent: string }) => {
  const [a, b] = text.split(accent);
  return (
    <>
      {a}
      <span className="text-azul">{accent}</span>
      {b}
    </>
  );
};

/* ── Faixa de destaques ─────────────────────────────────────────────── */
export async function Highlights() {
  const T = await getT();
  return (
    <section aria-label={T("Destaques")} className="border-b border-v-line bg-white">
      <ul className={`${wrap} grid gap-[20px] py-[24px] sm:grid-cols-2 lg:grid-cols-4`}>
        {T(HIGHLIGHTS).map((h) => (
          <li key={h.title} className="flex items-center gap-[14px]">
            <span className="grid size-[44px] shrink-0 place-items-center text-azul"><Icon name={h.icon} size={30} stroke={1.4} /></span>
            <span>
              <span className="block font-heavy text-[15px] leading-[20px] text-v-ink">{h.title}</span>
              <span className="block text-[13px] leading-[18px] text-v-muted">{h.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Linhas ─────────────────────────────────────────────────────────── */
export async function Lines() {
  const T = await getT();
  const L = T(LINES);
  return (
    <section aria-labelledby="v-lines" className="relative mt-[clamp(8px,1vw,16px)] overflow-hidden bg-[linear-gradient(180deg,#f3f8ff_0%,#ffffff_60%,#eef5ff_100%)] py-[clamp(32px,4vw,56px)]">
      <div className={wrap}>
        <header className="text-center">
          <p className="flex items-center justify-center gap-[16px] font-heavy text-[13px] uppercase tracking-[0.3em] text-v-ink">
            <span aria-hidden className="h-px w-[clamp(32px,5vw,72px)] bg-azul/50" />
            {L.eyebrow}
            <span aria-hidden className="h-px w-[clamp(32px,5vw,72px)] bg-azul/50" />
          </p>
          <h2 id="v-lines" className="mt-[10px] font-heavy text-[clamp(28px,3vw,44px)] leading-[1.15] text-v-ink"><Accent text={L.title} accent={L.accent} /></h2>
          <p className="mx-auto mt-[8px] max-w-[760px] text-[clamp(14px,1.1vw,17px)] leading-[1.5] text-v-text">{L.text}</p>
        </header>

        <ul className="mt-[clamp(20px,2.4vw,32px)] grid gap-[clamp(12px,1.4vw,20px)] lg:grid-cols-3">
          {L.lines.map((l) => (
            <li key={l.name} className="relative grid min-h-[300px] grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] overflow-hidden rounded-[16px] border border-white bg-white shadow-[0_10px_30px_rgba(11,29,74,.08)]">
              <Slot src={l.img} label={T("Ambiente Neo {name}").replace("{name}", l.name)} className="absolute inset-0 size-full" />
              <div className="relative flex flex-col p-[clamp(18px,1.8vw,28px)]">
                <h3 className="whitespace-nowrap font-heavy text-[clamp(22px,1.8vw,28px)] leading-[1.15] text-v-ink">Neo <span className="text-azul">{l.name}</span></h3>
                <span aria-hidden className="mt-[8px] block h-[3px] w-[36px] rounded-full bg-azul" />
                <p className="mt-[12px] text-[clamp(14px,1.1vw,16px)] leading-[1.4] text-v-ink">{l.text}</p>
                <ul className="mt-[14px] flex flex-col gap-[8px]">
                  {l.items.map((it) => (
                    <li key={it.text} className="flex items-center gap-[10px] text-[13px] leading-[18px] text-v-ink">
                      <span className="text-azul"><Icon name={it.icon} size={20} stroke={1.5} /></span>
                      {it.text}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-[20px]">
                  <A href={l.href} className={btnBlue}>
                    {L.cta}
                    <Arrow />
                  </A>
                </div>
              </div>
              <div className="relative py-[14px] pr-[10px]">
                <img alt={`Neo ${l.name}`} src={l.product} loading="lazy" className="size-full object-contain object-bottom" />
              </div>
            </li>
          ))}
        </ul>

        <ul className="mt-[clamp(20px,2.4vw,32px)] grid gap-y-[16px] sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-v-line">
          {L.highlights.map((h) => (
            <li key={h.title} className="flex items-center gap-[14px] lg:justify-center lg:px-[16px]">
              <span className="text-azul"><Icon name={h.icon} size={34} stroke={1.3} /></span>
              <span>
                <span className="block font-heavy text-[16px] leading-[22px] text-v-ink">{h.title}</span>
                <span className="block text-[13px] leading-[18px] text-v-text">{h.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Comando de voz ─────────────────────────────────────────────────── */
export async function Voice() {
  const T = await getT();
  const v = T(VOICE);
  return (
    <section aria-labelledby="v-voice" className={`${wrap} pt-[clamp(16px,2vw,24px)]`}>
      <div className={`${card} relative grid min-h-[300px] bg-[linear-gradient(90deg,#f3f7fd_0%,#ffffff_45%,#eef4fd_100%)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,0.8fr)]`}>
        <div className="relative min-h-[220px]">
          <Slot src={v.person} label={T("Pessoa falando com o purificador")} className="absolute inset-0 size-full" />
          {/* ondas de voz + microfone */}
          <div className="absolute right-[8%] top-1/2 flex -translate-y-1/2 items-center gap-[10px]">
            <span aria-hidden className="flex items-center gap-[3px] text-azul/60">
              {[6, 12, 20, 12, 26, 16, 8].map((h, k) => <span key={k} className="w-[3px] rounded-full bg-current" style={{ height: h }} />)}
            </span>
            <span className="grid size-[52px] place-items-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#5b8cff,#0233c3)] text-white shadow-[0_0_0_8px_rgba(2,51,195,.12),0_10px_24px_rgba(2,51,195,.35)]">
              <Icon name="mic" size={24} stroke={1.8} />
            </span>
            <span aria-hidden className="flex items-center gap-[3px] text-azul/60">
              {[8, 16, 26, 12, 20, 12, 6].map((h, k) => <span key={k} className="w-[3px] rounded-full bg-current" style={{ height: h }} />)}
            </span>
          </div>
        </div>
        <div className="relative flex flex-col justify-center p-[clamp(20px,2.4vw,36px)]">
          <p className="flex flex-wrap items-center gap-[10px] font-heavy text-[14px] text-azul">
            {v.eyebrow}
            <span className="rounded-full bg-[#fff3d6] px-[10px] py-[2px] text-[12px] text-[#8a5a00]">{v.status}</span>
          </p>
          <h2 id="v-voice" className={`${h2} mt-[6px]`}>{v.title}</h2>
          <p className={lead}>{v.text}</p>
          <p className="mt-[20px] w-fit rounded-[12px] border-2 border-azul/70 bg-white px-[18px] py-[10px] font-heavy text-[16px] leading-[22px] text-azul">{v.quote}</p>
        </div>
        <div className="relative flex min-h-[240px] flex-col">
          <img alt={T("Purificador Acquafy")} src={v.product} loading="lazy" className="min-h-0 flex-1 object-contain object-right-bottom p-[16px]" />
          <A href={v.link.href} className="absolute bottom-[16px] right-[16px] inline-flex items-center gap-[6px] rounded-[8px] border border-v-line bg-white px-[12px] py-[7px] font-heavy text-[12px] text-v-ink hover:border-azul hover:text-azul">
            <Icon name="play" size={12} stroke={2} />
            {v.link.label}
          </A>
        </div>
      </div>
    </section>
  );
}

/* ── Passos ─────────────────────────────────────────────────────────── */
export async function Steps() {
  const T = await getT();
  const s = T(STEPS);
  return (
    <section aria-labelledby="v-steps" className="mt-[clamp(16px,2vw,24px)] bg-[linear-gradient(180deg,#f6f9fe_0%,#ffffff_100%)]">
      <div className={`${wrap} grid items-center gap-[24px] py-[clamp(24px,3vw,40px)] lg:grid-cols-[minmax(0,1fr)_260px]`}>
        <div>
          <h2 id="v-steps" className={h2}>{s.title}</h2>
          <p className={`${lead} max-w-[440px]`}>{s.text}</p>
          <ol className="mt-[28px] grid grid-cols-2 gap-x-[12px] gap-y-[24px] sm:grid-cols-3 lg:grid-cols-5">
            {s.steps.map((st, k) => (
              <li key={st.text} className="relative flex flex-col items-center text-center">
                <span className="grid size-[52px] place-items-center text-azul"><Icon name={st.icon} size={36} stroke={1.3} /></span>
                <span className="mt-[8px] max-w-[150px] text-[13px] leading-[18px] text-v-ink">
                  <span className="font-heavy text-azul">{k + 1}. </span>
                  {st.text}
                </span>
                {k < s.steps.length - 1 && <span aria-hidden className="absolute left-[calc(50%+40px)] right-[calc(-50%+40px)] top-[26px] hidden border-t-2 border-dotted border-azul/40 lg:block" />}
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col items-center gap-[16px]">
          <img alt={T("App Acquafy no celular")} src={s.img} loading="lazy" className="h-[240px] object-contain" />
          <A href={s.cta.href} className={btnLine}>
            {s.cta.label}
            <Arrow />
          </A>
        </div>
      </div>
    </section>
  );
}

/* ── Tipos de água ──────────────────────────────────────────────────── */
export async function Water() {
  const T = await getT();
  const w = T(WATER);
  return (
    <section aria-labelledby="v-water" className={`${wrap} pt-[clamp(8px,1vw,16px)]`}>
      <h2 id="v-water" className={h2}><Accent text={w.title} accent={w.accent} /></h2>
      <p className={lead}>{w.text}</p>
      <ul className="mt-[20px] grid grid-cols-2 gap-[10px] sm:grid-cols-4 lg:grid-cols-8">
        {w.items.map((it) => (
          <li key={it.main} className="flex flex-col items-center rounded-[12px] border border-v-line bg-[linear-gradient(180deg,#ffffff_0%,#f3f7fd_100%)] px-[8px] pb-[14px] pt-[16px] text-center">
            <span className="relative block size-[64px] overflow-hidden rounded-full">
              <img alt="" src={it.crop.image} loading="lazy" className="absolute max-w-none" style={{ width: it.crop.width, left: it.crop.left, top: it.crop.top }} />
            </span>
            <span className="mt-[10px] font-heavy text-[15px] leading-[20px] text-v-ink">{it.main}</span>
            <span className="text-[12px] leading-[16px] text-v-muted">{it.sub}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ── Filtragem ──────────────────────────────────────────────────────── */
export async function Filters() {
  const T = await getT();
  const f = T(FILTERS);
  return (
    <section aria-labelledby="v-filters" className={`${wrap} pt-[clamp(16px,2vw,24px)]`}>
      <div className={`${card} grid bg-[linear-gradient(90deg,#e8f1fd_0%,#f6f9fe_55%,#ffffff_100%)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}>
        <div className="relative min-h-[220px]">
          <Slot src={f.img} label={T("Filtros sobre a água")} className="absolute inset-0 size-full" fit="contain" />
        </div>
        <div className="p-[clamp(20px,2.4vw,36px)]">
          <h2 id="v-filters" className={h2}>{f.title}</h2>
          <p className={lead}>{f.text}</p>
          <ul className="mt-[20px] grid grid-cols-2 gap-[16px] sm:grid-cols-4">
            {f.items.map((it) => (
              <li key={it.text} className="flex flex-col items-center text-center">
                <span className="grid size-[40px] place-items-center text-azul"><Icon name={it.icon} size={26} stroke={1.4} /></span>
                <span className="mt-[6px] text-[13px] leading-[18px] text-v-text">{it.text}</span>
              </li>
            ))}
          </ul>
          <A href={f.cta.href} className={`${btnLine} mt-[20px]`}>
            {f.cta.label}
            <Arrow />
          </A>
        </div>
      </div>
    </section>
  );
}

/* ── Corporate Media ────────────────────────────────────────────────── */
export async function Media() {
  const T = await getT();
  const m = T(MEDIA);
  return (
    <section aria-labelledby="v-media" className={`${wrap} pt-[clamp(16px,2vw,24px)]`}>
      <div className={`${card} grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}>
        <div className="relative min-h-[260px] overflow-hidden">
          <Slot src={m.img} label={T("Totem Acquafy Media em um saguão")} className="absolute inset-0 size-full" />
          <img alt="Acquafy Media" src={m.product} loading="lazy" className="absolute inset-y-[6%] left-[14%] h-[88%] w-auto object-contain" />
        </div>
        <div className="p-[clamp(20px,2.4vw,36px)]">
          <h2 id="v-media" className={h2}>{m.title} <span className="text-azul">{m.accent}</span></h2>
          <p className={lead}>{m.text}</p>
          <ul className="mt-[20px] grid grid-cols-2 gap-[16px] sm:grid-cols-4">
            {m.items.map((it) => (
              <li key={it.text} className="flex flex-col items-center text-center">
                <span className="grid size-[40px] place-items-center text-azul"><Icon name={it.icon} size={26} stroke={1.4} /></span>
                <span className="mt-[6px] text-[13px] leading-[18px] text-v-text">{it.text}</span>
              </li>
            ))}
          </ul>
          <div className="mt-[24px] flex flex-wrap gap-[12px]">
            <A href={m.primary.href} className={btnBlue}>{m.primary.label}<Arrow /></A>
            <A href={m.secondary.href} className={btnLine}>{m.secondary.label}</A>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Rede global ────────────────────────────────────────────────────── */
export async function Global() {
  const T = await getT();
  const g = T(GLOBAL);
  return (
    <section aria-labelledby="v-global" className={`${wrap} pt-[clamp(16px,2vw,24px)]`}>
      <div className={`${card} grid items-center bg-[linear-gradient(90deg,#eef4fd_0%,#ffffff_100%)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_auto]`}>
        <div className="relative min-h-[140px] self-stretch bg-[linear-gradient(90deg,#0b1d4a_0%,#1b3f9c_70%,#eef4fd_100%)]">
          <Slot src={g.img} label={T("Globo com a rede Acquafy")} className="absolute inset-0 size-full opacity-80 mix-blend-screen" />
        </div>
        <div className="p-[clamp(20px,2.2vw,32px)]">
          <h2 id="v-global" className={h2}>{g.title}</h2>
          <p className={`${lead} max-w-[420px]`}>{g.text}</p>
        </div>
        <ul className="flex divide-x divide-v-line px-[clamp(20px,2.2vw,32px)] pb-[20px] lg:pb-0">
          {g.stats.map((s) => (
            <li key={s.label} className="flex flex-col items-center px-[clamp(14px,1.6vw,24px)] text-center">
              <span className="text-azul"><Icon name={s.icon} size={26} stroke={1.4} /></span>
              <span className="mt-[4px] font-heavy text-[20px] leading-[24px] text-v-ink">{s.value}</span>
              <span className="text-[13px] leading-[18px] text-v-muted">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── Parceiros ──────────────────────────────────────────────────────── */
export async function Partners() {
  const T = await getT();
  const p = T(PARTNERS);
  return (
    <section aria-labelledby="v-partners" className={`${wrap} pt-[clamp(16px,2vw,24px)]`}>
      <div className={`${card} flex flex-col gap-[20px] p-[clamp(20px,2.2vw,32px)] lg:flex-row lg:items-center`}>
        <div className="lg:w-[34%]">
          <h2 id="v-partners" className="font-heavy text-[clamp(20px,1.7vw,26px)] leading-[1.2] text-v-ink">{p.title} <span className="text-azul">{p.accent}</span></h2>
          <p className="mt-[6px] text-[14px] leading-[20px] text-v-text">{p.text}</p>
        </div>
        <ul className="grid flex-1 grid-cols-1 gap-[16px] sm:grid-cols-3">
          {p.items.map((it) => (
            <li key={it.title} className="flex items-center gap-[12px]">
              <span className="text-azul"><Icon name={it.icon} size={28} stroke={1.4} /></span>
              <span>
                <span className="block font-heavy text-[14px] leading-[20px] text-v-ink">{it.title}</span>
                <span className="block text-[13px] leading-[18px] text-v-muted">{it.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <A href={p.cta.href} className={`${btnBlue} shrink-0`}>{p.cta.label}<Arrow /></A>
      </div>
    </section>
  );
}

/* ── Fecho ──────────────────────────────────────────────────────────── */
export async function Closing() {
  const T = await getT();
  const c = T(CLOSING);
  return (
    <section aria-labelledby="v-closing" className="mt-[clamp(24px,3vw,40px)] bg-[linear-gradient(90deg,#e3eefc_0%,#f6f9fe_40%,#e3eefc_100%)]">
      <div className={`${wrap} flex flex-col items-start gap-[20px] py-[clamp(24px,3vw,36px)] md:flex-row md:items-center md:justify-between`}>
        <h2 id="v-closing" className="max-w-[560px] font-heavy text-[clamp(22px,2vw,30px)] leading-[1.2] text-v-ink">{c.title}</h2>
        <div className="flex flex-wrap gap-[12px]">
          <A href={c.secondary.href} className={btnLine}>{c.secondary.label}</A>
          <A href={c.primary.href} className={btnBlue}>{c.primary.label}<Arrow /></A>
        </div>
      </div>
    </section>
  );
}

/* ── Rodapé (padrão do site atual) ─────────────────────────────────── */
export async function Footer() {
  const T = await getT();
  const f = T(FOOTER);
  return (
    <footer className="bg-[linear-gradient(180deg,#fafbff_0%,#e8f1f8_100%)] pt-[40px]">
      {/* logo + descrição + grupo, e as três colunas de links */}
      <div className={`${wrap} grid gap-[32px] md:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]`}>
        <div className="flex flex-col gap-[18px] max-md:items-center max-md:text-center">
          <a href="/" className="w-[158px]">
            <img loading="lazy" alt="Acquafy" src="/site/footer/logo-b.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
          </a>
          <p className="-mt-[6px] font-heavy text-[14px] uppercase tracking-[0.18em] text-azul">{f.signature}</p>
          <p className="text-[16px] leading-[25px] text-[#333]">{f.desc}</p>
          <p className="text-[14px] leading-[20px] text-[#333]">
            {f.group.prefix} <b>{f.group.brand}</b> · {f.group.middle}{" "}
            <A href={f.group.href} target="_blank" rel="noreferrer" className="font-heavy hover:underline">{f.group.linkLabel}</A>
          </p>
        </div>
        {f.cols.map((c, k) => (
          <FooterCol key={c.title} title={c.title}>
            <ul className="flex flex-col gap-[20px]">
              {c.links.map((l) => (
                <li key={l.label}><A href={l.href} className="font-heavy text-[14px] leading-[17px] text-[#2a2a2b] transition-colors hover:text-azul">{l.label}</A></li>
              ))}
            </ul>
            {k === f.cols.length - 1 && (
              <A href={f.partner.href} className="inline-flex h-[40px] w-fit items-center gap-[10px] rounded-[8px] bg-azul px-[20px] font-heavy text-[14px] text-white hover:bg-azul-hover">
                <img loading="lazy" alt="" src="/site/footer/icon-partner-b.svg" className="size-[16px]" />
                {f.partner.label}
              </A>
            )}
          </FooterCol>
        ))}
      </div>

      {/* números */}
      <div className={`${wrap} mt-[40px]`}>
        {/* celular: 4 blocos brancos em 2 × 2, ícone em cima do texto; a partir de 640 px, um painel só */}
        <ul className="grid grid-cols-2 gap-[10px] sm:rounded-[20px] sm:bg-white sm:py-[10px] lg:grid-cols-4">
          {f.stats.map((s) => (
            <li key={s.main} className="flex flex-col items-start gap-[10px] rounded-[16px] bg-white p-[14px] sm:flex-row sm:items-center sm:gap-[20px] sm:rounded-none sm:bg-transparent sm:px-[20px] sm:py-[10px]">
              <img loading="lazy" alt="" src={s.icon} className="size-[40px] shrink-0 object-contain" />
              <span>
                <span className="block text-[14px] leading-[20px] text-[#07235c] sm:text-[16px]">{s.sub}</span>
                <span className="mt-[5px] block font-heavy text-[16px] leading-[22px] text-azul sm:text-[18px]">{s.main}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* fundação, plataforma, redes e idioma */}
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-[14px_20px] py-[24px] max-sm:flex-col max-sm:justify-center`}>
        <p className="flex items-center gap-[20px] font-heavy text-[16px] leading-[20px] text-[#1f2e91]">
          <img loading="lazy" alt={T("EUA")} src="/site/footer/flag-usa.svg" className="size-[40px]" />
          {f.founded}
        </p>
        <p className="flex items-center gap-[20px] font-heavy text-[16px] leading-[20px] text-[#1f2e91]">
          <img loading="lazy" alt="" src="/site/footer/icon-globe-sust.svg" className="size-[40px] object-contain" />
          {f.platform}
        </p>
        <ul className="flex gap-[18px]" aria-label={T("Redes sociais")}>
          {f.social.map((s) => (
            <li key={s.label}>
              <A href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="block size-[50px] transition-opacity hover:opacity-80">
                <img loading="lazy" alt={s.label} src={s.icon} className="size-full" />
              </A>
            </li>
          ))}
        </ul>
        <span aria-disabled="true" title={T("Em breve")} className="flex w-[220px] items-center gap-[8px] rounded-[6px] border border-[#cbd0d4] p-[10px] font-heavy text-[14px] text-[#333] opacity-60">
          <FlagBR size={20} />
          <span className="flex-1">{f.language}</span>
          <Icon name="chevron" size={12} />
        </span>
      </div>

      {/* direitos e termos */}
      <div className="border-t border-[#dde5f0] bg-[#f6f9fe]">
        <div className={`${wrap} flex flex-col gap-[10px] py-[14px] text-[13px] text-[#07235c] sm:flex-row sm:items-center sm:justify-between`}>
          <p>{f.copyright}</p>
          <ul className="flex gap-[20px]">
            {f.legal.map((l) => <li key={l.label}><A href={l.href} className="hover:text-azul">{l.label}</A></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
