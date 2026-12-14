import { CLOSING, ESSENTIALS_FEATURES, FILTER_LINES, FILTERS_CTA, MEDIA, PARTNERS, PREMIUM_PANEL, STATS, WAAS, type WaterChip } from "@/lib/home-more";
import { model3d } from "@/lib/models3d";
import Product3D from "./Product3D";
import PanelSlides from "./PanelSlides";

// Blocos da home com o conteúdo da home atual, encurtado, na linguagem visual da Tesla
// (cartões cinza #f4f4f4, raio 8, títulos Heavy, botões de 40). Texto e imagem ficam sempre em áreas separadas.

const blockY = "py-[clamp(12px,1.67vw,24px)]";
const h2 = "font-heavy text-[clamp(28px,2.78vw,40px)] leading-[1.2] text-t-title";
const lead = "mt-[8px] text-[14px] leading-[20px] text-t-text sm:text-[17px] sm:leading-[24px]";
const pad = "p-[clamp(24px,3.333vw,48px)]";

const Check = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="mt-[2px] shrink-0 text-azul">
    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Checks({ items, cols = 1 }: { items: string[]; cols?: 1 | 2 }) {
  return (
    <ul className={`grid gap-x-[24px] gap-y-[8px] ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
      {items.map((t) => (
        <li key={t} className="flex gap-[8px] text-[14px] leading-[20px] text-t-text">
          <Check />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Faixa de números abaixo do banner. */
export function StatsStrip() {
  return (
    <section className={`t-gutter ${blockY} pt-[clamp(24px,3.333vw,48px)]`}>
      <dl className="grid grid-cols-2 gap-y-[24px] rounded-[8px] bg-t-card px-[clamp(16px,2.22vw,32px)] py-[24px] sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-t-line">
        {STATS.map((s) => (
          <div key={s.label} className="px-[16px]">
            <dt className="font-heavy text-[20px] leading-[28px] text-t-title">{s.value}</dt>
            <dd className="text-[14px] leading-[20px] text-t-text">{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Acquafy WaaS: mídia à esquerda (pessoa + produto), texto à direita. */
export function Waas() {
  const w = WAAS;
  return (
    <section className={`t-gutter ${blockY}`}>
      <div className="grid overflow-hidden rounded-[8px] bg-t-card lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="relative min-h-[300px] overflow-hidden lg:min-h-[520px]">
          <img alt="" src={w.media.bg} loading="lazy" className="absolute inset-0 size-full object-cover" />
          {/* a foto da pessoa é cortada no lado esquerdo: encosta na borda esquerda do card */}
          <div className="absolute bottom-0 left-0 right-[6%] top-[8%] flex items-end justify-start gap-[4%]">
            <img alt="Pessoa carregando garrafas de água" src={w.media.person} loading="lazy" className="h-full min-w-0 object-contain object-left-bottom" />
            <Product3D model={model3d(w.media.product)!} fallback={w.media.product} alt="Acquafy Neo UP" align="bottom" className="mb-[6%] aspect-[3/4] h-[62%] min-w-0" imgClassName="object-contain object-bottom" />
          </div>
        </div>
        <div className={`flex min-w-0 flex-col justify-between gap-[32px] ${pad}`}>
          <div>
            <p className="text-[14px] leading-[20px] text-t-muted">{w.eyebrow}</p>
            <h2 className={`${h2} mt-[4px]`}>{w.title}</h2>
            <p className={lead}>{w.text}</p>
            <div className="mt-[24px] grid grid-cols-3 gap-[16px] sm:flex sm:gap-[40px]">
              {w.stats.map((s) => (
                <div key={s.label}>
                  <p className="font-heavy text-[20px] leading-[28px] text-t-title sm:text-[28px] sm:leading-[36px]">{s.value}</p>
                  <p className="text-[14px] leading-[20px] text-t-text">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-[24px]">
              <Checks items={w.benefits} cols={2} />
            </div>
          </div>
          <div className="flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[12px] sm:flex-row">
              <a href={w.buy.href} className="t-btn t-btn-blue flex-1 sm:w-[200px] sm:flex-none">{w.buy.label}</a>
              <a href={w.lease.href} className="t-btn t-btn-white flex-1 sm:w-[200px] sm:flex-none">{w.lease.label}</a>
            </div>
            <a href={w.more.href} className="w-fit text-[14px] text-t-text underline underline-offset-4 hover:text-t-title">{w.more.label}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Abertura de uma linha (Essentials / Premium): título, frase e tipos de água. */
export function LineIntro({ title, text, water }: { title: string; text: string; water: WaterChip[] }) {
  return (
    <section className="t-gutter pb-[8px] pt-[clamp(40px,5.56vw,80px)]">
      <h2 className={h2}>{title}</h2>
      <p className={`${lead} max-w-[72ch]`}>{text}</p>
      <ul aria-label="Tipos de água" className="mt-[20px] flex flex-wrap gap-[8px]">
        {water.map((c) => (
          <li key={c.label} className="rounded-[4px] bg-t-card px-[12px] py-[6px] text-[14px] leading-[20px]">
            <span className="font-heavy text-t-title">{c.label}</span>
            {c.note && <span className="text-t-muted"> · {c.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Três recursos da linha Essentials: imagem no alto do cartão, texto embaixo. */
export function EssentialsFeatures() {
  return (
    <section className={`t-gutter ${blockY}`}>
      <ul className="grid gap-[clamp(12px,1.67vw,24px)] md:grid-cols-3">
        {ESSENTIALS_FEATURES.map((f) => (
          <li key={f.title} className="flex flex-col overflow-hidden rounded-[8px] bg-t-card">
            <div className="flex h-[240px] items-center justify-center bg-[#e9ebef] p-[20px]">
              <img alt={f.title} src={f.img} loading="lazy" className="max-h-full max-w-full rounded-[4px] object-contain" />
            </div>
            <div className="flex flex-1 flex-col p-[24px]">
              <h3 className="font-heavy text-[20px] leading-[28px] text-t-title">{f.title}</h3>
              <p className="mt-[4px] text-[14px] leading-[20px] text-t-text">{f.text}</p>
              <div className="mt-[16px]">
                <Checks items={f.checks} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Painel da linha Premium: texto e 4 itens à esquerda, painel à direita. */
export function PremiumPanel() {
  const p = PREMIUM_PANEL;
  return (
    <section className={`t-gutter ${blockY}`}>
      <div className="grid overflow-hidden rounded-[8px] bg-t-card lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div className={`flex min-w-0 flex-col justify-between gap-[32px] ${pad}`}>
          <div>
            <h2 className={h2}>{p.title}</h2>
            <p className={lead}>{p.text}</p>
            <dl className="mt-[32px] grid gap-x-[32px] gap-y-[20px] sm:grid-cols-2">
              {p.items.map((i) => (
                <div key={i.title} className="border-l-2 border-azul pl-[12px]">
                  <dt className="font-heavy text-[17px] leading-[24px] text-t-title">{i.title}</dt>
                  <dd className="text-[14px] leading-[20px] text-t-text">{i.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <a href={p.cta.href} className="t-btn t-btn-dark w-full sm:w-[240px]">{p.cta.label}</a>
        </div>
        <div className="relative min-h-[360px]">
          <img alt="" src={p.media.bg} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <PanelSlides srcs={p.media.slides} alt="Painel Premium" className="absolute inset-x-[4%] inset-y-[5%]" />
        </div>
      </div>
    </section>
  );
}

/** Filtros: duas linhas lado a lado, imagem no alto e as 4 etapas embaixo. */
export function FilterLines() {
  return (
    <section className="t-gutter pb-[clamp(12px,1.67vw,24px)] pt-[clamp(40px,5.56vw,80px)]">
      <div className="flex flex-wrap items-end justify-between gap-[16px]">
        <div>
          <h2 className={h2}>Filtros de Alta Performance</h2>
          <p className={lead}>Quatro etapas em cada linha, com rastreabilidade e reposição inteligente.</p>
        </div>
        <a href={FILTERS_CTA.href} className="t-btn t-btn-gray w-full sm:w-[160px]">{FILTERS_CTA.label}</a>
      </div>
      <div className="mt-[24px] grid gap-[clamp(12px,1.67vw,24px)] lg:grid-cols-2">
        {FILTER_LINES.map((l) => (
          <article key={l.title} className="overflow-hidden rounded-[8px] bg-t-card">
            <img alt={`${l.title} — ${l.sub}`} src={l.img} loading="lazy" className="block aspect-[16/7] w-full object-cover" />
            <div className="p-[24px]">
              <h3 className="font-heavy text-[20px] leading-[28px] text-t-title">
                {l.title} <span className="font-sans text-t-muted">· {l.sub}</span>
              </h3>
              <ol className="mt-[16px] flex flex-col divide-y divide-t-line">
                {l.steps.map((s, k) => (
                  <li key={s.code} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-[12px] py-[12px] first:pt-0 last:pb-0">
                    <span className={`font-heavy text-[14px] leading-[20px] ${"key" in s && s.key ? "text-azul" : "text-t-muted"}`}>0{k + 1}</span>
                    <div>
                      <p className={`font-heavy text-[14px] leading-[20px] ${"key" in s && s.key ? "text-azul" : "text-t-title"}`}>
                        {s.code} · {s.name}
                      </p>
                      <p className="text-[14px] leading-[20px] text-t-text">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Acquafy Media: texto, 5 benefícios e 4 itens técnicos à esquerda; totem à direita. */
export function MediaBlock() {
  const m = MEDIA;
  return (
    <section className={`t-gutter ${blockY} pt-[clamp(24px,3.333vw,48px)]`}>
      <div className="grid overflow-hidden rounded-[8px] bg-t-card lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)]">
        <div className={`flex min-w-0 flex-col justify-between gap-[32px] ${pad}`}>
          <div>
            <p className="text-[14px] leading-[20px] text-t-muted">{m.eyebrow}</p>
            <h2 className={`${h2} mt-[4px]`}>{m.title}</h2>
            <p className={`${lead} max-w-[60ch]`}>{m.text}</p>
            <dl className="mt-[28px] grid gap-x-[32px] gap-y-[16px] sm:grid-cols-2 xl:grid-cols-3">
              {m.items.map((i) => (
                <div key={i.title}>
                  <dt className="font-heavy text-[17px] leading-[24px] text-t-title">{i.title}</dt>
                  <dd className="text-[14px] leading-[20px] text-t-text">{i.text}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-[24px] border-t border-t-line pt-[20px]">
              <Checks items={m.specs} cols={2} />
            </div>
          </div>
          <div className="flex gap-[12px]">
            <a href={m.primary.href} className="t-btn t-btn-blue flex-1 sm:w-[200px] sm:flex-none">{m.primary.label}</a>
            <a href={m.secondary.href} className="t-btn t-btn-white flex-1 sm:w-[200px] sm:flex-none">{m.secondary.label}</a>
          </div>
        </div>
        <div className="relative min-h-[380px]">
          <img alt="" src={m.media.bg} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <Product3D model={model3d(m.media.src)!} fallback={m.media.src} alt="Acquafy Media" className="!absolute inset-[6%]" />
        </div>
      </div>
    </section>
  );
}

/** Parceria: três níveis e os benefícios do programa. */
export function Partners() {
  const p = PARTNERS;
  return (
    <section className="t-gutter pb-[clamp(12px,1.67vw,24px)] pt-[clamp(40px,5.56vw,80px)]">
      <div className="flex flex-wrap items-end justify-between gap-[16px]">
        <div>
          <h2 className={h2}>{p.title}</h2>
          <p className={lead}>{p.text}</p>
        </div>
        <a href={p.cta.href} className="t-btn t-btn-dark w-full sm:w-[200px]">{p.cta.label}</a>
      </div>
      <ul className="mt-[24px] grid gap-[clamp(12px,1.67vw,24px)] sm:grid-cols-2 lg:grid-cols-4">
        {p.tiers.map((t) => (
          <li key={t.name} className="rounded-[8px] bg-t-card p-[24px]">
            <div className="flex items-center gap-[12px]">
              <img alt="" src={t.img} loading="lazy" className="size-[44px] object-contain" />
              <h3 className="font-heavy text-[20px] leading-[28px] text-t-title">{t.name}</h3>
            </div>
            <div className="mt-[16px]">
              <Checks items={t.checks} />
            </div>
          </li>
        ))}
        <li className="rounded-[8px] bg-[#171a20] p-[24px] text-white">
          <h3 className="font-heavy text-[20px] leading-[28px]">Benefícios</h3>
          <ul className="mt-[16px] flex flex-col gap-[8px]">
            {p.benefits.map((b) => (
              <li key={b} className="text-[14px] leading-[20px] text-white/85">{b}</li>
            ))}
          </ul>
        </li>
      </ul>
    </section>
  );
}

/** Fecho da home: uma frase e dois botões. */
export function Closing() {
  const c = CLOSING;
  return (
    <section className="t-gutter py-[clamp(56px,8vw,112px)] text-center">
      <h2 className="mx-auto max-w-[22ch] font-heavy text-[clamp(32px,3.34vw,48px)] leading-[1.17] text-t-title">{c.title}</h2>
      <div className="mt-[24px] flex justify-center gap-[12px]">
        <a href={c.primary.href} className="t-btn t-btn-blue flex-1 sm:w-[200px] sm:flex-none">{c.primary.label}</a>
        <a href={c.secondary.href} className="t-btn t-btn-gray flex-1 sm:w-[200px] sm:flex-none">{c.secondary.label}</a>
      </div>
    </section>
  );
}
