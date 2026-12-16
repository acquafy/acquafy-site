import type { ReactNode } from "react";
import Header from "./Header";
import { Footer, wrap } from "./Sections";

// Página de texto legal (Termos, Privacidade): título, índice fixo à esquerda no computador e o texto à direita.
// Sem o encaixe de seções (SnapSections), que atrapalha a leitura de texto corrido. Textos em content/*.json (16 idiomas).
type Props = { title: string; sub: string; updated: string; navTitle: string; nav: { id: string; label: string }[]; children: ReactNode };
export default function LegalPage({ title, sub, updated, navTitle, nav, children }: Props) {
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        <div className={`${wrap} border-b border-v-line pb-[clamp(28px,3vw,44px)] pt-[clamp(40px,5vw,80px)]`}>
          <h1 className="font-heavy text-[clamp(32px,3.6vw,52px)] leading-[1.1] tracking-[-0.02em] text-v-ink">{title}</h1>
          <p className="mt-[14px] max-w-[720px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{sub}</p>
          <p className="mt-[14px] text-[14px] leading-[20px] text-v-muted">{updated}</p>
        </div>
        <div className={`${wrap} grid gap-[clamp(28px,4vw,72px)] py-[clamp(36px,4.5vw,72px)] lg:grid-cols-[280px_minmax(0,1fr)]`}>
          <nav aria-label={navTitle} className="h-fit lg:sticky lg:top-[88px]">
            <p className="font-heavy text-[16px] text-v-ink">{navTitle}</p>
            <ul className="mt-[10px] flex flex-col gap-[2px]">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="-mx-[10px] block rounded-[8px] px-[10px] py-[6px] text-[14px] leading-[20px] text-v-text transition-colors hover:bg-v-sky hover:text-azul">{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <article className="flex max-w-[820px] flex-col gap-[clamp(32px,3.4vw,48px)]">{children}</article>
        </div>
      </main>
      <Footer />
    </>
  );
}

const p = "text-[16px] leading-[1.65] text-v-text";
export const LP = ({ children }: { children: ReactNode }) => <p className={p}>{children}</p>;
/** Parágrafo de abertura: vem do nosso próprio JSON, com <strong> no nome da empresa. */
export const LHtml = ({ html }: { html: string }) => <p className={`${p} [&_strong]:font-heavy [&_strong]:text-v-ink`} dangerouslySetInnerHTML={{ __html: html }} />;
export const LSec = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <div id={id} className="flex scroll-mt-[88px] flex-col gap-[14px]">
    <h2 className="font-heavy text-[clamp(20px,1.8vw,26px)] leading-[1.25] text-v-ink">{title}</h2>
    {children}
  </div>
);
export const LSub = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col gap-[8px]">
    <h3 className="font-heavy text-[17px] leading-[1.35] text-v-ink">{title}</h3>
    {children}
  </div>
);
export const LList = ({ items }: { items: string[] }) => (
  <ul className="flex list-disc flex-col gap-[8px] ps-[20px] text-[16px] leading-[1.6] text-v-text marker:text-azul">
    {items.map((t) => <li key={t}>{t}</li>)}
  </ul>
);
/** Lista de nome + explicação em cartões claros. */
export const LCards = ({ items }: { items: [string, string][] }) => (
  <ul className="grid gap-[10px]">
    {items.map(([t, d]) => (
      <li key={t} className="rounded-[14px] bg-[#f4f7fb] p-[18px]">
        <p className="font-heavy text-[16px] leading-[1.35] text-v-ink">{t}</p>
        <p className="mt-[4px] text-[15px] leading-[1.6] text-v-text">{d}</p>
      </li>
    ))}
  </ul>
);
/** Dados da empresa: e-mail e site viram link. */
export const LData = ({ items }: { items: [string, string][] }) => (
  <dl className="grid gap-[10px] rounded-[14px] bg-[#f4f7fb] p-[20px]">
    {items.map(([t, v]) => {
      const href = v.includes("@") ? `mailto:${v}` : v.startsWith("acquafy.com") ? `/${v.replace(/^acquafy\.com\/?/, "")}` : null;
      return (
        <div key={t} className="flex flex-wrap gap-x-[12px] text-[15px] leading-[1.5]">
          <dt className="min-w-[84px] font-heavy text-v-ink">{t}</dt>
          <dd className="text-v-text">{href ? <a href={href} className="text-azul hover:underline">{v}</a> : v}</dd>
        </div>
      );
    })}
  </dl>
);
