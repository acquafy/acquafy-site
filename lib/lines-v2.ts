import { ROUTES } from "@/lib/site";
import { ESSENTIALS, PROFESSIONAL, PREMIUM, type Item } from "@/lib/pages-v2";
import type { Slide } from "@/lib/home-v2";

// Páginas das linhas no padrão da página de modelo da Tesla (tesla.com/model3), com os dados e a identidade da Acquafy:
// banner → "Conheça a linha" (cartões altos com ambientes) → "Explore os modelos" (abas, foto de estúdio e 3 números)
// → diferenciais (lista + imagem) → app conectado → filtragem → especificações (abas + tabela) → chamada final com foto.
// Dados técnicos: os mesmos da tabela de comparação do site atual (components/CompareProductos.tsx).

const buy = (familia: string, modelo: string) => ROUTES.comprarModelo(familia, modelo);
const demo = (id: string) => `/demo?produto=${id}`;

export type Model = {
  id: string;
  name: string;
  buy: string;
  more: string;
  formato: string;
  altura: string;
  largura: string;
  profundidade: string;
  moldura?: string;
  baseCopo?: string;
  funcoes: string;
  temperaturas: string;
  gas: boolean;
  h2: boolean;
  painel: string;
  filtragem: string;
  tanque: string;
  material: string;
  conectado: boolean;
};
export type Group = { name: string; kind: string; versions: Model[] };
export type Stat = { value: string; label: string };

type Dims = Pick<Model, "altura" | "largura" | "profundidade" | "moldura" | "baseCopo">;
const PEQUENOS: Dims = { altura: "43,5 cm", largura: "29,4 cm", profundidade: "23,04 cm" };
const MEDIOS: Dims = { altura: "43,5 cm", largura: "29,4 cm", profundidade: "29,74 cm" };
const ULTRA: Dims = { altura: "43,5 cm", largura: "29,4 cm", profundidade: "50 cm" };
const MAX: Dims = { altura: "118,4 cm", largura: "29,4 cm", profundidade: "50 cm", baseCopo: "77,76 cm" };
const INFINITY: Dims = { altura: "60 cm", largura: "28 cm", profundidade: "36,8 cm" };
const PRESTIGE: Dims = { altura: "43 cm", largura: "50 cm", profundidade: "38 cm", moldura: "48 × 55 cm" };
const PRIME: Dims = { altura: "43 cm", largura: "50 cm", profundidade: "38 cm" };
const MEDIA: Dims = { altura: "211,38 cm", largura: "64,4 cm", profundidade: "30,6 cm" };

const UF = "4 Filtros UF de Alta Performance";
const RO = "4 Filtros RO / Osmose Reversa de Alta Performance";
const TEMPS = "Natural, Gelada e Quente";
const LED = 'LED Touch 10,1"';
const IPS = 'LCD IPS Touch 15,6"';

const m = (id: string, name: string, familia: string, dims: Dims, rest: Omit<Model, "id" | "name" | "buy" | "more" | keyof Dims>): Model => ({ id, name, buy: buy(familia, id), more: demo(id), ...dims, ...rest });
const std = { gas: false, h2: false, conectado: true };

/** As três versões (Standard, SPARK e SPARK H₂) de uma família com os mesmos dados de base. */
function trio(base: string, label: string, familia: string, dims: Dims, rest: Omit<Model, "id" | "name" | "buy" | "more" | "funcoes" | "gas" | "h2" | keyof Dims>): Model[] {
  return [
    m(base, `Neo ${label}`, familia, dims, { ...rest, funcoes: "", gas: false, h2: false }),
    m(`${base}-spark`, `Neo ${label} SPARK`, familia, dims, { ...rest, funcoes: "", gas: true, h2: false }),
    m(`${base}-spark-h2`, `Neo ${label} SPARK H₂`, familia, dims, { ...rest, funcoes: "", gas: true, h2: true, ...(rest.filtragem === UF ? { filtragem: RO } : {}) }),
  ];
}

const ESS_MODELS: Group[] = [
  { name: "Neo UP", kind: "Bancada ou Parede", versions: [m("neo-up", "Neo UP", "neo-up", PEQUENOS, { formato: "Bancada ou Parede", funcoes: "—", temperaturas: "Natural", gas: false, h2: false, painel: "—", filtragem: UF, tanque: "—", material: "Acabamento premium", conectado: false })] },
  { name: "Neo FIT", kind: "Bancada ou Parede", versions: [m("neo-fit", "Neo FIT", "neo-essentials", PEQUENOS, { ...std, formato: "Bancada ou Parede", funcoes: "", temperaturas: TEMPS, painel: LED, filtragem: UF, tanque: "400 ml", material: "Acabamento premium" })] },
  { name: "Neo TOUCH", kind: "Bancada", versions: [m("neo-touch", "Neo TOUCH", "neo-essentials", MEDIOS, { ...std, formato: "Bancada", funcoes: "", temperaturas: TEMPS, painel: LED, filtragem: UF, tanque: "800 ml", material: "Acabamento premium" })] },
  { name: "Neo PLUS", kind: "Bancada", versions: [m("neo-plus", "Neo PLUS", "neo-essentials", MEDIOS, { ...std, formato: "Bancada", funcoes: "", temperaturas: TEMPS, painel: LED, filtragem: UF, tanque: "1.500 ml", material: "Acabamento premium" })] },
  { name: "Neo SMART H₂", kind: "Bancada", versions: [m("neo-smart-h2", "Neo SMART H₂", "neo-essentials", MEDIOS, { formato: "Bancada", funcoes: "", temperaturas: TEMPS, gas: false, h2: true, conectado: true, painel: LED, filtragem: RO, tanque: "800 ml", material: "Acabamento premium" })] },
];

const PRO_MODELS: Group[] = [
  { name: "Neo ULTRA", kind: "Bancada", versions: trio("neo-ultra", "ULTRA", "neo-ultra", ULTRA, { formato: "Bancada", temperaturas: TEMPS, painel: LED, filtragem: UF, tanque: "3.000 ml", material: "Acabamento premium", conectado: true }) },
  { name: "Neo MAX", kind: "Coluna", versions: trio("neo-max", "MAX", "neo-max", MAX, { formato: "Coluna", temperaturas: TEMPS, painel: LED, filtragem: UF, tanque: "3.000 ml", material: "Acabamento premium", conectado: true }) },
];

const PLAT_MODELS: Group[] = [
  { name: "Neo INFINITY", kind: "Bancada", versions: trio("neo-infinity", "INFINITY", "neo-infinity", INFINITY, { formato: "Bancada", temperaturas: TEMPS, painel: IPS, filtragem: RO, tanque: "3.000 ml", material: "Aço inox", conectado: true }) },
  { name: "Neo PRESTIGE", kind: "Embutido", versions: trio("neo-prestige", "PRESTIGE", "neo-prestige", PRESTIGE, { formato: "Embutido", temperaturas: TEMPS, painel: IPS, filtragem: RO, tanque: "3.000 ml", material: "Aço inox", conectado: true }) },
  { name: "Neo PRIME", kind: "Bancada", versions: trio("neo-prime", "PRIME", "neo-prime", PRIME, { formato: "Bancada", temperaturas: TEMPS, painel: IPS, filtragem: RO, tanque: "3.000 ml", material: "Aço inox", conectado: true }) },
  // Neo Media: o produto é da linha Platinum; o Corporate Media é a plataforma de mídia que roda nele (página própria).
  // Dados: ficha do Acquafy Media (lib/checkin.ts e lib/specs.ts)
  { name: "Neo Media", kind: "Totem Digital", versions: [m("acquafy-media", "Neo Media", "acquafy-media", MEDIA, { formato: "Totem Digital", funcoes: "", temperaturas: "Natural e Gelada", gas: false, h2: false, painel: 'Samsung Business 24/7 43"', filtragem: UF, tanque: "5.000 ml", material: "Aço inox", conectado: true })] },
];

/** Os três números grandes do modelo (como alcance, aceleração e porta-malas na Tesla). */
export function stats(x: Model): Stat[] {
  // largura, altura e profundidade são um item só (Dimensões)
  const cm = (v: string) => v.replace(/\s*cm$/, "");
  const dim: Stat = { value: `${cm(x.largura)} × ${cm(x.altura)} × ${x.profundidade}`, label: "Largura × Altura × Profundidade" };
  if (x.funcoes === "—") return [{ value: "4", label: "Filtros UF" }, { value: x.temperaturas, label: "Temperatura" }, dim];
  const [kind, size] = x.painel.split(/ (?=[\d,]+"$)/);
  return [
    { value: x.tanque, label: "Reservatório" },
    { value: size ?? x.painel, label: kind ? `Tela ${kind}` : "Tela" },
    dim,
  ];
}

/** Linhas da tabela de especificações, em dois grupos (como "Desempenho" e "Dimensões" na Tesla). */
export function specRows(x: Model): { title: string; rows: [string, string][] }[] {
  const yes = (b: boolean) => (b ? "Sim" : "Não");
  return [
    {
      title: "Recursos",
      rows: [
        ["Temperaturas", x.temperaturas],
        ["Água com gás (SPARK)", yes(x.gas)],
        ["Água hidrogenada (H₂)", yes(x.h2)],
        ["Tela", x.painel],
        ["App, Wi-Fi e IoT", yes(x.conectado)],
        ["Filtragem", x.filtragem],
      ],
    },
    {
      title: "Dimensões e acabamento",
      rows: [
        ["Formato", x.formato],
        ...(x.moldura ? ([["Moldura (A × L)", x.moldura]] as [string, string][]) : []),
        ["Altura", x.baseCopo ? `${x.altura} (base do copo: ${x.baseCopo})` : x.altura],
        ["Largura", x.largura],
        ["Profundidade", x.profundidade],
        ["Reservatório", x.tanque],
        ["Acabamento", x.material],
      ],
    },
  ];
}

export type Line = {
  name: string; // "Linha Neo Essentials"
  short: string; // "Neo Essentials"
  slides: Slide[];
  strip: Item[];
  meet: { title: string; text: string; cards: (Item & { img?: string; frame?: MeetFrame })[] };
  models: Group[];
  features: { title: string; text: string; items: Item[]; note?: string };
  app: { title: string; text: string; items: string[] };
  /** `onlyRO`: a linha só tem osmose reversa (o 3º estágio mostra só o ROF) */
  filters: { title: string; text: string; onlyRO?: boolean };
  cta: { title: string; text: string; action: { label: string; href: string }; img: string };
};

/** Onde o produto está na foto (frações): centro x, topo e base. Enquadra todas as fotos com o produto no mesmo tamanho e base. */
/** h e b (opcionais): altura do produto e posição da base no cartão (frações); sem eles, o padrão da Essentials. */
export type MeetFrame = { cx: number; top: number; bottom: number; ratio: number; h?: number; b?: number };
const ESS_MEET: { img: string; frame: MeetFrame }[] = [
  { img: "up", frame: { cx: 0.497, top: 0.276, bottom: 0.595, ratio: 2102 / 2610 } },
  { img: "fit", frame: { cx: 0.49, top: 0.354, bottom: 0.625, ratio: 2148 / 2666 } },
  { img: "touch", frame: { cx: 0.524, top: 0.339, bottom: 0.603, ratio: 2126 / 2640 } },
  { img: "plus", frame: { cx: 0.504, top: 0.318, bottom: 0.61, ratio: 2168 / 2692 } },
  { img: "smart-h2", frame: { cx: 0.496, top: 0.306, bottom: 0.617, ratio: 2088 / 2592 } },
].map((m) => ({ ...m, img: `/site/linha/essentials/meet-${m.img}.webp` }));

export const LINE_ESSENTIALS: Line = {
  name: "Linha Neo Essentials",
  short: "Neo Essentials",
  slides: ESSENTIALS.slides,
  strip: ESSENTIALS.strip,
  meet: {
    title: "Conheça a Linha Neo Essentials",
    text: ESSENTIALS.places.text,
    // um produto por cartão, na ordem do site (UP, FIT, TOUCH, PLUS, SMART H₂), todos com o mesmo tamanho e posição
    cards: ESSENTIALS.places.items.map((it, k) => ({ ...it, ...ESS_MEET[k] })),
  },
  models: ESS_MODELS,
  features: { title: "Principais diferenciais da linha", text: ESSENTIALS.models.text, items: ESSENTIALS.diffs },
  app: { title: ESSENTIALS.app.title, text: "Controle total do seu purificador, na palma da mão.", items: ESSENTIALS.app.items },
  filters: { title: `${ESSENTIALS.filters.title} ${ESSENTIALS.filters.accent}`, text: ESSENTIALS.filters.text },
  cta: { title: ESSENTIALS.cta.title, text: ESSENTIALS.cta.text, action: ESSENTIALS.cta.action, img: "/site/banners/home-essentials.webp" },
};

export const LINE_PROFESSIONAL: Line = {
  name: "Linha Neo Professional",
  short: "Neo Professional",
  slides: PROFESSIONAL.slides,
  strip: PROFESSIONAL.strip,
  meet: { title: "Conheça a Linha Neo Professional", text: PROFESSIONAL.places.text, cards: PROFESSIONAL.places.items },
  models: PRO_MODELS,
  features: { title: "Principais diferenciais da linha", text: PROFESSIONAL.models.text, items: PROFESSIONAL.diffs, note: PROFESSIONAL.diffsNote },
  app: { title: PROFESSIONAL.app.title, text: "Gestão inteligente do equipamento, de qualquer lugar.", items: PROFESSIONAL.app.items },
  filters: { title: `${PROFESSIONAL.filters.title} ${PROFESSIONAL.filters.accent}`, text: PROFESSIONAL.filters.text },
  cta: { title: PROFESSIONAL.cta.title, text: PROFESSIONAL.cta.text, action: PROFESSIONAL.cta.action, img: "/site/banners/home-professional.webp" },
};

export const LINE_PLATINUM: Line = {
  name: "Linha Neo Platinum",
  short: "Neo Platinum",
  slides: PREMIUM.slides,
  strip: PREMIUM.strip,
  meet: { title: "Conheça a Linha Neo Platinum", text: PREMIUM.places.text, cards: PREMIUM.places.items },
  models: PLAT_MODELS,
  // descrição base da linha (02/12/2026): vai nos blocos de baixo, não no banner
  features: { title: "A expressão máxima do design e da tecnologia.", text: "Design sofisticado, acabamento em aço inox e tecnologia avançada para residências de alto padrão, empresas e projetos arquitetônicos exclusivos.", items: PREMIUM.diffs, note: PREMIUM.diffsNote },
  app: { title: "App Acquafy com IA e Voz", text: "Controle, monitoramento e diagnósticos remotos.", items: PROFESSIONAL.app.items },
  filters: { title: "Tecnologia de Filtragem Acquafy", text: "Quatro estágios de filtragem com osmose reversa. Água pura, segura e de alta qualidade.", onlyRO: true },
  cta: { title: PREMIUM.cta.title, text: PREMIUM.cta.text, action: PREMIUM.cta.action, img: "/site/banners/home-premium.webp" },
};
