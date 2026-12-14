import { FEATURE, FOOTER, GLOBAL, TWO_CARDS } from "@/lib/home";

const blockY = "py-[clamp(12px,1.67vw,24px)]";

function Stat({ value, label, big, onDark }: { value: string; label: string; big?: boolean; onDark?: boolean }) {
  return (
    <div>
      <p className={`font-heavy ${onDark ? "text-white" : "text-t-title"} ${big ? "text-[clamp(32px,3.34vw,48px)] leading-[1.17]" : "text-[28px] leading-[36px]"}`}>{value}</p>
      <p className={`text-[14px] leading-[20px] ${onDark ? "text-white/85" : "text-t-text"}`}>{label}</p>
    </div>
  );
}

/** Padrão Tesla, bloco 2: cartão cinza. Esquerda: título em dois tons, uma linha, 2 números, 2 botões. Direita: mídia. */
export function FeatureCard() {
  const f = FEATURE;
  return (
    <section className={`t-gutter ${blockY} pt-[clamp(24px,3.333vw,48px)]`}>
      <div className="grid overflow-hidden rounded-[8px] bg-t-card lg:min-h-[449px] lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col justify-between gap-[32px] p-[clamp(24px,3.333vw,48px)]">
          <div>
            <h2 className="font-heavy text-[clamp(28px,2.78vw,40px)] leading-[1.2] text-t-title">
              {f.title} <span className="text-azul">{f.titleAccent}</span>
            </h2>
            <p className="mt-[8px] text-[14px] leading-[20px] sm:text-[17px] sm:leading-[24px]">{f.line}</p>
            <div className="mt-[32px] flex gap-[48px]">
              {f.stats.map((s) => (
                <Stat key={s.label} {...s} />
              ))}
            </div>
          </div>
          <div className="flex gap-[12px]">
            <a href={f.primary.href} className="t-btn t-btn-dark flex-1 sm:w-[200px] sm:flex-none">{f.primary.label}</a>
            <a href={f.secondary.href} className="t-btn t-btn-white flex-1 sm:w-[200px] sm:flex-none">{f.secondary.label}</a>
          </div>
        </div>
        <div className="relative min-h-[260px]">
          <img alt="" src={f.media.bg} loading="lazy" className="absolute inset-0 size-full object-cover" />
          <img alt={f.media.alt} src={f.media.src} loading="lazy" className="absolute inset-[6%] m-auto max-h-[88%] max-w-[88%] object-contain" />
        </div>
      </div>
    </section>
  );
}

/** Padrão Tesla, bloco 4: dois cartões cinza lado a lado. Título 34, uma frase, 1 botão branco, imagem pequena à direita. */
export function TwoCards() {
  return (
    <section className={`t-gutter ${blockY}`}>
      <div className="grid gap-[clamp(12px,1.67vw,24px)] md:grid-cols-2">
        {TWO_CARDS.map((c) => (
          <article key={c.title} className="flex min-h-[264px] overflow-hidden rounded-[8px] bg-t-card">
            <div className="flex min-w-0 flex-1 flex-col justify-center py-[32px] pl-[clamp(24px,3.333vw,48px)] pr-[24px]">
              <h2 className="font-heavy text-[clamp(24px,2.36vw,34px)] leading-[1.3] text-t-title">{c.title}</h2>
              <p className="mt-[4px] max-w-[32ch] text-[14px] leading-[20px] sm:text-[17px] sm:leading-[24px]">{c.text}</p>
              <a href={c.cta.href} className="t-btn t-btn-white mt-[20px] w-fit">{c.cta.label}</a>
            </div>
            <div className="relative hidden w-[33%] max-w-[240px] shrink-0 sm:block">
              <img alt="" src={c.img} loading="lazy" className={`absolute inset-0 size-full ${c.imgFit === "contain" ? "object-contain p-[24px]" : "object-cover"}`} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Bloco de escala (bloco 5 da Tesla). A imagem é o fundo do banner de chamada do site atual, feito para ter texto
 *  por cima: título, frase, 2 números e 2 botões ficam na área livre (esquerda), longe do globo. */
export function GlobalBlock() {
  const g = GLOBAL;
  return (
    <section className={`t-gutter ${blockY}`}>
      <div className="relative overflow-hidden rounded-[8px] bg-[#0b2a9a] text-white">
        <img alt="" src={g.media} loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="relative flex min-h-[clamp(380px,34vw,500px)] flex-col justify-between gap-[32px] p-[clamp(24px,3.333vw,48px)] md:max-w-[64%]">
          <div>
            <h2 className="font-heavy text-[clamp(32px,3.34vw,48px)] leading-[1.17]">{g.title}</h2>
            <p className="mt-[4px] text-[14px] leading-[20px] text-white/90 sm:text-[17px] sm:leading-[24px]">{g.text}</p>
            <div className="mt-[32px] flex gap-[48px]">
              {g.stats.map((s) => (
                <Stat key={s.label} {...s} big onDark />
              ))}
            </div>
          </div>
          <div className="flex gap-[12px]">
            <a href={g.primary.href} className="t-btn t-btn-white flex-1 sm:w-[160px] sm:flex-none">{g.primary.label}</a>
            <a href={g.secondary.href} className="t-btn flex-1 bg-[#171a20]/60 text-white backdrop-blur-sm hover:bg-[#171a20]/80 sm:w-[160px] sm:flex-none">{g.secondary.label}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Rodapé: todas as informações do rodapé atual da Acquafy, na linguagem visual nova
 *  (cartão cinza, títulos em Heavy 14, texto 14, números no padrão dos outros blocos, linhas finas). */
export function Footer() {
  const f = FOOTER;
  const link = "text-[14px] leading-[20px] text-t-text transition-colors hover:text-t-title hover:underline hover:underline-offset-4";
  return (
    <footer className="t-gutter pb-[112px] pt-[clamp(24px,3.333vw,48px)]">
      <div className="rounded-[8px] bg-t-card p-[clamp(24px,3.333vw,48px)]">
        {/* Logo + descrição + grupo · três colunas de links */}
        <div className="grid gap-x-[48px] gap-y-[32px] md:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <div className="max-w-[380px]">
            <a href="/" aria-label="Acquafy" className="inline-block">
              <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
            </a>
            <p className="mt-[16px] text-[14px] leading-[20px] text-t-text">{f.desc}</p>
            <p className="mt-[12px] text-[12px] leading-[16px] text-t-muted">
              {f.group.prefix} <span className="font-heavy text-t-title">{f.group.brand}</span> · {f.group.middle}{" "}
              <a href={f.group.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-t-title">{f.group.linkLabel}</a>
            </p>
          </div>
          {f.nav.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-heavy text-[14px] leading-[20px] text-t-title">{col.title}</p>
              <ul className="mt-[12px] flex flex-col gap-[8px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className={link}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Números */}
        <div className="mt-[clamp(24px,3.333vw,48px)] grid grid-cols-2 gap-x-[24px] gap-y-[24px] border-t border-t-line pt-[clamp(24px,2.5vw,36px)] lg:grid-cols-4">
          {f.stats.map((s) => (
            <div key={s.main} className="lg:border-l lg:border-t-line lg:pl-[24px] lg:first:border-l-0 lg:first:pl-0">
              <p className="text-[14px] leading-[20px] text-t-text">{s.sub}</p>
              <p className="font-heavy text-[clamp(20px,1.95vw,28px)] leading-[1.3] text-t-title">{s.main}</p>
            </div>
          ))}
        </div>

        {/* Origem · descritor · redes · idioma */}
        <div className="mt-[clamp(24px,2.5vw,36px)] flex flex-wrap items-center justify-between gap-x-[32px] gap-y-[16px] border-t border-t-line pt-[24px]">
          <div className="flex flex-wrap items-center gap-x-[32px] gap-y-[12px]">
            <p className="flex items-center gap-[10px] font-heavy text-[14px] text-t-title">
              <img alt="" src="/site/flag-usa.svg" width={24} height={24} className="block size-[24px]" />
              {f.founded}
            </p>
            <p className="font-heavy text-[14px] text-t-title">{f.descriptor}</p>
          </div>
          <div className="flex flex-wrap items-center gap-[16px]">
            <ul className="flex items-center gap-[8px]">
              {f.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="block size-[40px] transition-opacity hover:opacity-70">
                    <img alt="" src={s.icon} width={40} height={40} className="block size-[40px]" />
                  </a>
                </li>
              ))}
            </ul>
            <span className="flex h-[40px] items-center gap-[8px] rounded-[4px] bg-white px-[14px] font-heavy text-[14px] text-t-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18" />
                <path d="M12 3c2.6 2.4 3.9 5.4 3.9 9S14.6 18.6 12 21c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3Z" />
              </svg>
              {f.language}
            </span>
          </div>
        </div>
      </div>

      {/* Direitos e textos legais */}
      <div className="flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[8px] px-[clamp(0px,3.333vw,48px)] pt-[24px] text-[12px] leading-[16px] text-t-muted">
        <p>{f.copyright}</p>
        <ul className="flex flex-wrap gap-x-[24px] gap-y-[8px]">
          {f.legal.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="hover:text-t-title hover:underline hover:underline-offset-4">{l.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
