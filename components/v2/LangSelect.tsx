"use client";

import { HEADER } from "@/lib/home-v2";
import Icon from "./Icon";

/** Grava o idioma escolhido (cookie "acquafy-lang", lido pelo servidor). */
export function saveLang(code: string) {
  document.cookie = `acquafy-lang=${code}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  try {
    localStorage.setItem("acquafy-lang", code);
  } catch {
    /* sem armazenamento */
  }
}

/** Lista dos 16 idiomas, cada nome na própria língua. */
export function Langs({ lang, pick }: { lang: string; pick: (code: string) => void }) {
  return (
    <ul className="flex flex-col gap-[4px]">
      {HEADER.languages.map((l) => {
        const on = l.code === lang;
        return (
          <li key={l.code}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => pick(l.code)}
              className={`flex w-full items-center gap-[10px] rounded-[10px] px-[12px] py-[8px] text-left text-[14px] leading-[20px] transition-colors hover:bg-v-sky ${on ? "bg-v-sky font-heavy text-v-ink" : "text-v-text"}`}
            >
              <img alt="" src={`/site/flags/${l.flag}.svg`} loading="lazy" width={20} height={20} className="size-[20px] shrink-0 rounded-full object-cover" />
              <span className="flex-1">{l.label}</span>
              {on && <Icon name="check2" size={16} />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
