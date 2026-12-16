import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { context } from "@/lib/live/data";
import { HTML_LANG, isLang, LANG_COOKIE, makeT, PORTUGUESE, type Dict, type I18n, type Lang } from "./i18n";
import enGb from "@/messages/en-gb.json";
import en from "@/messages/en.json";
import ptPt from "@/messages/pt-pt.json";
import es from "@/messages/es.json";
import fr from "@/messages/fr.json";
import de from "@/messages/de.json";
import it from "@/messages/it.json";
import zh from "@/messages/zh.json";
import ja from "@/messages/ja.json";
import ko from "@/messages/ko.json";
import sv from "@/messages/sv.json";
import fi from "@/messages/fi.json";
import ru from "@/messages/ru.json";
import ro from "@/messages/ro.json";
import he from "@/messages/he.json";

const DICTS: Record<Exclude<Lang, "pt">, Dict> = { "en-gb": enGb, en, "pt-pt": ptPt, es, fr, de, it, zh, ja, ko, sv, fi, ru, ro, he };

// No language saved: acquafy.com.br opens in Portuguese; elsewhere the browser's language, else English (same rule as the website).
function fromAccept(h: string | null): Lang {
  const first = h?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (/^pt-(pt|mz|ao)/.test(first)) return "pt-pt";
  if (first.startsWith("en-gb")) return "en-gb";
  const base = first.split(/[-;]/)[0];
  return base === "iw" ? "he" : isLang(base) ? base : "en";
}

/** Language of the visitor's request. */
export const getI18n = cache(async (): Promise<I18n> => {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  let lang: Lang;
  if (isLang(saved)) lang = saved;
  else {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    lang = host.includes("acquafy.com.br") || /^(localhost|127\.0\.0\.1)/.test(host) ? "pt" : fromAccept(h.get("accept-language"));
  }
  const dict = lang === "pt" ? null : DICTS[lang];
  return { lang, locale: HTML_LANG[lang], dict, T: makeT(dict) };
});

/** Signed-in screens that customers share with partners and staff: only the customer's version is translated. */
export const accountI18n = cache(async (): Promise<I18n> => ((await context()).user.app_metadata.portal_role === "customer" ? getI18n() : PORTUGUESE));

/** Screen title in the visitor's language: `export const generateMetadata = titled("Pedidos")`. */
export const titled = (text: string) => async () => ({ title: (await getI18n()).T(text) });
