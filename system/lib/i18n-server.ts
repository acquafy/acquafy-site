import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { context } from "@/lib/live/data";
import { isLang, LANG_COOKIE, PORTUGUESE, type I18n, type Lang } from "./i18n";
import { i18nFor } from "./i18n-dicts";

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
  return i18nFor(lang);
});

/** Signed-in screens that customers share with partners and staff: only the customer's version is translated. */
export const accountI18n = cache(async (): Promise<I18n> => ((await context()).user.app_metadata.portal_role === "customer" ? getI18n() : PORTUGUESE));

/** Screen title in the visitor's language: `export const generateMetadata = titled("Pedidos")`. */
export const titled = (text: string) => async () => ({ title: (await getI18n()).T(text) });
