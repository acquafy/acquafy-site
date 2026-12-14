import { old } from "./site";

// Dados do check-in (/buy/checkin-<família>?modelo=<versão>): os mesmos do site atual
// (CODE - Site Acquafy: lib/checkin-products.ts, lib/products.ts e components/CheckinProduct.tsx, textos em pt).
// Só a linguagem visual muda; produtos, preços, fotos, ficha técnica, filtros e o pedido continuam iguais.
// As fotos ficam em public/images, uma junção para public/images do site atual.

/* ── Preços (tabela oficial em USD; BRL = USD × 5) ─────────────────────── */
export const USD_TO_BRL = 5;
const PRICING_USD: Record<string, { sales: number; lease: number }> = {
  "neo-up": { sales: 400, lease: 40 },
  "neo-fit": { sales: 500, lease: 50 },
  "neo-touch": { sales: 600, lease: 60 },
  "neo-smart-h2": { sales: 700, lease: 70 },
  "neo-plus": { sales: 700, lease: 70 },
  "neo-ultra": { sales: 1000, lease: 100 },
  "neo-ultra-spark": { sales: 1200, lease: 120 },
  "neo-ultra-spark-h2": { sales: 1400, lease: 140 },
  "neo-max": { sales: 1200, lease: 120 },
  "neo-max-spark": { sales: 1400, lease: 140 },
  "neo-max-spark-h2": { sales: 1600, lease: 160 },
  "neo-infinity": { sales: 1700, lease: 170 },
  "neo-infinity-spark": { sales: 1800, lease: 180 },
  "neo-infinity-spark-h2": { sales: 1900, lease: 190 },
  "neo-prime": { sales: 1700, lease: 170 },
  "neo-prime-spark": { sales: 1800, lease: 180 },
  "neo-prime-spark-h2": { sales: 1900, lease: 190 },
  "neo-prestige": { sales: 1730, lease: 173 },
  "neo-prestige-spark": { sales: 1830, lease: 183 },
  "neo-prestige-spark-h2": { sales: 1930, lease: 193 },
  "acquafy-media": { sales: 2600, lease: 260 },
};
/** Taxa do pedido (R$ 125 = US$ 25), cobrada ao fazer o pedido na Acquafy Account. */
export const ORDER_FEE_BRL = 125;
export const priceBRL = (id: string) => (PRICING_USD[id]?.sales ?? 0) * USD_TO_BRL;
export const leaseBRL = (id: string) => (PRICING_USD[id]?.lease ?? 0) * USD_TO_BRL;
export const formatBRL = (v: number) => `R$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

/* ── Famílias, versões, cores e fotos ──────────────────────────────────── */
export type Colour = { gradient: string; name: string; slug: string };
export type Variant = { id: string; name: string; desc: string; img: string; slides?: string[][] };
export type Family = { slug: string; title: string; subtitle: string; isPremium: boolean; colors?: Colour[]; variants: Variant[] };

const v = (id: string, name: string, desc: string, slides?: string[][]): Variant => ({ id, name, desc, img: `/img/p/${id}.webp`, slides });

// slides[cor][posição]: /images/checkin/<família>/<versão>/<cor>/01.webp … (cores na ordem ap, cm, cz, bg, wt)
const positionSlides = (fam: string, id: string, count = 7) =>
  (["ap", "cm", "cz", "bg", "wt"] as const).map((c) => Array.from({ length: count }, (_, i) => `/images/checkin/${fam}/${id}/${c}/${String(i + 1).padStart(2, "0")}.webp`));
// Neo UP: as 5 fotos próprias (frente, 3/4, lateral, lateral oposta, 3/4 oposta) e, no meio, as traseiras fechada e
// aberta do corpo pequeno, as mesmas do Neo FIT (pasta "ZOK SMALL & MID LARGE ALL" → 03 fechada, 04 aberta SMALL)
const upSlides = () =>
  (["ap", "cm", "cz", "bg", "wt"] as const).map((c) => {
    const up = (n: string) => `/images/checkin/neo-up/neo-up/${c}/${n}.webp`;
    const fit = (n: string) => `/images/checkin/neo-essentials/neo-fit/${c}/${n}.webp`;
    return [up("01"), up("02"), up("03"), fit("04"), fit("05"), up("04"), up("05")];
  });
const singleSlides = (fam: string, id: string, count = 7) => [Array.from({ length: count }, (_, i) => `/images/checkin/${fam}/${id}/wt/${String(i + 1).padStart(2, "0")}.webp`)];

const ESSENTIALS: Colour[] = [
  { gradient: "linear-gradient(133deg, #1a3d4d 8%, #0d2530 89%)", name: "Azul Petróleo", slug: "ap" },
  { gradient: "linear-gradient(133deg, #8a96a0 8%, #4e5a63 89%)", name: "Cinza Metrópole", slug: "cm" },
  { gradient: "linear-gradient(133deg, #c8c8c8 8%, #888888 89%)", name: "Cinza", slug: "cz" },
  { gradient: "linear-gradient(133deg, #e8f2f6 8%, #c0d4dc 89%)", name: "Branco Glacial", slug: "bg" },
  { gradient: "linear-gradient(133deg, #ffffff 8%, #e0e0e0 89%)", name: "Branco", slug: "wt" },
];
const METALLIC: Colour[] = [{ gradient: "linear-gradient(133deg, #d8dadc 8%, #9ba0a5 89%)", name: "Metalizado", slug: "wt" }];
const INOX: Colour[] = [{ gradient: "linear-gradient(133deg, #c0c4c8 8%, #8a9098 89%)", name: "Inox", slug: "wt" }];

export const FAMILIES: Family[] = [
  { slug: "neo-up", title: "Neo UP", subtitle: "Natural · Filtro UF", isPremium: false, colors: ESSENTIALS, variants: [v("neo-up", "Neo UP", "Natural", upSlides())] },
  {
    slug: "neo-essentials", title: "Neo Compact", subtitle: "Multifuncional", isPremium: false, colors: ESSENTIALS,
    variants: [
      v("neo-fit", "Neo FIT", "", positionSlides("neo-essentials", "neo-fit")),
      v("neo-touch", "Neo TOUCH", "", positionSlides("neo-essentials", "neo-touch")),
      v("neo-plus", "Neo PLUS", "", positionSlides("neo-essentials", "neo-plus")),
      v("neo-smart-h2", "Neo SMART H₂", "H₂", positionSlides("neo-essentials", "neo-smart-h2")),
    ],
  },
  {
    slug: "neo-ultra", title: "Neo ULTRA", subtitle: "Alto Volume", isPremium: false, colors: ESSENTIALS,
    variants: [
      v("neo-ultra", "Neo ULTRA", "", positionSlides("neo-ultra", "neo-ultra")),
      v("neo-ultra-spark", "Neo ULTRA SPARK", "Gás", positionSlides("neo-ultra", "neo-ultra-spark")),
      v("neo-ultra-spark-h2", "Neo ULTRA SPARK H₂", "Gás + H₂", positionSlides("neo-ultra", "neo-ultra-spark-h2")),
    ],
  },
  {
    slug: "neo-max", title: "Neo MAX", subtitle: "Coluna", isPremium: false, colors: ESSENTIALS,
    variants: [
      v("neo-max", "Neo MAX", "", positionSlides("neo-max", "neo-max")),
      v("neo-max-spark", "Neo MAX SPARK", "Gás", positionSlides("neo-max", "neo-max-spark")),
      v("neo-max-spark-h2", "Neo MAX SPARK H₂", "Gás + H₂", positionSlides("neo-max", "neo-max-spark-h2")),
    ],
  },
  {
    slug: "neo-prestige", title: "Neo PRESTIGE", subtitle: "Embutido · Osmose Reversa", isPremium: true, colors: METALLIC,
    variants: [v("neo-prestige", "Neo PRESTIGE", ""), v("neo-prestige-spark", "Neo PRESTIGE SPARK", "Gás"), v("neo-prestige-spark-h2", "Neo PRESTIGE SPARK H₂", "Gás + H₂")],
  },
  {
    slug: "neo-prime", title: "Neo PRIME", subtitle: "Semi-Industrial · Osmose Reversa", isPremium: true, colors: METALLIC,
    variants: [
      v("neo-prime", "Neo PRIME", "", singleSlides("neo-prime", "neo-prime", 6)),
      v("neo-prime-spark", "Neo PRIME SPARK", "Gás", singleSlides("neo-prime", "neo-prime-spark", 6)),
      v("neo-prime-spark-h2", "Neo PRIME SPARK H₂", "Gás + H₂", singleSlides("neo-prime", "neo-prime-spark-h2", 6)),
    ],
  },
  {
    slug: "neo-infinity", title: "Neo INFINITY", subtitle: 'IPS 15,6" · Osmose Reversa', isPremium: true, colors: INOX,
    variants: [
      v("neo-infinity", "Neo INFINITY", "", singleSlides("neo-infinity", "neo-infinity")),
      v("neo-infinity-spark", "Neo INFINITY SPARK", "Gás", singleSlides("neo-infinity", "neo-infinity-spark")),
      v("neo-infinity-spark-h2", "Neo INFINITY SPARK H₂", "Gás + H₂", singleSlides("neo-infinity", "neo-infinity-spark-h2")),
    ],
  },
  { slug: "acquafy-media", title: "Acquafy Media", subtitle: "Totem Digital · Media Network", isPremium: true, variants: [v("acquafy-media", "Acquafy Media", "Totem Digital")] },
];

export const familyBySlug = (slug: string) => FAMILIES.find((f) => f.slug === slug);

/* ── Linhas: os botões de pedido de cada linha levam ao check-in de um produto; ali aparecem todos os produtos da linha.
 *    Essentials: lista única (UP, FIT, TOUCH, PLUS, SMART H₂). Professional e Platinum: primeiro o modelo, embaixo a versão. ── */
const LINES: { flat: boolean; slugs: string[] }[] = [
  { flat: true, slugs: ["neo-up", "neo-essentials"] },
  { flat: false, slugs: ["neo-ultra", "neo-max"] },
  { flat: false, slugs: ["neo-infinity", "neo-prestige", "neo-prime"] },
];
export const lineOf = (slug: string): { flat: boolean; families: Family[] } => {
  const l = LINES.find((x) => x.slugs.includes(slug));
  if (!l) return { flat: true, families: FAMILIES.filter((f) => f.slug === slug) };
  return { flat: l.flat, families: l.slugs.map((x) => FAMILIES.find((f) => f.slug === x)!).filter(Boolean) };
};
/** Nome curto da versão dentro do modelo: "Neo MAX SPARK" em Neo MAX → "SPARK"; a base → "Standard". */
export const versionName = (f: Family, v: Variant) => v.name.replace(f.title, "").trim() || "Standard";

/* ── Ficha técnica ─────────────────────────────────────────────────────── */
export type Spec = {
  formato: string; dim: [number, number, number]; moldura: [number, number] | null; funcoes: string; temperaturas: string;
  gas: boolean; h2: boolean; painel: string; app: boolean; iot: boolean; wifi: boolean; uv: boolean; filtragem: string; tanque: string; material: string;
};
type D = Pick<Spec, "dim" | "moldura">;
const PEQ: D = { dim: [43.5, 29.4, 23.04], moldura: null };
const MED: D = { dim: [43.5, 29.4, 29.74], moldura: null };
const ULT: D = { dim: [43.5, 29.4, 50], moldura: null };
const MAXD: D = { dim: [118.4, 29.4, 50], moldura: null };
const MEDIA: D = { dim: [211.38, 64.4, 30.6], moldura: null };
const INF: D = { dim: [60, 28, 36.8], moldura: null };
const PRES: D = { dim: [43, 50, 38], moldura: [48, 55] };
const PRIM: D = { dim: [43, 50, 38], moldura: null };
const T = "Natural, Gelada e Quente";
const UF = "4 Filtros UF de Alta Performance";
const RO = "4 Filtros RO / Osmose Reversa";
const LED = 'LED Touch 10.1"';
const IPS = 'LCD IPS Touch 15.6"';
const ess = (d: D, formato: string, funcoes: string, gas: boolean, h2: boolean, tanque: string, filtragem = h2 ? RO : UF): Spec => ({
  formato, ...d, funcoes, temperaturas: T, gas, h2, painel: LED, app: true, iot: true, wifi: true, uv: true, filtragem, tanque, material: "Acabamento premium",
});
const pre = (d: D, formato: string, funcoes: string, gas: boolean, h2: boolean): Spec => ({
  formato, ...d, funcoes, temperaturas: T, gas, h2, painel: IPS, app: true, iot: true, wifi: true, uv: true, filtragem: RO, tanque: "3000ml", material: "Aço inox",
});
export const SPECS: Record<string, Spec> = {
  "neo-up": { formato: "Bancada ou Parede", ...PEQ, funcoes: "—", temperaturas: "Natural", gas: false, h2: false, painel: "—", app: false, iot: false, wifi: false, uv: false, filtragem: UF, tanque: "—", material: "Acabamento premium" },
  "neo-fit": ess(PEQ, "Bancada ou Parede", "", false, false, "400ml"),
  "neo-smart-h2": ess(MED, "Bancada", "", false, true, "800ml"),
  "neo-touch": ess(MED, "Bancada", "", false, false, "800ml"),
  "neo-plus": ess(MED, "Bancada", "", false, false, "1500ml"),
  "neo-ultra": ess(ULT, "Bancada", "", false, false, "3000ml"),
  "neo-ultra-spark": ess(ULT, "Bancada", "", true, false, "3000ml"),
  "neo-ultra-spark-h2": ess(ULT, "Bancada", "", true, true, "3000ml"),
  "neo-max": ess(MAXD, "Coluna", "", false, false, "3000ml"),
  "neo-max-spark": ess(MAXD, "Coluna", "", true, false, "3000ml"),
  "neo-max-spark-h2": ess(MAXD, "Coluna", "", true, true, "3000ml"),
  "neo-infinity": pre(INF, "Bancada", "", false, false),
  "neo-infinity-spark": pre(INF, "Bancada", "", true, false),
  "neo-infinity-spark-h2": pre(INF, "Bancada", "", true, true),
  "neo-prestige": pre(PRES, "Embutido", "", false, false),
  "neo-prestige-spark": pre(PRES, "Embutido", "", true, false),
  "neo-prestige-spark-h2": pre(PRES, "Embutido", "", true, true),
  "neo-prime": pre(PRIM, "Bancada", "", false, false),
  "neo-prime-spark": pre(PRIM, "Bancada", "", true, false),
  "neo-prime-spark-h2": pre(PRIM, "Bancada", "", true, true),
  "acquafy-media": { formato: "Totem Digital", ...MEDIA, funcoes: "—", temperaturas: "Natural e Gelada", gas: false, h2: false, painel: 'Samsung Business 43" 24/7', app: true, iot: true, wifi: true, uv: true, filtragem: UF, tanque: "5.000ml", material: "Aço inox" },
};
/** Ficha extra do Acquafy Media. */
export const MEDIA_EXTRA = [
  ["Tanque de Água Natural", "10.000ml"],
  ["Sensores de Proximidade", "2 (copos e garrafas)"],
  ["Computador", "Ultra Rápido com Gestão de Mídia"],
  ["Plataforma de Mídia", "Digital + Receita Recorrente"],
] as const;
export const HAS_COMPRESSOR = (id: string) => /^(neo-ultra|neo-max|neo-infinity|neo-prestige|neo-prime|acquafy-media)/.test(id);
export const cm = (n: number) => String(n).replace(".", ",");

/* ── Filtros ───────────────────────────────────────────────────────────── */
const F = {
  ppf: { code: "PPF", title: "PPF — Polipropileno", img: "/images/filters/PPF.webp", desc: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
  acf: { code: "ACF", title: "ACF — Carvão Ativado Anti-Escala", img: "/images/filters/ACF.webp", desc: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
  uff: { code: "UFF", title: "UFF — Ultrafiltração", img: "/images/filters/UFF.webp", desc: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias." },
  rof: { code: "ROF", title: "ROF — Osmose Reversa", img: "/images/filters/ROF.webp", desc: "Sistema de osmose reversa, desenvolvido para quem quer ou precisa consumir uma água de alta pureza." },
  aaf: { code: "AAF", title: "AAF — Alcalino Antioxidante", img: "/images/filters/AAF.webp", desc: "Ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio." },
};
export const filterSet = (ro: boolean) => ({
  label: ro ? RO : UF,
  description: ro
    ? "Com Osmose Reversa e 4 elementos filtrantes em sequência, este sistema entrega uma água de alta pureza, alcalina e antioxidante."
    : "Com Ultrafiltração e 4 elementos filtrantes em sequência, este sistema retém impurezas e cloro e deixa a água alcalina e antioxidante.",
  bullets: [
    { bold: "Segurança Total:", text: " Remoção de patógenos, metais e excesso de minerais inorgânicos (calcário)." },
    { bold: "Equilíbrio Metabólico:", text: " pH alcalino adaptado à fonte de entrada." },
    { bold: "Poder Antioxidante:", text: " Água ionizada que auxilia na regeneração celular." },
  ],
  filters: ro ? [F.ppf, F.acf, F.rof, F.aaf] : [F.ppf, F.acf, F.uff, F.aaf],
  banner: ro ? "/images/checkin/banner-filtros-rof.webp" : "/images/checkin/banner-filtros-uff.webp",
});

/* ── Textos ────────────────────────────────────────────────────────────── */
export const TXT = {
  lease: "Leasing",
  compra: "Encomendar",
  financiar: "Financiar",
  emBreve: "Em breve",
  perMonth: "/mês",
  finNote: "Pagamento em 36 parcelas mensais. Consulte condições no momento da compra.",
  parcelaDesc: "Em 36 parcelas mensais",
  ficha: "Ficha técnica",
  mais: "Demais funcionalidades",
  menos: "Ocultar funcionalidades",
  cores: "Cores",
  filtros: "Filtros de Alta Performance",
  beneficios: "Tabela de Benefícios",
  garantias: "Garantias",
  garantiaTitulo: "Garantia do Purificador",
  garantiaDesc: "1 ano de garantia de fábrica contra defeitos de fabricação. Suporte técnico especializado incluso.",
  vidaTitulo: "Vida útil dos Filtros",
  vidaDesc: "Filtros com duração de 12 meses ou conforme indicação do sistema de monitoramento do APP.",
  resumo: "Resumo do pedido",
  taxa: "Taxa do pedido · paga hoje",
  purchase:
    "Na próxima etapa você cria sua Acquafy Account, informa o endereço e paga a taxa. Ela é abatida do total; o saldo é cobrado antes da entrega. Frete grátis. Cancele em até 7 dias, antes de começarmos a preparar o pedido, e receba tudo de volta.",
  leaseNote:
    "Na próxima etapa você cria sua Acquafy Account, informa o endereço e paga a taxa, que reserva sua locação. A mensalidade começa com o acordo de locação. Cancele em até 7 dias, antes da primeira mensalidade, e receba a taxa de volta.",
  share: "Compartilhar",
  copied: "Link copiado",
  inStock: (d: number) => `Disponível agora · entrega em até ${d} dias`,
  madeToOrder: (w: number) => `Sob encomenda · entrega em cerca de ${w} semanas`,
  encomendar: "Encomendar",
  imgPrev: "Imagem anterior",
  imgNext: "Próxima imagem",
};

/* ── Pedido: a configuração segue para a Acquafy Account (portal do site atual) ── */
export const orderHref = (o: { product: string; lease: boolean; image: string; color?: string }) =>
  old(
    "/app/pedido?" +
      new URLSearchParams({ product: o.product, mode: o.lease ? "lease" : "purchase", currency: "brl", image: o.image, ...(o.color ? { color: o.color } : {}) }).toString(),
  );
export const STOCK_URL = "/api/stock"; // app/api/stock/route.ts repassa o estoque do portal
export const FLOW_LINKS = { outro: old("/buy"), pedidos: old("/app/pedidos"), ajuda: old("/central-de-suporte") };
