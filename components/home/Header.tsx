"use client";

import { useState } from "react";
import { ROUTES } from "@/lib/site";

// Estrutura: Figma 4:852 (HEADER). Conteúdo: logo e páginas do site atual.
const MENU = [
  { label: "LINHA NEO", href: ROUTES.linhaNeo },
  { label: "ACQUAFY MEDIA", href: ROUTES.media },
  { label: "FILTROS", href: ROUTES.filtros },
  { label: "APP + AI + IOT", href: ROUTES.appAiIot },
  { label: "PLATAFORMA", href: ROUTES.plataforma },
  { label: "TECNOLOGIA & SUSTENTABILIDADE", href: ROUTES.tecnologia },
  { label: "SOBRE NÓS", href: ROUTES.sobre },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-gutter sticky top-0 z-50 w-full bg-white">
      <div className="site-container flex h-[80px] items-center justify-between gap-[20px]">
        <div className="flex min-w-0 flex-1 items-start">
          <a href="/" aria-label="Acquafy" className="block shrink-0">
            <img alt="Acquafy" src="/site/logo-acquafy.svg" width={194} height={32} className="block h-[32px] w-[194px]" />
          </a>
        </div>

        <nav aria-label="Principal" className="hidden h-[80px] shrink-0 items-center justify-center gap-[5px] min-[1500px]:flex">
          {MENU.map((m) => (
            <a
              key={m.label}
              href={m.href}
              className="rounded-[4px] px-[clamp(10px,1.04vw,20px)] py-[8px] text-center text-[14px] font-normal leading-none text-texto whitespace-nowrap transition-colors hover:bg-black/5"
            >
              {m.label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-[10px]">
          <button type="button" className="flex items-center justify-end gap-[5px] rounded-[6px] p-[5px] hover:bg-black/5" aria-label="Idioma">
            <span className="font-jakarta text-[14px] font-bold leading-none text-texto">PT</span>
            <img alt="" src="/figma/header/idioma.svg" width={18} height={18} className="block" />
          </button>
          <button
            type="button"
            className="rounded-[6px] p-[5px] text-[14px] font-bold text-texto hover:bg-black/5 min-[1500px]:hidden"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "FECHAR" : "MENU"}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Menu" className="site-container border-t border-black/10 pb-[20px] min-[1500px]:hidden">
          {MENU.map((m) => (
            <a key={m.label} href={m.href} onClick={() => setOpen(false)} className="block py-[12px] text-[14px] text-texto">
              {m.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
