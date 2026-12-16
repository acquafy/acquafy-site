// Idiomas do site NEW. O texto-fonte é o português do Brasil, escrito nos próprios dados (lib/*.ts) e componentes.
// Cada idioma tem um dicionário em messages/<código>.json: { "texto em português": "tradução" }.
// A tradução troca só textos inteiros que estão no dicionário (o que não está nele continua como está: caminhos,
// nomes de ícones, links). O idioma escolhido fica no cookie "acquafy-lang" (o mesmo do site atual).

import { glue } from "./price-text";

export const LANGS = ["pt", "en-gb", "en", "pt-pt", "es", "fr", "de", "it", "zh", "ja", "ko", "sv", "fi", "ru", "ro", "he"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
/** atributo lang do <html> */
export const HTML_LANG: Record<Lang, string> = { pt: "pt-BR", "en-gb": "en-GB", en: "en-US", "pt-pt": "pt-PT", es: "es", fr: "fr", de: "de", it: "it", zh: "zh-CN", ja: "ja", ko: "ko", sv: "sv", fi: "fi", ru: "ru", ro: "ro", he: "he" };
export const RTL = new Set<Lang>(["he"]);

export type Dict = Record<string, string>;

// chaves que nunca são texto (o valor é caminho, link, ícone, identificador ou cor)
const SKIP = new Set(["href", "src", "img", "imgSm", "imgs", "icon", "id", "poster", "flag", "focus", "pos", "thumbs", "label3d", "colour", "color", "hex", "screen", "model", "code", "cat", "ratio", "frame", "cx", "cy", "gradient", "slug", "key"]);

// português: sem dicionário, mas os preços também saem juntos (glue)
const SOURCE: Dict = {};
const memo = new WeakMap<Dict, WeakMap<object, unknown>>();

/** Traduz um texto ou, em objetos e listas, todos os textos de dentro (cópia; o original não muda). */
export function translate<T>(value: T, d: Dict | null | undefined): T {
  return walk(value, d ?? SOURCE) as T;
}

// telas do Portal: cada idioma tem as suas capturas em /site/sistema/<idioma>/ (o dicionário traz "__sys": "<idioma>")
const SYS = "/site/sistema/";
const sysPath = (v: unknown, d: Dict): unknown =>
  typeof v === "string" ? (d.__sys && v.startsWith(SYS) && !v.startsWith(SYS + d.__sys + "/") ? SYS + d.__sys + "/" + v.slice(SYS.length) : v) : Array.isArray(v) ? v.map((x) => sysPath(x, d)) : v;

function walk(v: unknown, d: Dict): unknown {
  if (typeof v === "string") {
    const s = d[v] ?? sysPath(v, d);
    return typeof s === "string" ? glue(s) : s;
  }
  if (!v || typeof v !== "object") return v;
  // só objetos simples e listas (não mexe em datas, elementos React etc.)
  const isArr = Array.isArray(v);
  if (!isArr && Object.getPrototypeOf(v) !== Object.prototype) return v;
  let m = memo.get(d);
  if (!m) memo.set(d, (m = new WeakMap()));
  const hit = m.get(v as object);
  if (hit) return hit;
  let out: unknown;
  if (isArr) out = (v as unknown[]).map((x) => walk(x, d));
  else {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) o[k] = SKIP.has(k) ? sysPath(x, d) : walk(x, d);
    out = o;
  }
  m.set(v as object, out);
  return out;
}

export type T = <V>(value: V) => V;
export const makeT = (d: Dict | null | undefined): T => (value) => translate(value, d);

/** Marca um texto fixo fora de componente (ex.: constante no topo do arquivo) para entrar nos dicionários; traduza no uso com T(...). */
export const tx = <S extends string>(s: S) => s;
