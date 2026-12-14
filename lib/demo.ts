import { CATALOG, buyHref, specs, traits, type Family } from "./catalog";
import { featureSections, numbers, waterTypes } from "./product-content";
import { brl, linePage, ROUTES } from "./site";

// Dados da demonstração 3D (/demo): um produto por família Neo, com os capítulos que aparecem na rolagem.
// Os textos vêm dos mesmos lugares das páginas de produto (lib/catalog, lib/product-content, lib/specs).

/** Tipo de capítulo: define o enquadramento e o efeito da câmera em public/demo/engine.js. */
export type DemoKind = "agua" | "painel" | "ai" | "app" | "filtros" | "waas" | "numeros" | "cores" | "versoes";

export type DemoChapter = {
  id: string;
  kind: DemoKind;
  eyebrow: string;
  title: string;
  text?: string;
  items?: string[];
  stats?: { value: string; label: string }[];
};

export type DemoLine = "Essentials" | "Premium" | "Media";

/** Cada versão é um modelo na tela: arquivo 3D, tela do painel e foto de referência próprios. */
export type DemoVariant = {
  id: string;
  name: string;
  funcoes: string;
  price: string;
  lease: string;
  href: string;
  model: string;
  /** Imagem da tela (null = a tela que já vem no arquivo 3D). */
  screen: string | null;
  img: string;
};

export type DemoColour = { name: string; gradient: string; hex: string | null };

export type DemoProduct = {
  id: string;
  name: string;
  /** Linha do produto, para a barra de troca (Essentials · Premium · Media). */
  line: DemoLine;
  subtitle: string;
  from: string;
  model: string;
  fallback: string;
  /** Material do corpo que recebe a cor escolhida (só a linha Essentials troca de cor). */
  body: string | null;
  colours: DemoColour[];
  /** Cor inicial: o Branco, quando a família tem. */
  colour: number;
  buy: string;
  more: string;
  variants: DemoVariant[];
  chapters: DemoChapter[];
};

// Arquivos 3D em public/demo/models. A Neo Compact usa o modelo do Neo FIT (primeira versão da família).
const MODEL: Record<string, string> = {
  "neo-up": "neo-up",
  "neo-compact": "neo-fit",
  "neo-ultra": "neo-ultra",
  "neo-max": "neo-max",
  "neo-prestige": "neo-prestige",
  "neo-prime": "neo-prime",
  "neo-infinity": "neo-infinity",
};

// Tela de cada versão Premium (mesmas telas das fotos do site): sem gás e H₂, com gás, com gás e H₂.
// Os Essentials usam o painel que já vem no arquivo 3D (o mesmo das fotos de todas as versões).
const PREMIUM_SCREEN = (id: string) =>
  id.endsWith("-spark-h2") ? "/demo/screens/premium-spark-h2.webp" : id.endsWith("-spark") ? "/demo/screens/premium-spark.webp" : "/demo/screens/premium.webp";

// Cor do corpo no 3D para cada cor da linha Essentials (lib/catalog → CORES).
/** Cor do corpo no 3D para cada cor do catálogo (também usada nas páginas de linha). */
// Cores medidas nas fotos de referência do check-in (vista 3/4), na mesma escala em que o branco #eef0f2 já está certo
export const HEX: Record<string, string> = { wt: "#eef0f2", bg: "#a7c8de", cz: "#b8b7b7", cm: "#43484c", ap: "#2d3941" };

const EYEBROW: Record<string, string> = {
  painel: "Painel",
  ai: "Acquafy AI",
  app: "App Acquafy",
  filtros: "Filtragem",
  waas: "Acquafy WaaS",
};

function chapters(f: Family): DemoChapter[] {
  const s = specs(f.variants[0]);
  const t = traits(f);
  const list: DemoChapter[] = [];

  list.push({
    id: "agua",
    kind: "agua",
    eyebrow: "Tipos de água",
    title: "A água perfeita para cada momento",
    items: waterTypes(f).map((w) => w.label + (w.note ? ` · ${w.note}` : "")),
    stats: [
      ...(s.funcoes === "—" ? [{ value: "Natural", label: "Água natural filtrada" }] : []),
      { value: s.tanque === "—" ? "Sem tanque" : s.tanque.replace("000ml", " L").replace("ml", " ml"), label: s.tanque === "—" ? "Direto da rede" : "Tanque de água gelada" },
      { value: s.formato, label: "Instalação" },
    ],
  });

  for (const sec of featureSections(f)) {
    list.push({
      id: sec.id,
      kind: sec.id as DemoKind,
      eyebrow: EYEBROW[sec.id] ?? sec.id,
      title: sec.id === "waas" ? sec.title : sec.title.replace(" — ", ": "),
      text: sec.id === "waas" ? undefined : sec.text,
      items: sec.items.slice(0, 5).map((i) => (i.text && sec.id !== "filtros" ? `${i.title} · ${i.text}` : i.title)),
    });
  }

  const n = numbers(f);
  list.push({
    id: "numeros",
    kind: "numeros",
    eyebrow: "Desempenho",
    title: n.title,
    text: n.text,
    stats: n.items.map((i) => ({ value: i.value + (i.unit ?? ""), label: i.label })),
  });

  list.push({
    id: "cores",
    kind: "cores",
    eyebrow: f.colors.length > 1 ? "Cores" : "Acabamento",
    title: f.colors.length > 1 ? `${f.colors.length} cores para o seu ambiente` : f.colors[0].name,
    text: f.colors.length > 1 ? "Toque numa cor para ver o produto com ela." : s.material,
  });

  list.push({
    id: "versoes",
    kind: "versoes",
    eyebrow: t.panel ? "Versões" : "Compra ou assinatura",
    title: `Escolha o seu ${f.name}`,
    text: "Compra à vista ou Lease mensal no modelo Acquafy WaaS.",
  });
  return list;
}

const NEO: DemoProduct[] = CATALOG.map((f) => ({
  id: f.id,
  name: f.name,
  line: f.premium ? "Premium" : "Essentials",
  subtitle: f.subtitle,
  from: `A partir de ${brl(f.variants[0].usd)}`,
  model: `/demo/models/${MODEL[f.id]}.glb`,
  fallback: f.variants[0].img,
  body: f.premium ? null : "Plastico_Branco",
  colours: f.colors.map((c) => ({ name: c.name, gradient: c.gradient, hex: f.premium ? null : HEX[c.slug] ?? null })),
  colour: Math.max(0, f.colors.findIndex((c) => c.slug === "wt")),
  buy: buyHref(f, f.variants[0]),
  more: linePage(f.id),
  variants: f.variants.map((v) => ({
    id: v.id,
    name: v.name,
    funcoes: specs(v).funcoes === "—" ? "Água natural" : "",
    price: brl(v.usd),
    lease: `${brl(v.usd / 10)}/mês`,
    href: buyHref(f, v),
    model: `/demo/models/${MODEL[f.id]}.glb`,
    screen: f.premium ? PREMIUM_SCREEN(v.id) : null,
    img: v.img,
  })),
  chapters: chapters(f),
}));

// Acquafy Media: textos da página atual (components/NeoMediaFeatures) e preço do check-in (lib/products: US$ 2.600).
const MEDIA_USD = 2600;
const MEDIA_HREF = ROUTES.comprarModelo("acquafy-media", "acquafy-media");
const MEDIA: DemoProduct = {
  id: "acquafy-media",
  name: "Acquafy Media",
  line: "Media",
  subtitle: "Totem Digital · Media Network",
  from: `A partir de ${brl(MEDIA_USD)}`,
  model: "/demo/models/neo-media.glb",
  fallback: "/img/p/acquafy-media.webp",
  body: null,
  colours: [{ name: "Inox", gradient: "linear-gradient(133deg, #c0c4c8 8%, #8a9098 89%)", hex: null }],
  colour: 0,
  buy: MEDIA_HREF,
  more: linePage("acquafy-media"),
  variants: [
    {
      id: "acquafy-media",
      name: "Acquafy Media",
      funcoes: "Totem Digital",
      price: brl(MEDIA_USD),
      lease: `${brl(MEDIA_USD / 10)}/mês`,
      href: MEDIA_HREF,
      model: "/demo/models/neo-media.glb",
      // tela da foto do site (o arquivo 3D só traz um fundo azul provisório)
      screen: "/demo/screens/media.webp",
      img: "/img/p/acquafy-media.webp",
    },
  ],
  chapters: [
    {
      id: "painel",
      kind: "painel",
      eyebrow: "Media Network",
      title: "Água + Media Digital + Receita Recorrente",
      text: "Transforme locais públicos em pontos de hidratação, mídia e negócios.",
      items: ["Receita com anúncios", "QR Codes e vendas Neo", "Receita recorrente"],
    },
    {
      id: "ai",
      kind: "ai",
      eyebrow: "Plataforma",
      title: "Dashboard do operador",
      text: "Gerencie campanhas, usuários, vendas e indicadores em um painel completo e intuitivo.",
      items: ["AI + Dados operacionais", "Insights para manutenção, performance, uso e expansão da rede"],
    },
    {
      id: "waas",
      kind: "waas",
      eyebrow: "Acquafy Media",
      title: "Locais ideais",
      text: "Aeroportos, shoppings, hospitais, empresas, universidades e áreas públicas de alto fluxo.",
    },
    {
      id: "versoes",
      kind: "versoes",
      eyebrow: "Compra ou assinatura",
      title: "Leve o Acquafy Media",
      text: "Compra à vista ou Lease mensal no modelo Acquafy WaaS.",
    },
  ],
};

export const DEMO: DemoProduct[] = [...NEO, MEDIA];
