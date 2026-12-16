// Postal code typed without choosing a country (Tesla's single "Enter Delivery ZIP" field): the country comes from the
// website's language, with Brazil (8 digits) and the US (5) recognised in any language. Same file in the website
// (components/checkin/zip.ts) and in the portal (system/lib/orders/zip.ts): two separate projects, keep them equal.

/** Delivery address found from the postal code. `country` is "" when the code alone does not tell it. */
export type ZipAddress = { country: string; postal_code: string; street: string; district: string; city: string; state: string };

const HOME: Record<string, string> = { pt: "BR", "pt-pt": "PT", en: "US", "en-gb": "GB", es: "ES", fr: "FR", de: "DE", it: "IT", sv: "SE", fi: "FI", ro: "RO", ru: "RU", ja: "JP", ko: "KR", zh: "CN", he: "IL" };
const DIGITS: Record<string, number> = { BR: 8, US: 5, PT: 7, ES: 5, FR: 5, DE: 5, IT: 5, SE: 5, FI: 5, RO: 6, RU: 6, JP: 7, KR: 5, CN: 6, IL: 7 };
// Where /api/cep knows the codes. The others are accepted as typed.
const LOOKUP = ["BR", "US", "PT", "ES", "FR", "DE", "IT", "SE", "FI", "JP"];
const CUT: Record<string, number> = { BR: 5, PT: 4, JP: 3 };

const homeOf = (lang: string) => HOME[lang] ?? "US";

/** Countries the code can belong to, the language's own first. */
const countriesOf = (lang: string, code: string): string[] => {
  const home = homeOf(lang);
  if (/[A-Z]/i.test(code)) return [/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i.test(code) ? "GB" : ""];
  const n = code.replace(/\D/g, "").length;
  return [home, "BR", "US"].filter((c, i, all) => all.indexOf(c) === i && DIGITS[c] === n);
};

/** The code as that country writes it, while it is typed. */
export function tidyZip(lang: string, raw: string): string {
  if (/[A-Z]/i.test(raw)) return raw.toUpperCase().slice(0, 10);
  const d = raw.replace(/\D/g, "").slice(0, 8);
  const country = d.length === 8 ? "BR" : homeOf(lang);
  const cut = CUT[country];
  return cut && d.length > cut ? `${d.slice(0, cut)}-${d.slice(cut)}` : d;
}

export const zipComplete = (lang: string, code: string) => countriesOf(lang, code).length > 0 && code.replace(/[^A-Z\d]/gi, "").length >= 4;

/** Whether more digits may still come, so the lookup waits for a pause (33101 may be the start of a Brazilian code). */
export const zipMayGrow = (lang: string, code: string) => !/[A-Z]/i.test(code) && code.replace(/\D/g, "").length < (DIGITS[homeOf(lang)] ?? 8);

/** The address of the code; `error` says the code does not exist ("missing") or could not be checked now ("down"). */
export async function findZip(lang: string, code: string): Promise<{ address: ZipAddress; error?: "missing" | "down" }> {
  const countries = countriesOf(lang, code);
  const base = (country: string): ZipAddress => ({ country, postal_code: code.trim(), street: "", district: "", city: "", state: "" });
  let error: "missing" | "down" | undefined;
  for (const country of countries) {
    if (!LOOKUP.includes(country)) return { address: base(country) };
    const res = await fetch(`/api/cep?${new URLSearchParams({ pais: country, codigo: code })}`).catch(() => null);
    const found = res?.ok ? await res.json().catch(() => null) : null;
    if (found) return { address: { ...base(country), ...found } };
    error = res?.status === 404 ? "missing" : "down";
    if (error === "down") break;
  }
  return { address: base(countries[0] ?? ""), error };
}

export const zipPlace = (a: ZipAddress | null) => (a ? [a.city, a.state].filter(Boolean).join(", ") : "");
