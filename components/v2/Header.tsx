"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type React from "react";
import { HEADER as HEADER_PT, NAV as NAV_PT, type NavItem } from "@/lib/home-v2";
import { useLang, useT } from "./LangProvider";
import { isLive } from "./A";
import Icon from "./Icon";

// Cabeçalho no padrão do site salvo no backup (ACQUAFY > TESLA): barra branca de 56, logo à esquerda, menu no centro,
// utilidades à direita. Conteúdo do documento v2.0, seção 02: os menus das linhas abrem um painel com as fotos das
// famílias ("Conheça" e "Faça seu pedido"); os outros abrem a lista de destinos. À direita: suporte, país/idioma/moeda
// (escolhas independentes) e conta. No celular, listas que expandem, sem depender de passar o mouse.

const hasLive = (n: NavItem) => isLive(n.href) || !!n.links?.some((l) => isLive(l.href)) || !!n.more?.some((l) => isLive(l.href)) || !!n.products?.some((p) => isLive(p.more) || isLive(p.buy));
const bare = (n: NavItem) => !n.links?.length && !n.products?.length && !n.more?.length; // item sem painel

/** Link do cabeçalho: com página, link normal; sem página ainda, mesmo visual dos outros, sem clique e sem hover. */
function L({ href, className = "", children, target, rel, onPick }: { href?: string; className?: string; children: React.ReactNode; target?: string; rel?: string; onPick?: () => void }) {
  // produto do menu na própria página da linha (?modelo=…): troca o modelo sem recarregar e vai até o Explore
  const samePage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!href || !href.includes("?modelo=") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const u = new URL(href, location.href);
    if (u.pathname !== location.pathname) return;
    e.preventDefault();
    history.replaceState(null, "", u.pathname + u.search + u.hash);
    dispatchEvent(new Event("acquafy-modelo"));
    onPick?.();
    document.getElementById(u.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  };
  if (isLive(href))
    return (
      <a href={href} className={className} target={target} rel={rel} onClick={samePage}>
        {children}
      </a>
    );
  return (
    <span aria-disabled="true" className={`${className.replace(/\S*hover:\S+/g, "")} cursor-default select-none`}>
      {children}
    </span>
  );
}

export default function Header() {
  const T = useT();
  const NAV = T(NAV_PT);
  // nomes dos idiomas ficam na própria língua (não traduz HEADER.languages)
  const HEADER = { ...T(HEADER_PT), languages: HEADER_PT.languages };
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [path, setPath] = useState("");
  // idioma atual: o que o servidor usou para montar a página (LangProvider)
  const current0 = useLang();
  const [lang, setLang] = useState<string>(current0);
  useEffect(() => setLang(current0), [current0]);
  const pick = (code: string) => {
    setLang(code);
    document.cookie = `acquafy-lang=${code}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    try {
      localStorage.setItem("acquafy-lang", code);
    } catch {
      /* sem armazenamento */
    }
    setOpen(null);
    router.refresh(); // a página volta do servidor já no novo idioma
  };
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeAll = () => { setOpen(null); setMobile(false); };

  useEffect(() => setPath(location.pathname), []);
  const show = (k: string | null) => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(k);
  };
  const closeSoon = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 180);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const current = (n: NavItem) => path !== "" && path !== "/" && (n.href === path || !!n.links?.some((l) => l.href === path));
  const navItem = "rounded-[4px] px-[clamp(8px,1vw,14px)] py-[4px] font-heavy text-[14px] leading-[24px] text-t-title transition-colors hover:bg-black/5";
  // item sem página ainda: mesma cor dos outros, mas sem clique
  const navOff = "cursor-default select-none px-[clamp(8px,1vw,14px)] py-[4px] font-heavy text-[14px] leading-[24px] text-t-title";
  const iconBtn = "grid size-[32px] place-items-center rounded-[4px] text-t-title transition-colors hover:bg-black/5";
  const item = NAV.find((n) => n.label === open);

  return (
    <>
      <header className="vt-header fixed inset-x-0 top-0 z-50 bg-white" onMouseLeave={closeSoon}>
        <div className="mx-auto grid h-[56px] max-w-[1440px] grid-cols-[1fr_auto_1fr] max-[1279px]:grid-cols-[auto_1fr_auto] items-center gap-[16px] px-[clamp(16px,3vw,40px)]">
          <a href="/" aria-label={T("Acquafy · início")} className="justify-self-start">
            <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
          </a>

          <nav aria-label={T("Principal")} className="hidden items-center justify-self-center min-[1024px]:flex">
            {NAV.map((n) =>
              bare(n) && isLive(n.href) ? (
                // item sem painel: só o link da página
                <a key={n.label} href={n.href} aria-current={current(n) ? "page" : undefined} onMouseEnter={closeSoon} className={`${navItem} ${current(n) ? "!text-v-ink underline decoration-2 underline-offset-[6px]" : ""}`}>
                  {n.label}
                </a>
              ) : hasLive(n) && isLive(n.href) ? (
                // passar o mouse abre o painel; clicar leva à página principal da linha
                <a
                  key={n.label}
                  href={n.href}
                  aria-expanded={open === n.label}
                  aria-current={current(n) ? "page" : undefined}
                  onMouseEnter={() => show(n.label)}
                  onFocus={() => show(n.label)}
                  className={`${navItem} ${open === n.label ? "bg-black/5" : ""} ${current(n) ? "!text-v-ink underline decoration-2 underline-offset-[6px]" : ""}`}
                >
                  {n.label}
                </a>
              ) : hasLive(n) ? (
                <button
                  key={n.label}
                  type="button"
                  aria-expanded={open === n.label}
                  aria-current={current(n) ? "page" : undefined}
                  onMouseEnter={() => show(n.label)}
                  onClick={() => show(open === n.label ? null : n.label)}
                  className={`${navItem} ${open === n.label ? "bg-black/5" : ""} ${current(n) ? "!text-v-ink underline decoration-2 underline-offset-[6px]" : ""}`}
                >
                  {n.label}
                </button>
              ) : (
                // nenhuma página pronta neste item: mesma cor dos outros, sem clique
                <span key={n.label} aria-disabled="true" onMouseEnter={closeSoon} className={navOff}>
                  {n.label}
                </span>
              ),
            )}
          </nav>
          <span className="min-[1024px]:hidden" />

          <div className="flex items-center gap-[4px] justify-self-end">
            <a href={HEADER.support.href} aria-label={HEADER.support.label} title={HEADER.support.label} className={`${iconBtn} hidden min-[1024px]:grid`}>
              <Icon name="help" size={24} />
            </a>
            <button type="button" aria-expanded={open === "@region"} aria-label={T("Idioma")} title={T("Idioma")} onMouseEnter={() => show("@region")} onClick={() => show(open === "@region" ? null : "@region")} className={`${iconBtn} hidden min-[1024px]:grid ${open === "@region" ? "bg-black/5" : ""}`}>
              <Icon name="globe" size={24} />
            </button>
            <button type="button" aria-expanded={open === "@account"} aria-label={T("Conta")} title={T("Conta")} onMouseEnter={() => show("@account")} onClick={() => show(open === "@account" ? null : "@account")} className={`${iconBtn} hidden min-[1024px]:grid ${open === "@account" ? "bg-black/5" : ""}`}>
              <Icon name="account" size={24} />
            </button>
            <button type="button" aria-expanded={mobile} onClick={() => setMobile(true)} className="rounded-[4px] bg-black/5 px-[16px] py-[4px] font-heavy text-[14px] leading-[24px] text-t-title min-[1024px]:hidden">
              {T("Menu")}
            </button>
          </div>
        </div>

        {/* Página atual: só o nome em destaque (sublinhado), sem o fundo cinza, que fica para o item aberto/em hover */}
        {/* Painel aberto: fotos das famílias (linhas) ou lista de destinos, com os links de apoio à direita */}
        {item && (
          <div className="t-pop absolute inset-x-0 top-[56px] hidden bg-white pb-[48px] pt-[24px] min-[1024px]:block" onMouseEnter={() => show(item.label)}>
            <div className={`mx-auto grid max-w-[1440px] gap-[48px] px-[clamp(24px,3vw,48px)] ${item.products && item.links ? "grid-cols-[minmax(0,1fr)_240px]" : "grid-cols-1"}`}>
              {item.products && (
                <ul className={`grid gap-x-[40px] gap-y-[32px] ${item.products.length === 10 ? "mx-auto grid-cols-[repeat(4,220px)] !gap-x-[56px] !gap-y-[24px]" : item.products.length === 6 ? "mx-auto grid-cols-[repeat(3,220px)] !gap-x-[56px]" : item.products.length >= 5 ? "grid-cols-5" : item.products.length === 4 ? "mx-auto grid-cols-[repeat(4,220px)] !gap-x-[56px]" : item.products.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                  {item.products.map((p, i, all) => (
                    // Platinum: uma fileira por família (Standard, SPARK, SPARK H₂) e o Neo Media na 4ª coluna, ao centro
                    <li key={p.name} className={`flex flex-col items-center text-center ${all.length === 10 && i === 9 ? "col-start-4 row-span-3 row-start-1 self-center" : ""}`}>
                      <L href={p.more} onPick={closeAll} className={`flex w-full items-center justify-center ${all.length === 10 ? (i === 9 ? "h-[280px]" : "h-[96px]") : "h-[112px]"}`}>
                        <img alt={p.name} src={p.img} loading="lazy" className="max-h-full max-w-full object-contain" />
                      </L>
                      <p className="mt-[8px] font-heavy text-[17px] leading-[20px] text-t-title">{p.name}</p>
                      {p.sub && <p className="mt-[2px] text-[12px] leading-[16px] text-t-muted">{p.sub}</p>}
                      <p className="mt-[6px] flex flex-wrap justify-center gap-x-[16px] gap-y-[4px] text-[14px] text-t-muted [&>*]:whitespace-nowrap">
                        <L href={p.more} onPick={closeAll} className="underline underline-offset-4 hover:text-t-title">{T("Conheça")}</L>
                        <L href={p.buy} className="underline underline-offset-4 hover:text-t-title">{T("Faça seu pedido")}</L>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {item.more && (
                <p className="col-span-full -mt-[16px] flex justify-center gap-[32px]">
                  {item.more.map((l) => (
                    <L key={l.label} href={l.href} className="font-heavy text-[14px] text-t-title underline underline-offset-4 hover:text-azul">{l.label}</L>
                  ))}
                </p>
              )}
              {item.links && (
                <ul className={item.products ? "flex flex-col gap-[12px] border-l border-t-line pl-[32px]" : item.inline ? "flex flex-nowrap justify-center gap-x-[clamp(24px,4vw,64px)] whitespace-nowrap" : "mx-auto grid grid-cols-2 gap-x-[64px] gap-y-[12px] sm:grid-cols-3"}>
                  {item.links.map((l) => (
                    <li key={l.label}>
                      <L href={l.href} target={l.href.startsWith("https://") ? "_blank" : undefined} rel="noreferrer" className="font-heavy text-[14px] text-t-title hover:underline hover:underline-offset-4">{l.label}</L>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Idiomas: os mesmos do site atual, na identidade V2 (a escolha fica no cookie "acquafy-lang") */}
        {open === "@region" && (
          <div className="t-pop absolute right-[clamp(16px,3vw,40px)] top-[64px] hidden w-[300px] rounded-[16px] border border-v-line bg-white p-[12px] shadow-[0_16px_40px_rgba(11,29,74,.12)] min-[1024px]:block" onMouseEnter={() => show("@region")}>
            <Langs lang={lang} pick={pick} />
          </div>
        )}

        {/* Conta */}
        {open === "@account" && (
          <div className="t-pop absolute right-[clamp(16px,3vw,40px)] top-[56px] hidden w-[220px] rounded-[4px] bg-white p-[12px] shadow-[0_8px_24px_rgba(0,0,0,.12)] min-[1024px]:block" onMouseEnter={() => show("@account")}>
            <ul className="flex flex-col">
              {HEADER.account.map((l) => (
                <li key={l.label}>
                  <L href={l.href} className="block rounded-[4px] px-[10px] py-[8px] text-[14px] text-t-title hover:bg-black/5">{l.label}</L>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* A página atrás desfoca enquanto um painel está aberto */}
      {open && <div className="fixed inset-0 top-[56px] z-40 hidden bg-black/20 backdrop-blur-[6px] min-[1024px]:block" onClick={() => setOpen(null)} />}

      {/* Celular: listas que expandem */}
      {mobile && (
        <div className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-white min-[1024px]:hidden">
          <div className="flex h-[56px] shrink-0 items-center justify-end px-[16px]">
            <button type="button" aria-label={T("Fechar menu")} onClick={() => setMobile(false)} className="grid size-[32px] place-items-center rounded-[4px] text-t-title hover:bg-black/5">
              <Icon name="close" size={22} />
            </button>
          </div>
          <nav aria-label={T("Menu")} className="flex flex-col px-[16px] pb-[32px]">
            {NAV.map((n) =>
              bare(n) && isLive(n.href) ? (
                <a key={n.label} href={n.href} className="border-b border-t-line px-[8px] py-[14px] font-heavy text-[17px] text-t-title">
                  {n.label}
                </a>
              ) : hasLive(n) ? (
                <details key={n.label} className="border-b border-t-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-[8px] py-[14px] font-heavy text-[17px] text-t-title">
                    {n.label}
                    <Icon name="chevron" size={18} />
                  </summary>
                  <ul className="flex flex-col pb-[12px] pl-[16px]">
                    {n.products?.map((p) => (
                      <li key={p.name} className="flex items-center gap-[12px] py-[6px]">
                        <img alt="" src={p.img} loading="lazy" className="h-[44px] w-[44px] object-contain" />
                        <span className="flex-1">
                          <L href={p.more} onPick={closeAll} className="block font-heavy text-[15px] text-t-title">{p.name}</L>
                          {p.sub && <span className="block text-[12px] text-t-muted">{p.sub}</span>}
                        </span>
                        <L href={p.buy} className="shrink-0 rounded-[10px] bg-azul px-[12px] py-[6px] font-heavy text-[13px] text-white">{T("Faça seu pedido")}</L>
                      </li>
                    ))}
                    {[...(n.more ?? []), ...(n.links ?? [])].map((l) => (
                      <li key={l.label}>
                        <L href={l.href} className="block py-[8px] text-[15px] text-t-text">{l.label}</L>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <span key={n.label} aria-disabled="true" className="cursor-default select-none border-b border-t-line px-[8px] py-[14px] font-heavy text-[17px] text-t-title">
                  {n.label}
                </span>
              ),
            )}
            <div className="mt-[16px] flex flex-col gap-[4px]">
              <a href={HEADER.support.href} className="flex items-center gap-[10px] px-[8px] py-[10px] text-[15px] text-t-text"><Icon name="help" size={20} />{HEADER.support.label}</a>
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-[10px] px-[8px] py-[10px] text-[15px] text-t-text">
                  <Icon name="globe" size={20} />
                  {HEADER.languages.find((l) => l.code === lang)?.label}
                </summary>
                <div className="px-[8px] pb-[8px]"><Langs lang={lang} pick={pick} /></div>
              </details>
              {HEADER.account.map((l) => (
                <L key={l.label} href={l.href} className="flex items-center gap-[10px] px-[8px] py-[10px] text-[15px] text-t-text"><Icon name="account" size={20} />{l.label}</L>
              ))}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

/** Lista de idiomas: bandeira, nome; o escolhido em destaque (azul-marinho, ✓). */
function Langs({ lang, pick }: { lang: string; pick: (code: string) => void }) {
  return (
    <ul className="flex flex-col">
      {HEADER_PT.languages.map((l) => {
        const on = l.code === lang;
        return (
          <li key={l.code}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => pick(l.code)}
              className={`flex w-full items-center gap-[10px] rounded-[10px] px-[10px] py-[7px] text-left text-[14px] leading-[20px] transition-colors hover:bg-v-sky ${on ? "bg-v-sky font-heavy text-v-ink" : "text-v-text"}`}
            >
              <img alt="" src={`/site/flags/${l.flag}.svg`} loading="lazy" width={20} height={20} className="size-[20px] shrink-0 rounded-full object-cover" />
              <span className="flex-1">{l.label}</span>
              {on && (
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="shrink-0">
                  <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
