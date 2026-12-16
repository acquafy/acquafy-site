"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { makeT, type Dict, type Lang, type T } from "@/lib/i18n";

// Lado do navegador: o layout manda o idioma e só o dicionário dele; os componentes "use client" usam useT().
const Ctx = createContext<{ lang: Lang; t: T }>({ lang: "pt", t: makeT(null) });

export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict | null; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(dict) }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** const T = useT(); T(DADOS) ou T("texto") */
export const useT = () => useContext(Ctx).t;
export const useLang = () => useContext(Ctx).lang;
