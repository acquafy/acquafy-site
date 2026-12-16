"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HEADER as HEADER_PT, NAV as NAV_PT, type NavItem } from "@/lib/home-v2";
import { useLang, useT } from "./LangProvider";
import { isLive } from "./A";
import { L, bare, hasLive } from "./NavLink";
import MobileMenu from "./MobileMenu";
import Icon from "./Icon";
import { Langs, saveLang } from "./LangSelect";

// Cabeçalho no padrão do site salvo no backup (ACQUAFY > TESLA): barra branca de 56, logo à esquerda, menu no centro,
// utilidades à direita. Conteúdo do documento v2.0, seção 02: os menus das linhas abrem um painel com as fotos das
// famílias ("Conheça" e "Peça agora"); os outros abrem a lista de destinos. À direita: suporte, país/idioma/moeda
// (escolhas independentes) e conta. No celular, menu em dois níveis (MobileMenu).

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
    saveLang(code);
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
      <header className="vt-header fixed inset-x-0 top-0 z-50 bg-white shadow-[0_1px_10px_rgba(10,30,80,.08)]" onMouseLeave={closeSoon}>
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
            <button type="button" aria-expanded={open === "@region"} aria-label={T("Idioma")} title={T("Idioma")} onMouseEnter={() => show("@region")} onClick={() => show(open === "@region" ? null : "@region")} className={`hidden h-[32px] items-center gap-[4px] rounded-[4px] px-[6px] text-t-title transition-colors hover:bg-black/5 min-[1024px]:flex ${open === "@region" ? "bg-black/5" : ""}`}>
              <img alt="" src={`/site/flags/${HEADER.languages.find((l) => l.code === lang)?.flag ?? "br"}.svg`} width={22} height={22} className="size-[22px] shrink-0 rounded-full object-cover" />
              <Icon name="chevron" size={14} className={`transition-transform duration-200 ${open === "@region" ? "rotate-180" : ""}`} />
            </button>
            {/* passar o mouse abre o menu; clicar leva à conta (como nos itens das linhas) */}
            <a href={HEADER.accountHref} aria-expanded={open === "@account"} aria-label={T("Conta")} title={T("Conta")} onMouseEnter={() => show("@account")} onFocus={() => show("@account")} className={`${iconBtn} hidden min-[1024px]:grid ${open === "@account" ? "bg-black/5" : ""}`}>
              <Icon name="account" size={24} />
            </a>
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
                        <L href={p.buy} className="underline underline-offset-4 hover:text-t-title">{T("Peça agora")}</L>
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
          <div className="t-pop absolute right-[calc(max(0px,(100%-1440px)/2)+clamp(16px,3vw,40px)+36px)] top-[64px] hidden max-h-[calc(100svh-80px)] w-[300px] overflow-y-auto overscroll-contain rounded-[16px] border border-v-line bg-white p-[12px] shadow-[0_16px_40px_rgba(11,29,74,.12)] min-[1024px]:block" onMouseEnter={() => show("@region")}>
            <Langs lang={lang} pick={pick} />
          </div>
        )}

        {/* Conta */}
        {open === "@account" && (
          <div className="t-pop absolute right-[calc(max(0px,(100%-1440px)/2)+clamp(16px,3vw,40px))] top-[64px] hidden w-[220px] rounded-[16px] border border-v-line bg-white p-[12px] shadow-[0_16px_40px_rgba(11,29,74,.12)] min-[1024px]:block" onMouseEnter={() => show("@account")}>
            <ul className="flex flex-col">
              {HEADER.account.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="block rounded-[4px] px-[10px] py-[8px] text-[14px] text-t-title hover:bg-black/5">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* A página atrás desfoca enquanto um painel está aberto */}
      {open && <div className="fixed inset-0 top-[56px] z-40 hidden bg-black/20 backdrop-blur-[6px] min-[1024px]:block" onClick={() => setOpen(null)} />}

      {/* Celular: menu em dois níveis (Tesla) */}
      {mobile && <MobileMenu nav={NAV} support={HEADER.support} account={HEADER.account} lang={lang} pick={pick} close={closeAll} />}
    </>
  );
}
