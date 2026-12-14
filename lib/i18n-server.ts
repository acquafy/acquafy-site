import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { isLang, makeT, type Dict, type Lang } from "./i18n";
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

// Lado do servidor: lê o idioma do cookie (uma vez por requisição) e entrega o tradutor.
const DICTS: Record<Exclude<Lang, "pt">, Dict> = { "en-gb": enGb, en, "pt-pt": ptPt, es, fr, de, it, zh, ja, ko, sv, fi, ru, ro, he };

export const getLang = cache(async (): Promise<Lang> => {
  const v = (await cookies()).get("acquafy-lang")?.value;
  return isLang(v) ? v : "pt";
});

export const dictOf = (lang: Lang): Dict | null => (lang === "pt" ? null : DICTS[lang]);

/** Tradutor da requisição: const T = await getT(); T(DADOS) ou T("texto") */
export const getT = cache(async () => makeT(dictOf(await getLang())));
