import { ROUTES } from "./site";
import { specsOf, type Specs } from "./specs";

/** Catálogo das páginas de produto. Fonte: check-in atual (lib/checkin-products.ts) e tabela de preços (lib/products.ts). */

export type Variant = { id: string; name: string; usd: number; img: string };
export type Color = { slug: string; name: string; gradient: string };
export type Family = {
  /** Rota da página: /neo-up, /neo-compact… */
  id: string;
  /** Família no check-in atual: /buy/checkin-<slug>?modelo=<id> */
  slug: string;
  name: string;
  subtitle: string;
  premium: boolean;
  /** Uma frase de apresentação (textos atuais da linha). */
  intro: string;
  variants: Variant[];
  colors: Color[];
};

const v = (id: string, name: string, usd: number): Variant => ({ id, name, usd, img: `/img/p/${id}.webp` });

// Cores do check-in atual, na mesma ordem.
export const CORES: Color[] = [
  { slug: "ap", name: "Azul Petróleo", gradient: "linear-gradient(133deg, #1a3d4d 8%, #0d2530 89%)" },
  { slug: "cm", name: "Cinza Metrópole", gradient: "linear-gradient(133deg, #8a96a0 8%, #4e5a63 89%)" },
  { slug: "cz", name: "Cinza", gradient: "linear-gradient(133deg, #c8c8c8 8%, #888888 89%)" },
  { slug: "bg", name: "Branco Glacial", gradient: "linear-gradient(133deg, #e8f2f6 8%, #c0d4dc 89%)" },
  { slug: "wt", name: "Branco", gradient: "linear-gradient(133deg, #ffffff 8%, #e0e0e0 89%)" },
];
const METALIZADO: Color[] = [{ slug: "wt", name: "Metalizado", gradient: "linear-gradient(133deg, #d8dadc 8%, #9ba0a5 89%)" }];
const INOX: Color[] = [{ slug: "wt", name: "Inox", gradient: "linear-gradient(133deg, #c0c4c8 8%, #8a9098 89%)" }];

const ESSENTIALS =
  "Linha acessível e inteligente com Painel LED Touch 10.1, App, UV LED, Wi-Fi 5, Bluetooth 5.3 e filtros de alta performance UF. Modelos H₂ utilizam Filtros de Alta Performance RO (Osmose Reversa).";
const PREMIUM =
  "Modelos sofisticados em aço inox com Painel LCD IPS Touch 15.6, RO/Osmose Reversa, App, UV LED, Wi-Fi 5, Bluetooth 5.3 e experiência premium integrada.";
const WAAS =
  "Leve água pura, prática e inteligente para sua casa com o modelo Acquafy WaaS. Escolha entre compra imediata ou Lease mensal, com tecnologia premium e mais comodidade para o dia a dia.";

export const CATALOG: Family[] = [
  { id: "neo-up", slug: "neo-up", name: "Neo UP", subtitle: "Natural · Filtro UF", premium: false, intro: WAAS, colors: CORES, variants: [v("neo-up", "Neo UP", 400)] },
  {
    id: "neo-compact", slug: "neo-essentials", name: "Neo Compact", subtitle: "Multifuncional", premium: false, intro: ESSENTIALS, colors: CORES,
    variants: [v("neo-fit", "Neo FIT", 500), v("neo-touch", "Neo TOUCH", 600), v("neo-plus", "Neo PLUS", 700), v("neo-smart-h2", "Neo SMART H₂", 700)],
  },
  {
    id: "neo-ultra", slug: "neo-ultra", name: "Neo ULTRA", subtitle: "Alto Volume", premium: false, intro: ESSENTIALS, colors: CORES,
    variants: [v("neo-ultra", "Neo ULTRA", 1000), v("neo-ultra-spark", "Neo ULTRA SPARK", 1200), v("neo-ultra-spark-h2", "Neo ULTRA SPARK H₂", 1400)],
  },
  {
    id: "neo-max", slug: "neo-max", name: "Neo MAX", subtitle: "Coluna", premium: false, intro: ESSENTIALS, colors: CORES,
    variants: [v("neo-max", "Neo MAX", 1200), v("neo-max-spark", "Neo MAX SPARK", 1400), v("neo-max-spark-h2", "Neo MAX SPARK H₂", 1600)],
  },
  {
    id: "neo-prestige", slug: "neo-prestige", name: "Neo PRESTIGE", subtitle: "Embutido · Osmose Reversa", premium: true, intro: PREMIUM, colors: METALIZADO,
    variants: [v("neo-prestige", "Neo PRESTIGE", 1730), v("neo-prestige-spark", "Neo PRESTIGE SPARK", 1830), v("neo-prestige-spark-h2", "Neo PRESTIGE SPARK H₂", 1930)],
  },
  {
    id: "neo-prime", slug: "neo-prime", name: "Neo PRIME", subtitle: "Semi-Industrial · Osmose Reversa", premium: true, intro: PREMIUM, colors: METALIZADO,
    variants: [v("neo-prime", "Neo PRIME", 1700), v("neo-prime-spark", "Neo PRIME SPARK", 1800), v("neo-prime-spark-h2", "Neo PRIME SPARK H₂", 1900)],
  },
  {
    id: "neo-infinity", slug: "neo-infinity", name: "Neo INFINITY", subtitle: 'IPS 15,6" · Osmose Reversa', premium: true, intro: PREMIUM, colors: INOX,
    variants: [v("neo-infinity", "Neo INFINITY", 1700), v("neo-infinity-spark", "Neo INFINITY SPARK", 1800), v("neo-infinity-spark-h2", "Neo INFINITY SPARK H₂", 1900)],
  },
];

export const familyById = (id: string) => CATALOG.find((f) => f.id === id);
export const buyHref = (f: Family, variant: Variant) => ROUTES.comprarModelo(f.slug, variant.id);

/** Imagem do modelo na cor escolhida. Só a linha Essentials tem foto por cor. */
export const colorImage = (f: Family, variant: Variant, color: Color) => (f.premium ? variant.img : `/img/c/${variant.id}/${color.slug}.webp`);

export const specs = (variant: Variant): Specs => specsOf(variant.id)!;

/** O que a família oferece, somando todas as versões (para escolher os blocos da página). */
export function traits(f: Family) {
  const all = f.variants.map(specs);
  return {
    cold: all.some((s) => s.temperaturas.includes("Gelada")),
    gas: all.some((s) => s.gas),
    h2: all.some((s) => s.h2),
    panel: all.some((s) => s.painel !== "—"),
    app: all.some((s) => s.app),
  };
}
