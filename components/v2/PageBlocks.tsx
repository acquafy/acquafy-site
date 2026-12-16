import type { Item } from "@/lib/pages-v2";
import Icon from "./Icon";
import Slot from "./Slot";
import { wrap } from "./Sections";
import A from "./A";
import { getT } from "@/lib/i18n-server";

// Blocos comuns das páginas V2 (linhas Essentials, Professional, Platinum, Corporate Media, Voice + AI).

type L = { label: string; href: string };
const btnBlue = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[8px] bg-azul px-[18px] py-[10px] font-heavy text-[14px] text-white transition-colors hover:bg-azul-hover press";
const btnLine = "inline-flex items-center justify-center gap-[8px] whitespace-nowrap rounded-[8px] border border-azul bg-white px-[18px] py-[9px] font-heavy text-[14px] text-azul transition-colors hover:bg-v-sky press";
const Arrow = () => <Icon name="arrow" size={16} stroke={2} />;
const sec = "pt-[clamp(28px,3.4vw,48px)]";

/** Título de seção centralizado, com uma parte em azul. */
export function Title({ title, accent, text, id }: { title: string; accent?: string; text?: string; id?: string }) {
  return (
    <header className="text-center">
      <h2 id={id} className="font-heavy text-[clamp(24px,2.6vw,38px)] leading-[1.15] text-v-ink">
        {title}
        {accent && <span className="text-azul"> {accent}</span>}
      </h2>
      {text && <p className="mx-auto mt-[8px] max-w-[760px] text-[clamp(14px,1.1vw,17px)] leading-[1.5] text-v-text">{text}</p>}
    </header>
  );
}

/** Cartões de modelo: foto, nome, frase, itens com ícone, "Saiba mais" e "Peça agora". */
export type ModelCard = {
  name: string;
  text: string;
  items: Item[];
  img: string;
  more: string;
  buy: string;
  buyLabel?: string;
  family?: { title: string; text: string; list: Item[] };
};
export async function Models({ id, title, accent, text, cards }: { id?: string; title: string; accent?: string; text?: string; cards: ModelCard[] }) {
  const T = await getT();
  const cols = cards.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <section id={id} aria-labelledby={`${id ?? "m"}-t`} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <Title id={`${id ?? "m"}-t`} title={title} accent={accent} text={text} />
      <ul className={`mt-[clamp(20px,2.4vw,32px)] grid gap-[clamp(12px,1.4vw,20px)] sm:grid-cols-2 ${cols}`}>
        {cards.map((c) => (
          <li key={c.name} className="flex flex-col rounded-[16px] border border-v-line bg-[linear-gradient(180deg,#f6f9fe_0%,#ffffff_45%)] p-[clamp(16px,1.6vw,24px)] shadow-[0_8px_24px_rgba(11,29,74,.05)]">
            <div className={`grid ${c.family ? "grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] gap-[12px]" : ""}`}>
              <img alt={c.name} src={c.img} loading="lazy" className="h-[clamp(170px,15vw,230px)] w-full object-contain" />
              {c.family && (
                <div>
                  <p className="font-heavy text-[16px] leading-[20px] text-v-ink">{c.family.title}</p>
                  <p className="mt-[4px] text-[13px] leading-[18px] text-v-text">{c.family.text}</p>
                  <p className="mt-[8px] text-[12px] text-v-muted">{T("Inclui {n} modelos:").replace("{n}", String(c.family.list.length))}</p>
                  <ul className="mt-[6px] flex flex-col gap-[6px]">
                    {c.family.list.map((f) => (
                      <li key={f.title} className="flex items-center gap-[8px] rounded-[8px] border border-v-line bg-white px-[10px] py-[6px] font-heavy text-[12px] text-v-ink">
                        <span className="text-azul"><Icon name={f.icon} size={16} /></span>
                        {f.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <h3 className="mt-[14px] text-center font-heavy text-[clamp(22px,1.9vw,28px)] leading-[1.15] text-v-ink">{c.name}</h3>
            <p className="mt-[4px] text-center text-[14px] leading-[20px] text-v-text">{c.text}</p>
            <ul className="mt-[14px] flex flex-col gap-[8px]">
              {c.items.map((it) => (
                <li key={it.title} className="flex items-start gap-[10px] text-[13px] leading-[18px] text-v-ink">
                  <span className="text-azul"><Icon name={it.icon} size={20} stroke={1.5} /></span>
                  {it.title}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-[8px] pt-[18px]">
              <A href={c.more} className={btnBlue}>{T("Saiba mais")}<Arrow /></A>
              <A href={c.buy} className={btnLine}>{c.buyLabel ?? T("Peça agora")}</A>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Cartões largos (Professional): foto à esquerda, nome, tipo em azul, frase, checks e versões à direita. */
export type WideCard = { name: string; kind: string; text: string; checks: string[]; versions: string; img: string; more: string; buy: string };
export async function WideModels({ id, title, text, cards }: { id?: string; title: string; text?: string; cards: WideCard[] }) {
  const T = await getT();
  return (
    <section id={id} aria-labelledby={`${id ?? "w"}-t`} className={`${wrap} ${sec} scroll-mt-[80px]`}>
      <Title id={`${id ?? "w"}-t`} title={title} text={text} />
      <ul className="mt-[clamp(20px,2.4vw,32px)] grid gap-[clamp(12px,1.4vw,20px)] lg:grid-cols-2">
        {cards.map((c) => (
          <li key={c.name} className="flex flex-col rounded-[16px] border border-v-line bg-white p-[clamp(16px,1.6vw,24px)] shadow-[0_8px_24px_rgba(11,29,74,.05)]">
            <div className="grid gap-[16px] sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <img alt={c.name} src={c.img} loading="lazy" className="h-[clamp(200px,18vw,280px)] w-full object-contain" />
              <div>
                <h3 className="font-heavy text-[clamp(24px,2.2vw,32px)] leading-[1.1] text-v-ink">{c.name}</h3>
                <p className="mt-[4px] font-heavy text-[15px] text-azul">{c.kind}</p>
                <p className="mt-[12px] text-[15px] leading-[22px] text-v-text">{c.text}</p>
                <ul className="mt-[14px] flex flex-col gap-[8px]">
                  {c.checks.map((t) => (
                    <li key={t} className="flex items-center gap-[8px] text-[13px] text-v-text">
                      <span className="text-azul"><Icon name="check2" size={16} stroke={2} /></span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-[14px] border-t border-v-line pt-[10px] text-[12px] text-v-muted">{c.versions}</p>
              </div>
            </div>
            <div className="mt-[18px] flex flex-col gap-[8px]">
              <A href={c.more} className={btnBlue}>{T("Saiba mais")}<Arrow /></A>
              <A href={c.buy} className={btnLine}>{T("Peça agora")}</A>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Faixa "Principais diferenciais da linha": caixa azul com o título e os itens ao lado. */
export async function Diffs({ items, note }: { items: Item[]; note?: string }) {
  const T = await getT();
  return (
    <section aria-label={T("Principais diferenciais da linha")} className={`${wrap} ${sec}`}>
      <div className="grid overflow-hidden rounded-[16px] border border-v-line bg-[linear-gradient(90deg,#f6f9fe,#ffffff)] lg:grid-cols-[220px_minmax(0,1fr)]">
        <p className="grid place-items-center bg-[linear-gradient(135deg,#0b2a8f,#0233c3)] p-[20px] font-heavy text-[clamp(20px,1.7vw,26px)] leading-[1.15] text-white">{T("Principais diferenciais da linha")}</p>
        <ul className="grid sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-v-line">
          {items.map((d) => (
            <li key={d.title} className="ico-row flex flex-col items-center px-[10px] py-[18px] text-center max-sm:px-[20px] max-sm:py-[12px] max-sm:text-left">
              <span className="text-azul"><Icon name={d.icon} size={32} stroke={1.3} /></span>
              <span className="mt-[8px] font-heavy text-[13px] leading-[17px] text-v-ink">{d.title}</span>
              {d.text && <span className="text-[12px] leading-[16px] text-v-muted">{d.text}</span>}
            </li>
          ))}
        </ul>
      </div>
      {note && <p className="mt-[8px] text-center text-[11px] text-v-muted">{note}</p>}
    </section>
  );
}

/** Ambientes: fotos lado a lado com ícone e nome sobre uma faixa escura. */
export async function Places({ title, text, items }: { title: string; text?: string; items: Item[] }) {
  const T = await getT();
  return (
    <section aria-label={title} className={`${wrap} ${sec}`}>
      <Title title={title} text={text} />
      <ul className={`mt-[20px] grid grid-cols-2 gap-[10px] sm:grid-cols-3 ${items.length > 5 ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
        {items.map((p) => (
          <li key={p.title} className="relative h-[clamp(120px,11vw,160px)] overflow-hidden rounded-[12px]">
            <Slot label={T("Foto: {title}").replace("{title}", p.title)} className="absolute inset-0 size-full" />
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-[8px] bg-[linear-gradient(0deg,rgba(11,29,74,.85),rgba(11,29,74,0))] px-[12px] pb-[12px] pt-[28px] font-heavy text-[14px] leading-[17px] text-white">
              <Icon name={p.icon} size={22} stroke={1.5} />
              {p.title}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Dois cartões lado a lado: tecnologia de filtragem e App Acquafy. */
export async function TechPair({ filters, app }: { filters: { title: string; accent: string; text: string }; app: { title: string; accent: string; items: string[] } }) {
  const T = await getT();
  const [a, b] = app.title.split(app.accent);
  return (
    <section aria-label={T("Tecnologia")} className={`${wrap} ${sec} grid gap-[clamp(12px,1.4vw,20px)] lg:grid-cols-2`}>
      <div className="grid overflow-hidden rounded-[16px] border border-v-line bg-[linear-gradient(90deg,#eaf3fe,#ffffff)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <img alt={T("Filtros Acquafy")} src="/site/image-filters.webp" loading="lazy" className="h-full max-h-[240px] w-full object-contain p-[12px]" />
        <div className="p-[clamp(16px,1.8vw,28px)]">
          <h3 className="font-heavy text-[clamp(20px,1.7vw,26px)] leading-[1.15] text-v-ink">{filters.title} <span className="text-azul">{filters.accent}</span></h3>
          <p className="mt-[8px] text-[14px] leading-[21px] text-v-text">{filters.text}</p>
        </div>
      </div>
      <div className="grid overflow-hidden rounded-[16px] border border-v-line bg-[linear-gradient(90deg,#ffffff,#eef4fd)] sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <img alt={T("App Acquafy no celular")} src={T("/site/sistema/phone-home.webp")} loading="lazy" className="h-full max-h-[240px] w-full object-contain p-[12px]" />
        <div className="p-[clamp(16px,1.8vw,28px)]">
          <h3 className="font-heavy text-[clamp(20px,1.7vw,26px)] leading-[1.15] text-v-ink">{a}<span className="text-azul">{app.accent}</span>{b}</h3>
          <ul className="mt-[10px] flex flex-col gap-[5px]">
            {app.items.map((t) => (
              <li key={t} className="flex items-center gap-[8px] text-[13px] text-v-text">
                <span className="text-azul"><Icon name="check2" size={15} stroke={2.2} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Faixa final azul-escura com chamada e botões. */
export function CtaBand({ title, accent, text, action, secondary, icon = "cart" }: { title: string; accent?: string; text?: string; action: L; secondary?: L; icon?: string | null }) {
  const [a, b] = accent ? title.split(accent) : [title, ""];
  return (
    <section aria-label={title} className="mt-[clamp(28px,3.4vw,48px)] bg-[radial-gradient(120%_160%_at_85%_50%,#1d55e8_0%,#0b2a8f_40%,#071a52_100%)] text-white">
      <div className={`${wrap} flex flex-col gap-[20px] py-[clamp(28px,3vw,44px)] md:flex-row md:items-center md:justify-between`}>
        <div className="max-w-[640px]">
          <h2 className="font-heavy text-[clamp(24px,2.4vw,36px)] leading-[1.15]">{a}{accent && <span className="text-[#8fb4ff]">{accent}</span>}{b}</h2>
          {text && <p className="mt-[8px] text-[15px] leading-[22px] text-white/85">{text}</p>}
        </div>
        <div className="btn-row flex flex-wrap gap-[12px]">
          <A href={action.href} className="inline-flex items-center gap-[10px] whitespace-nowrap rounded-[10px] bg-azul px-[24px] py-[14px] font-heavy text-[15px] text-white shadow-[0_8px_24px_rgba(2,51,195,.45)] hover:bg-[#1d4ee0]">
            {icon && <Icon name={icon} size={20} />}
            {action.label}
            <Arrow />
          </A>
          {secondary && <A href={secondary.href} className="inline-flex items-center whitespace-nowrap rounded-[10px] border border-white/70 px-[24px] py-[13px] font-heavy text-[15px] text-white hover:bg-white/10">{secondary.label}</A>}
        </div>
      </div>
    </section>
  );
}
