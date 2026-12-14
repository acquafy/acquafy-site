import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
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

// Sem idioma salvo (como no site antigo): acquafy.com.br abre sempre em português; nos outros endereços vale o idioma
// do navegador (Accept-Language), e o que não for atendido cai no inglês.
function fromAccept(h: string | null): Lang {
  const first = h?.split(",")[0]?.trim().toLowerCase() ?? "";
  if (first === "pt-pt" || first === "pt-mz" || first === "pt-ao") return "pt-pt";
  if (first.startsWith("pt")) return "pt";
  if (first === "en-gb") return "en-gb";
  for (const l of ["es", "fr", "de", "it", "zh", "ja", "ko", "sv", "fi", "ru", "ro", "he"] as const) if (first.startsWith(l)) return l;
  if (first.startsWith("iw")) return "he";
  return "en";
}

export const getLang = cache(async (): Promise<Lang> => {
  const v = (await cookies()).get("acquafy-lang")?.value;
  if (isLang(v)) return v;
  const h = await headers();
  const host = h.get("host") ?? "";
  if (host.includes("acquafy.com.br") || host.startsWith("localhost") || host.startsWith("127.0.0.1")) return "pt";
  return fromAccept(h.get("accept-language"));
});

export const dictOf = (lang: Lang): Dict | null => (lang === "pt" ? null : DICTS[lang]);

/** Tradutor da requisição: const T = await getT(); T(DADOS) ou T("texto") */
export const getT = cache(async () => makeT(dictOf(await getLang())));
