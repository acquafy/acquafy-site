import { FAMILIES, USD_TO_BRL, formatBRL, priceBRL } from "@/lib/checkin";
import { glue } from "@/lib/price-text";

// Dados no formato do check-in (components/checkin/CheckinProduct.tsx, a estrutura do site anterior), montados a partir
// de lib/checkin.ts, que continua sendo a única fonte de produtos, preços e fotos.
export type CheckinColor = { gradient: string; name: string; slug: string; nameKey?: string };
export type CheckinVariant = { id: string; name: string; price: number; img: string; slides?: string[][] };
export type CheckinFamily = {
  slug: string; title: string; subtitle: string; isPremium: boolean;
  variants: CheckinVariant[]; scenes: { img: string; minScroll: number }[]; colors?: CheckinColor[];
};

// Inox e Metalizado usam a pasta de fotos "wt" (a do branco), mas têm nome próprio
const NAME_KEY: Record<string, string> = { Inox: "inox", Metalizado: "metalizado" };

export function checkinFamily(slug: string): CheckinFamily | undefined {
  const f = FAMILIES.find((x) => x.slug === slug);
  return f && {
    ...f,
    scenes: [],
    colors: f.colors?.map((c) => ({ ...c, nameKey: NAME_KEY[c.name] })),
    variants: f.variants.map((v) => ({ id: v.id, name: v.name, img: v.img, slides: v.slides, price: priceBRL(v.id) })),
  };
}

/** Português em reais; os outros idiomas em dólar, como o pedido no portal. */
export function formatPrice(brl: number, lang: string): string {
  if (lang === "pt" || lang === "pt-pt") return glue(formatBRL(brl));
  return glue(`US$ ${(brl / USD_TO_BRL).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
}
