// Dictionaries of the customer screens and e-mails; used on the server only (they would weigh on the browser).
import { HTML_LANG, makeT, type Dict, type I18n, type Lang } from "./i18n";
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

/** Texts of one language, outside a request too (e-mails). */
export function i18nFor(lang: Lang): I18n {
  const dict = lang === "pt" ? null : DICTS[lang];
  return { lang, locale: HTML_LANG[lang], dict, T: makeT(dict) };
}
