"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HEADER } from "@/lib/home-v2";
import { useLang, useT } from "@/components/v2/LangProvider";
import { Langs, saveLang } from "@/components/v2/LangSelect";
import Icon from "@/components/v2/Icon";

// Idiomas no cabeçalho do check-in: a mesma lista e a mesma posição (à direita) do cabeçalho do site.
export default function FlowLang() {
  const T = useT();
  const router = useRouter();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("pointerdown", out);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", out); removeEventListener("keydown", esc); };
  }, [open]);
  const pick = (code: string) => {
    saveLang(code);
    setOpen(false);
    router.refresh(); // a página volta do servidor no novo idioma, com a mesma configuração
  };
  return (
    <div ref={box} className="shrink-0">
      <button type="button" aria-expanded={open} aria-label={T("Idioma")} title={T("Idioma")} onClick={() => setOpen(!open)}
        className={`flex h-[32px] items-center gap-[4px] rounded-[4px] px-[6px] text-v-ink transition-colors hover:bg-v-sky ${open ? "bg-v-sky" : ""}`}>
        <img alt="" src={`/site/flags/${HEADER.languages.find((l) => l.code === lang)?.flag ?? "br"}.svg`} width={22} height={22} className="size-[22px] shrink-0 rounded-full object-cover" />
        <Icon name="chevron" size={14} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="t-pop absolute right-[clamp(16px,3.333vw,48px)] top-[64px] max-h-[calc(100svh-80px)] w-[min(300px,calc(100vw-32px))] overflow-y-auto overscroll-contain rounded-[16px] border border-v-line bg-white p-[12px] shadow-[0_16px_40px_rgba(11,29,74,.12)]">
          <Langs lang={lang} pick={pick} />
        </div>
      )}
    </div>
  );
}
