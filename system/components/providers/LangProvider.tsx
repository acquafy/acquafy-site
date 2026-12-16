"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { HTML_LANG, makeT, type Dict, type Lang, type T } from "@/lib/i18n";

// Outside the customer screens there is no provider: the shared components keep their Portuguese text.
const Context = createContext<{ lang: Lang; T: T }>({ lang: "pt", T: makeT(null) });

/** Language of the client components inside, and the writing direction (Hebrew runs right to left). */
export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Dict | null; children: ReactNode }) {
  const value = useMemo(() => ({ lang, T: makeT(dict) }), [lang, dict]);
  return (
    <Context.Provider value={value}>
      <div lang={HTML_LANG[lang]} dir={lang === "he" ? "rtl" : "ltr"} className="contents">
        {children}
      </div>
    </Context.Provider>
  );
}

/** const T = useT(); T("texto") */
export const useT = () => useContext(Context).T;
export const useLang = () => useContext(Context).lang;
