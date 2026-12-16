// Languages of the customer screens: the website's 16 (lib/i18n.ts at the repository root) and the same cookie, so the
// language chosen on the website follows the customer into the account. The source text is Brazilian Portuguese,
// written in the screens; messages/<code>.json maps it to each language. Text that is not there stays in Portuguese.
export const LANGS = ["pt", "en-gb", "en", "pt-pt", "es", "fr", "de", "it", "zh", "ja", "ko", "sv", "fi", "ru", "ro", "he"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "acquafy-lang";
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
/** `lang` attribute, also the locale of dates. */
export const HTML_LANG: Record<Lang, string> = { pt: "pt-BR", "en-gb": "en-GB", en: "en-US", "pt-pt": "pt-PT", es: "es", fr: "fr", de: "de", it: "it", zh: "zh-CN", ja: "ja", ko: "ko", sv: "sv", fi: "fi", ru: "ru", ro: "ro", he: "he" };

export type Dict = Record<string, string>;
/** T("Pedido {0}", number): the text in the customer's language with its values in place. */
export type T = (text: string, ...values: (string | number)[]) => string;
export const makeT = (dict: Dict | null | undefined): T => (text, ...values) =>
  (dict?.[text] ?? text).replace(/\{(\d)\}/g, (all, n: string) => (values[Number(n)] === undefined ? all : String(values[Number(n)])))
    // price and period stay on the same line ("$40/month")
    .replace(/(\d)\/(?=\p{L})/gu, "$1/\u2060");

export type I18n = { lang: Lang; locale: string; dict: Dict | null; T: T };
export const PORTUGUESE: I18n = { lang: "pt", locale: "pt-BR", dict: null, T: makeT(null) };
