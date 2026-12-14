"use client";

import { useEffect, useRef, useState } from "react";
import { ACCOUNT, FAMILIES, NAV, NAV_SIDE, SUPPORT, buy } from "@/lib/home";
import { ROUTES } from "@/lib/site";

// Padrão Tesla: barra branca de 56, logo à esquerda, categorias no centro, ícones à direita.
// O item com "mega" abre o painel de produtos (foto, nome, dois links) com a lista de apoio à direita.

const Icon = ({ d, label }: { d: React.ReactNode; label: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
    {d}
  </svg>
);

export default function Header() {
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 180);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const navItem = "rounded-[4px] px-[16px] py-[4px] font-heavy text-[14px] leading-[24px] text-t-title transition-colors hover:bg-black/5";
  const navOff = "cursor-default select-none px-[16px] py-[4px] font-heavy text-[14px] leading-[24px] text-black/25";
  const iconBtn = "grid size-[32px] place-items-center rounded-[4px] text-t-title transition-colors hover:bg-black/5";

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-white" onMouseLeave={closeSoon}>
        <div className="t-gutter grid h-[56px] grid-cols-[1fr_auto_1fr] items-center gap-[16px]">
          <a href="/" aria-label="Acquafy" className="justify-self-start">
            <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
          </a>

          <nav aria-label="Principal" className="hidden items-center min-[1100px]:flex">
            {NAV.map((n) =>
              n.mega ? (
                <button
                  key={n.label}
                  type="button"
                  aria-expanded={mega}
                  aria-controls="mega-linha-neo"
                  onMouseEnter={open}
                  onClick={() => setMega((v) => !v)}
                  className={`${navItem} ${mega ? "bg-black/5" : ""}`}
                >
                  {n.label}
                </button>
              ) : (
                // Páginas ainda não feitas no site novo: cinza claro e sem clique.
                <span key={n.label} aria-disabled="true" onMouseEnter={closeSoon} className={navOff}>
                  {n.label}
                </span>
              ),
            )}
          </nav>
          <span className="min-[1100px]:hidden" />

          <div className="flex items-center gap-[4px] justify-self-end">
            <a href={SUPPORT.href} className={`${iconBtn} hidden min-[1100px]:grid`} title={SUPPORT.label}>
              <Icon label={SUPPORT.label} d={<><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8" /><path d="M12 16.6v.1" /></>} />
            </a>
            <button type="button" className={`${iconBtn} hidden min-[1100px]:grid`} title="Idioma">
              <Icon label="Idioma" d={<><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c2.6 2.4 3.9 5.4 3.9 9S14.6 18.6 12 21c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3Z" /></>} />
            </button>
            <a href={ACCOUNT.href} className={`${iconBtn} hidden min-[1100px]:grid`} title={ACCOUNT.label}>
              <Icon label={ACCOUNT.label} d={<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.2 18.4c1.2-2 3.2-3.2 5.8-3.2s4.600 1.2 5.800 3.200" /></>} />
            </a>
            <button
              type="button"
              className="rounded-[4px] bg-black/5 px-[16px] py-[4px] font-heavy text-[14px] leading-[24px] text-t-title min-[1100px]:hidden"
              aria-expanded={mobile}
              onClick={() => setMobile(true)}
            >
              Menu
            </button>
          </div>
        </div>

        {/* Menu aberto: produtos à esquerda, links de apoio à direita. Saiba mais → demonstração 3D do produto; Encomendar → check-in */}
        {mega && (
          <div id="mega-linha-neo" className="t-fade absolute inset-x-0 top-[56px] hidden bg-white pb-[48px] pt-[24px] min-[1100px]:block" onMouseEnter={open}>
            <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)_260px] gap-[48px] px-[48px]">
              <ul className="grid grid-cols-4 gap-x-[24px] gap-y-[32px]">
                {FAMILIES.map((f) => (
                  <li key={f.id} className="flex flex-col items-center text-center">
                    <a href={`/demo?produto=${f.id}`} className="flex h-[112px] w-full items-center justify-center">
                      <img alt={f.name} src={f.cutout} loading="lazy" className="max-h-full max-w-full object-contain" />
                    </a>
                    <p className="mt-[8px] font-heavy text-[17px] leading-[20px] text-t-title">{f.name}</p>
                    <p className="mt-[4px] flex gap-[16px] text-[14px] text-t-muted">
                      <a href={`/demo?produto=${f.id}`} className="underline underline-offset-4 hover:text-t-title">Saiba mais</a>
                      <a href={buy(f)} className="underline underline-offset-4 hover:text-t-title">Encomendar</a>
                    </p>
                  </li>
                ))}
                <li className="flex flex-col items-center text-center">
                  <a href="/demo?produto=acquafy-media" className="flex h-[112px] w-full items-center justify-center">
                    <img alt="Acquafy Media" src="/site/acquafy-media-totem.webp" loading="lazy" className="max-h-full max-w-full object-contain" />
                  </a>
                  <p className="mt-[8px] font-heavy text-[17px] leading-[20px] text-t-title">Acquafy Media</p>
                  <p className="mt-[4px] flex gap-[16px] text-[14px] text-t-muted">
                    <a href="/demo?produto=acquafy-media" className="underline underline-offset-4 hover:text-t-title">Saiba mais</a>
                    <a href={ROUTES.comprarModelo("acquafy-media", "acquafy-media")} className="underline underline-offset-4 hover:text-t-title">Encomendar</a>
                  </p>
                </li>
              </ul>
              <ul className="flex flex-col gap-[12px] border-l border-t-line pl-[32px]">
                {NAV_SIDE.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="font-heavy text-[14px] text-t-title hover:underline hover:underline-offset-4">{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </header>

      {/* A página atrás desfoca enquanto o menu está aberto */}
      {mega && <div className="fixed inset-0 top-[56px] z-40 hidden bg-black/20 backdrop-blur-[6px] min-[1100px]:block" onClick={() => setMega(false)} />}

      {/* Celular: painel inteiro */}
      {mobile && (
        <div className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-white min-[1100px]:hidden">
          <div className="t-gutter flex h-[56px] shrink-0 items-center justify-end">
            <button type="button" aria-label="Fechar menu" onClick={() => setMobile(false)} className="grid size-[32px] place-items-center rounded-[4px] text-[22px] text-t-title hover:bg-black/5">
              ×
            </button>
          </div>
          <nav aria-label="Menu" className="t-gutter flex flex-col pb-[32px]">
            {NAV.map((n) =>
              n.mega ? (
                <a key={n.label} href={n.href} className="rounded-[4px] px-[16px] py-[12px] font-heavy text-[17px] text-t-title hover:bg-black/5">
                  {n.label}
                </a>
              ) : (
                <span key={n.label} aria-disabled="true" className="cursor-default select-none px-[16px] py-[12px] font-heavy text-[17px] text-black/25">
                  {n.label}
                </span>
              ),
            )}
            <span className="my-[12px] h-px bg-t-line" />
            {[...NAV_SIDE, ACCOUNT].map((n) => (
              <a key={n.label} href={n.href} className="rounded-[4px] px-[16px] py-[10px] text-[14px] text-t-text hover:bg-black/5">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
