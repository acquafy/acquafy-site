import { ROUTES, brl, old } from "./site";

/** Conteúdo da Home. Estrutura: padrão da Tesla (docs/revisao-tesla.md). Textos, preços e imagens: site atual da Acquafy.
 *  Editar aqui muda a página; os componentes em components/site só desenham. */

export type Tone = "light" | "dark"; // light = fundo claro, texto escuro · dark = foto escura, texto branco
export type Cta = { label: string; href: string };

/* ── Cabeçalho ─────────────────────────────────────────────────────────── */
// Produtos do menu aberto: catálogo do check-in atual (lib/checkin-products.ts) e preços de lib/products.ts.
// Imagem de cada um: o recorte do próprio produto (nada de foto de ambiente por enquanto).
export const BG = { essentials: "/site/bg-essentials-section.webp", premium: "/site/bg-premium-section.webp" };
export const FAMILIES = [
  { id: "neo-up", name: "Neo UP", line: "Natural · Filtro UF", usd: 400, slug: "neo-up", model: "neo-up", cutout: "/img/p/neo-up.webp" },
  { id: "neo-compact", name: "Neo Compact", line: "Multifuncional", usd: 500, slug: "neo-essentials", model: "neo-fit", cutout: "/img/p/neo-fit.webp" },
  { id: "neo-ultra", name: "Neo ULTRA", line: "Alto Volume", usd: 1000, slug: "neo-ultra", model: "neo-ultra", cutout: "/img/p/neo-ultra.webp" },
  { id: "neo-max", name: "Neo MAX", line: "Coluna", usd: 1200, slug: "neo-max", model: "neo-max", cutout: "/img/p/neo-max.webp" },
  { id: "neo-prestige", name: "Neo PRESTIGE", line: "Embutido · Osmose Reversa", usd: 1730, slug: "neo-prestige", model: "neo-prestige", cutout: "/img/p/neo-prestige.webp", premium: true },
  { id: "neo-prime", name: "Neo PRIME", line: "Semi-Industrial · Osmose Reversa", usd: 1700, slug: "neo-prime", model: "neo-prime", cutout: "/img/p/neo-prime.webp", premium: true },
  { id: "neo-infinity", name: "Neo INFINITY", line: 'IPS 15,6" · Osmose Reversa', usd: 1700, slug: "neo-infinity", model: "neo-infinity", cutout: "/img/p/neo-infinity.webp", premium: true },
] as const;

export const buy = (f: { slug: string; model: string }) => ROUTES.comprarModelo(f.slug, f.model);

export const NAV: { label: string; href: string; mega?: boolean }[] = [
  { label: "Linha Neo", href: ROUTES.linhaNeo, mega: true },
  { label: "Acquafy Media", href: ROUTES.media },
  { label: "Filtros", href: ROUTES.filtros },
  { label: "Acessórios", href: ROUTES.acessorios },
  { label: "Plataforma", href: ROUTES.plataforma },
  { label: "Parceria", href: ROUTES.parceria },
  { label: "Sobre Nós", href: ROUTES.sobre },
];

/** Links de apoio do menu aberto (coluna da direita). */
export const NAV_SIDE: Cta[] = [
  { label: "Compare Produtos", href: ROUTES.compare },
  { label: "Comprar Agora", href: ROUTES.comprar },
  { label: "Filtros", href: ROUTES.filtros },
  { label: "Acessórios", href: ROUTES.acessorios },
  { label: "App + AI + IoT", href: ROUTES.appAiIot },
  { label: "Tecnologia & Sustentabilidade", href: ROUTES.tecnologia },
  { label: "Central de Suporte", href: ROUTES.suporte },
  { label: "Expansão Global", href: ROUTES.expansao },
  { label: "Contatos", href: ROUTES.contato },
];

export const ACCOUNT = { label: "Minha conta", href: old("/app/pedidos") };
export const SUPPORT = { label: "Central de Suporte", href: ROUTES.suporte };

/* ── 1 · Banner em carrossel ───────────────────────────────────────────── */
export type HeroSlide = {
  title: string;
  offer: string;
  primary: Cta;
  secondary: Cta;
  /** Fundo limpo (sem produto), atrás de tudo. */
  bg: string;
  /** Recorte do produto, encaixado abaixo do texto. */
  cutout: string;
};

// Saiba mais do banner → demonstração 3D do produto
export const HERO: HeroSlide[] = [
  {
    title: "Acquafy Neo UP",
    offer: `Compra: ${brl(400)} · Lease: ${brl(40)}/mês`,
    primary: { label: "Encomendar", href: ROUTES.comprarModelo("neo-up", "neo-up") },
    secondary: { label: "Saiba mais", href: "/demo?produto=neo-up" },
    bg: "/site/bg-slide-1.webp",
    cutout: "/img/p/neo-up.webp",
  },
  {
    title: "Neo Premium",
    offer: "Modelos sofisticados em aço inox",
    primary: { label: "Encomendar", href: ROUTES.comprar },
    secondary: { label: "Saiba mais", href: "/demo?produto=neo-infinity" },
    bg: BG.premium,
    cutout: "/img/p/neo-infinity.webp",
  },
  {
    title: "Acquafy Media",
    offer: "Água + Media Digital + Receita Recorrente",
    primary: { label: "Encomendar", href: ROUTES.comprarModelo("acquafy-media", "acquafy-media") },
    secondary: { label: "Saiba mais", href: "/demo?produto=acquafy-media" },
    bg: BG.essentials,
    cutout: "/site/acquafy-media-totem.webp",
  },
];

/* ── 2 · Cartão de recurso (plataforma) ────────────────────────────────── */
export const FEATURE = {
  title: "Plataforma Inteligente para",
  titleAccent: "Água de Qualidade",
  line: "Gestão inteligente da água com App, AI e IoT totalmente integrados.",
  stats: [
    { value: "180+", label: "países no alcance" },
    { value: "16", label: "idiomas" },
  ],
  primary: { label: "Conheça a Plataforma", href: ROUTES.plataforma },
  secondary: { label: "Ver o App", href: ROUTES.appAiIot },
  media: { bg: "/site/bg-slide-1.webp", src: "/site/image-banner-home.webp", alt: "Plataforma Acquafy no computador e no celular" },
};

/* ── 4 · Dois cartões ──────────────────────────────────────────────────── */
export const TWO_CARDS = [
  {
    title: "Compare Produtos",
    text: "Encontre o modelo ideal comparando specs, capacidade e tecnologia.",
    cta: { label: "Comparar Agora", href: ROUTES.compare },
    img: "/site/compare-banner-products.webp",
    imgFit: "cover" as const,
  },
  {
    title: "Acessórios Acquafy",
    text: "Copos, camisetas, garrafas e brindes com a marca Acquafy.",
    cta: { label: "Ver Acessórios", href: ROUTES.acessorios },
    img: "/site/product-camisa-1c-a.webp",
    imgFit: "contain" as const,
  },
];

/* ── 5 · Rede / escala ─────────────────────────────────────────────────── */
export const GLOBAL = {
  // Fundo do banner de chamada do site atual: o meio é livre para o texto.
  media: "/site/cta-banner-bg.webp",
  title: "Expansão Global",
  text: "Operação 100% global com modelo de receita 100% recorrente.",
  stats: [
    { value: "100%", label: "Operação global" },
    { value: "100%", label: "Receita recorrente" },
  ],
  primary: { label: "Ver Expansão", href: ROUTES.expansao },
  secondary: { label: "Nossa História", href: ROUTES.sobre },
};

/* ── 6 · Outra linha (categorias) ──────────────────────────────────────── */
export const CATEGORIES = [
  {
    id: "filtros",
    eyebrow: "Reposição",
    title: "Filtros",
    line: "Reposição inteligente com rastreabilidade e qualidade garantida.",
    primary: { label: "Ver Filtros", href: ROUTES.filtros },
    bg: BG.essentials,
    cutouts: ["/img/filters/PPF.webp", "/img/filters/ACF.webp", "/img/filters/UFF.webp", "/img/filters/ROF.webp", "/img/filters/AAF.webp"],
  },
  {
    id: "acessorios",
    eyebrow: "Marca Acquafy",
    title: "Acessórios",
    line: "Copos, camisetas, garrafas e brindes com a marca Acquafy.",
    primary: { label: "Ver Acessórios", href: ROUTES.acessorios },
    bg: BG.essentials,
    cutouts: ["/site/product-camisa-1c-a.webp", "/site/product-bone.webp", "/site/product-caneca.webp"],
  },
  {
    id: "media",
    eyebrow: "Totem Digital · Media Network",
    title: "Acquafy Media",
    line: "Comunicação e conteúdo multimídia integrados ao purificador.",
    primary: { label: "Encomendar", href: ROUTES.comprarModelo("acquafy-media", "acquafy-media") },
    secondary: { label: "Ver Media", href: ROUTES.media },
    bg: BG.premium,
    cutouts: ["/site/acquafy-media-totem.webp"],
  },
];

/* ── 7 · Rodapé ────────────────────────────────────────────────────────── */
// Mesmas informações do rodapé atual (components/Footer.tsx, bloco pt). Só a linguagem visual muda.
export const FOOTER = {
  desc: "Acquafy Platform + App + AI + IoT para Gestão Global Inteligente de Água.",
  group: { prefix: "Uma plataforma da", brand: "Interfy Corporation", middle: "Conheça o grupo:", linkLabel: "www.interfycorp.com", href: "https://www.interfycorp.com" },
  nav: [
    {
      title: "Plataforma",
      links: [
        { label: "Plataforma Acquafy", href: ROUTES.plataforma },
        { label: "App + AI + IoT", href: ROUTES.appAiIot },
        { label: "Central de Suporte", href: ROUTES.suporte },
        { label: "Tecnologia & Sustentabilidade", href: ROUTES.tecnologia },
      ],
    },
    {
      title: "Produtos",
      links: [
        { label: "Linha Neo", href: ROUTES.linhaNeo },
        { label: "Acquafy Media", href: ROUTES.media },
        { label: "Filtros", href: ROUTES.filtros },
        { label: "Acessórios", href: ROUTES.acessorios },
        { label: "Compare Produtos", href: ROUTES.compare },
      ],
    },
    {
      title: "Empresa",
      links: [
        { label: "Sobre Nós", href: ROUTES.sobre },
        { label: "Expansão Global", href: ROUTES.expansao },
        { label: "Contatos", href: ROUTES.contato },
      ],
    },
  ],
  stats: [
    { sub: "Preparado para", main: "+ de 180 países" },
    { sub: "Disponível em", main: "16 idiomas" },
    { sub: "Operação", main: "100% global" },
    { sub: "Modelo de receita", main: "100% recorrente" },
  ],
  founded: "Fundada nos EUA em 2020",
  // O rodapé atual traz "Global Smart Water Platform"; aqui vai o descritor oficial da marca.
  descriptor: "Smart Platform for Quality Water",
  social: [
    { label: "Instagram", href: "https://www.instagram.com/acquafy_global/", icon: "/site/cert-badge-a.svg" },
    { label: "YouTube", href: "https://www.youtube.com/@acquafy7873", icon: "/site/cert-badge-d.svg" },
    { label: "Facebook", href: "https://www.facebook.com/Acquafyusa", icon: "/site/cert-badge-e.svg" },
  ],
  language: "Português (Brasil)",
  copyright: "Acquafy Corporation © 2026. Todos os direitos reservados.",
  legal: [
    { label: "Termos de Uso", href: ROUTES.termos },
    { label: "Políticas de Privacidade", href: ROUTES.privacidade },
  ] as Cta[],
};

/* ── Barra flutuante ───────────────────────────────────────────────────── */
export const BOTTOM_BAR = {
  ask: { label: "Falar Conosco", href: ROUTES.contato },
  action: { label: "Comprar Agora", href: ROUTES.comprar },
};

export { brl };
