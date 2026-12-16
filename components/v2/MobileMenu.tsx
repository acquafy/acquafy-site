"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HEADER, type NavItem } from "@/lib/home-v2";
import { useT } from "./LangProvider";
import { isLive } from "./A";
import { L, bare, hasLive } from "./NavLink";
import Icon from "./Icon";
import { Langs } from "./LangSelect";

// Menu do celular em dois níveis, como o da Tesla: a lista principal e, ao tocar num item, o painel dele entra pela
// direita com voltar, título ao centro e fechar. Linhas: foto do produto à esquerda, nome e links à direita. Idioma e
// conta (pedidos, contratos, produtos, pagamentos) também são itens com painel.
type Item = { label: string; href: string };
const LANG = "@lang", ACCOUNT = "@account";
const row = "flex min-h-[64px] w-full items-center gap-[12px] text-left font-heavy text-[17px] leading-[24px] text-t-title";
const icon = "grid size-[40px] place-items-center rounded-[4px] text-t-title hover:bg-black/5";

export default function MobileMenu({ nav, support, account, lang, pick, close }: { nav: NavItem[]; support: Item; account: Item[]; lang: string; pick: (code: string) => void; close: () => void }) {
  const T = useT();
  const [panel, setPanel] = useState<string | null>(null); // conteúdo do painel (continua enquanto ele sai)
  const [inside, setInside] = useState(false);
  const back = useRef<HTMLButtonElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const sub = useRef<HTMLDivElement>(null);
  const enter = (k: string) => (e: React.MouseEvent<HTMLElement>) => {
    from.current = e.currentTarget;
    setPanel(k);
    setInside(true);
  };
  const leave = () => { setInside(false); from.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!inside) return;
    sub.current?.scrollTo(0, 0);
    back.current?.focus({ preventScroll: true });
  }, [inside, panel]);

  const language = HEADER.languages.find((l) => l.code === lang);
  const item = nav.find((n) => n.label === panel);
  const title = panel === LANG ? T("Idioma") : panel === ACCOUNT ? T("Conta") : item?.label;
  const next = (label: ReactNode) => (
    <>
      <span className="flex-1">{label}</span>
      <Icon name="chevron" size={20} className="-rotate-90 text-t-text rtl:rotate-90" />
    </>
  );
  const links = [...(item?.more ?? []), ...(item?.links ?? [])];
  const slide = "absolute inset-0 flex flex-col overflow-y-auto overscroll-contain bg-white transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none";

  return (
    <div role="dialog" aria-modal="true" aria-label={T("Menu")} className="fixed inset-0 z-[60] overflow-hidden bg-white min-[1024px]:hidden">
      <div inert={inside} className={`${slide} ${inside ? "-translate-x-1/4 rtl:translate-x-1/4" : ""}`}>
        <div className="flex h-[56px] shrink-0 items-center justify-end px-[12px]">
          <button type="button" aria-label={T("Fechar menu")} onClick={close} className={icon}><Icon name="close" size={22} /></button>
        </div>
        <nav aria-label={T("Principal")} className="flex flex-col px-[24px] pb-[32px] pt-[8px]">
          {nav.map((n) =>
            bare(n) && isLive(n.href) ? (
              <a key={n.label} href={n.href} className={row}>{n.label}</a>
            ) : hasLive(n) ? (
              <button key={n.label} type="button" onClick={enter(n.label)} className={row}>{next(n.label)}</button>
            ) : (
              <span key={n.label} aria-disabled="true" className={`${row} cursor-default select-none`}>{n.label}</span>
            ),
          )}
          <a href={support.href} className={row}>{support.label}</a>
          <button type="button" onClick={enter(LANG)} className={row}>
            <img alt="" src={`/site/flags/${language?.flag ?? "br"}.svg`} width={22} height={22} className="size-[22px] shrink-0 rounded-full object-cover" />
            {next(language?.label)}
          </button>
          <button type="button" onClick={enter(ACCOUNT)} className={row}>
            <Icon name="account" size={22} />
            {next(T("Conta"))}
          </button>
        </nav>
      </div>

      <div ref={sub} inert={!inside} className={`${slide} ${inside ? "" : "invisible translate-x-full rtl:-translate-x-full"}`}>
        <div className="sticky top-0 z-10 grid h-[56px] shrink-0 grid-cols-[40px_1fr_40px] items-center bg-white px-[12px]">
          <button ref={back} type="button" aria-label={T("Voltar")} onClick={leave} className={icon}><Icon name="chevron" size={22} className="rotate-90 rtl:-rotate-90" /></button>
          <p className="text-center font-heavy text-[15px] leading-[20px] text-t-title">{title}</p>
          <button type="button" aria-label={T("Fechar menu")} onClick={close} className={icon}><Icon name="close" size={22} /></button>
        </div>
        <div className="px-[24px] pb-[32px] pt-[16px]">
          {panel === LANG && <div className="-mx-[10px]"><Langs lang={lang} pick={pick} /></div>}
          {panel === ACCOUNT && account.map((l) => <L key={l.label} href={l.href} className={row}>{l.label}</L>)}
          {item?.products && (
            <ul className="flex flex-col gap-[20px]">
              {item.products.map((p) => (
                <li key={p.name} className="grid grid-cols-[minmax(0,10fr)_minmax(0,11fr)] items-center gap-[20px]">
                  <L href={p.more} onPick={close} className="flex h-[112px] items-center justify-center">
                    <img alt="" src={p.img} loading="lazy" className="max-h-full max-w-full object-contain" />
                  </L>
                  <div className="flex flex-col items-start">
                    <p className="font-heavy text-[17px] leading-[22px] text-t-title">{p.name}</p>
                    {p.sub && <p className="text-[14px] leading-[20px] text-t-muted">{p.sub}</p>}
                    <L href={p.more} onPick={close} className="py-[5px] text-[14px] leading-[20px] text-t-text underline underline-offset-4">{T("Conheça")}</L>
                    <L href={p.buy} className="py-[5px] text-[14px] leading-[20px] text-t-text underline underline-offset-4">{T("Faça seu pedido")}</L>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {item?.products && links.length > 0 && <hr className="my-[16px] border-t-line" />}
          {links.map((l) => (
            <L key={l.label} href={l.href} target={l.href.startsWith("https://") ? "_blank" : undefined} rel="noreferrer" className={row}>{l.label}</L>
          ))}
        </div>
      </div>
    </div>
  );
}
