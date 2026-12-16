"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { useLang, useT } from "@/components/providers/LangProvider";
import { LANG_COOKIE, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/cn";

// Same list, order and flags as the website's header (lib/home-v2.ts at the repository root).
const LANGUAGES: { code: Lang; label: string; flag: string }[] = [
  { code: "pt", label: "Português (BR)", flag: "br" },
  { code: "en-gb", label: "English (England)", flag: "uk" },
  { code: "en", label: "English (USA)", flag: "us" },
  { code: "pt-pt", label: "Português (Portugal)", flag: "pt" },
  { code: "es", label: "Español", flag: "es" },
  { code: "fr", label: "Français", flag: "fr" },
  { code: "de", label: "Deutsch", flag: "de" },
  { code: "it", label: "Italiano", flag: "it" },
  { code: "zh", label: "中文", flag: "zh" },
  { code: "ja", label: "日本語", flag: "ja" },
  { code: "ko", label: "한국어", flag: "ko" },
  { code: "sv", label: "Svenska", flag: "sv" },
  { code: "fi", label: "Suomi", flag: "fi" },
  { code: "ru", label: "Русский", flag: "ru" },
  { code: "ro", label: "Română", flag: "ro" },
  { code: "he", label: "עברית", flag: "he" },
];

/** Language menu of the customer screens: saves the website's cookie and reloads the screen in that language. */
export function LangMenu({ className }: { className?: string }) {
  const T = useT();
  const lang = useLang();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
    };
  }, [open]);
  const pick = (code: Lang) => {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    setOpen(false);
    router.refresh();
  };
  return (
    <div ref={box} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={T("Idioma")}
        title={T("Idioma")}
        onClick={() => setOpen(!open)}
        className={cn("flex h-8 items-center gap-1 rounded-[4px] px-1.5 text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand", open && "bg-canvas")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
        <img alt="" src={`/site/flags/${LANGUAGES.find((l) => l.code === lang)?.flag}.svg`} width={22} height={22} className="size-[22px] shrink-0 rounded-full object-cover" />
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <ul className="absolute end-0 top-full z-40 mt-3 grid max-h-[calc(100dvh-6rem)] w-60 gap-1 overflow-y-auto overscroll-contain rounded-2xl bg-white p-2 shadow-[0_18px_40px_rgba(11,31,77,.18)]">
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                lang={l.code}
                aria-pressed={l.code === lang}
                onClick={() => pick(l.code)}
                className={cn("flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-start text-[14px] leading-5 text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand", l.code === lang && "bg-canvas font-bold")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
                <img alt="" src={`/site/flags/${l.flag}.svg`} loading="lazy" width={20} height={20} className="size-5 shrink-0 rounded-full object-cover" />
                <span className="flex-1">{l.label}</span>
                {l.code === lang && <Check className="size-4" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
