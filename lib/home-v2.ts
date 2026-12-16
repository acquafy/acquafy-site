import { FOOTER as FOOTER_T } from "./home";
import { ROUTES, old } from "./site";
import { baseColor } from "./product-colors";

// Home V2 (referência: ACQ - MATERIAIS DE SUPORTE\SITE NEW V2\IMAGENS BASE\HOME.jpeg).
// Textos da referência; números e dados que já existem no site atual vêm de lá (países, idiomas, parceiros,
// temperaturas, preços). Imagens: provisórias — `img` vazio mostra um espaço reservado até a imagem final chegar.

export type Link = { label: string; href: string };

/* ── Cabeçalho ─────────────────────────────────────────────────────────── */
// Menu do documento (seção 02). Os itens das linhas abrem o painel com as fotos das famílias (padrão Tesla do site
// salvo no backup): foto, nome, "Conheça" e "Peça agora". Os demais abrem só a lista de links.
export type NavProduct = { name: string; img: string; more: string; buy: string; sub?: string };
// `more`: links da própria linha, abaixo das fotos (sem a coluna lateral de apoio do padrão Tesla)
// `inline`: as opções do painel ficam todas numa linha só (centralizadas)
export type NavItem = { label: string; href?: string; products?: NavProduct[]; links?: Link[]; more?: Link[]; inline?: boolean };

const P = (name: string, id: string, line: string, familia: string, modelo: string, sub?: string): NavProduct => ({
  name,
  sub,
  img: id === "acquafy-media" ? "/site/acquafy-media-totem.webp" : baseColor(`/img/p/${id}.webp`), // na cor base de cada um
  // na página da linha, o produto clicado abre já escolhido, no Explore (o Neo Media vai para a página dele)
  more: line.startsWith("/lines/") ? `${line}?model=${modelo}#models` : line,
  buy: ROUTES.comprarModelo(familia, modelo),
});
const ESS = "/lines/essentials", PRO = "/lines/professional", PRE = "/lines/platinum";

export const NAV: NavItem[] = [
  {
    label: "Essentials",
    href: ESS,
    products: [
      P("Neo UP", "neo-up", ESS, "neo-up", "neo-up"),
      P("Neo FIT", "neo-fit", ESS, "neo-essentials", "neo-fit"),
      P("Neo TOUCH", "neo-touch", ESS, "neo-essentials", "neo-touch"),
      P("Neo PLUS", "neo-plus", ESS, "neo-essentials", "neo-plus"),
      P("Neo SMART H₂", "neo-smart-h2", ESS, "neo-essentials", "neo-smart-h2"),
    ],
    more: [{ label: "Conheça a linha Neo Essentials", href: ESS }],
  },
  {
    label: "Professional",
    href: PRO,
    // os 6 modelos (documento: 2 famílias × Standard, SPARK e SPARK H₂)
    products: [
      P("Neo ULTRA", "neo-ultra", PRO, "neo-ultra", "neo-ultra"),
      P("Neo ULTRA SPARK", "neo-ultra-spark", PRO, "neo-ultra", "neo-ultra-spark"),
      P("Neo ULTRA SPARK H₂", "neo-ultra-spark-h2", PRO, "neo-ultra", "neo-ultra-spark-h2"),
      P("Neo MAX", "neo-max", PRO, "neo-max", "neo-max"),
      P("Neo MAX SPARK", "neo-max-spark", PRO, "neo-max", "neo-max-spark"),
      P("Neo MAX SPARK H₂", "neo-max-spark-h2", PRO, "neo-max", "neo-max-spark-h2"),
    ],
    more: [{ label: "Conheça a linha Neo Professional", href: PRO }],
  },
  {
    label: "Platinum",
    href: PRE,
    products: [
      P("Neo INFINITY", "neo-infinity", PRE, "neo-infinity", "neo-infinity"),
      P("Neo INFINITY SPARK", "neo-infinity-spark", PRE, "neo-infinity", "neo-infinity-spark"),
      P("Neo INFINITY SPARK H₂", "neo-infinity-spark-h2", PRE, "neo-infinity", "neo-infinity-spark-h2"),
      P("Neo PRESTIGE", "neo-prestige", PRE, "neo-prestige", "neo-prestige"),
      P("Neo PRESTIGE SPARK", "neo-prestige-spark", PRE, "neo-prestige", "neo-prestige-spark"),
      P("Neo PRESTIGE SPARK H₂", "neo-prestige-spark-h2", PRE, "neo-prestige", "neo-prestige-spark-h2"),
      P("Neo PRIME", "neo-prime", PRE, "neo-prime", "neo-prime"),
      P("Neo PRIME SPARK", "neo-prime-spark", PRE, "neo-prime", "neo-prime-spark"),
      P("Neo PRIME SPARK H₂", "neo-prime-spark-h2", PRE, "neo-prime", "neo-prime-spark-h2"),
      // o Neo Media é uma escolha de produto (fica aqui); o Corporate Media é a plataforma e mostra só as opções dela
      P("Neo Media", "acquafy-media", PRE, "acquafy-media", "acquafy-media"),
    ],
    more: [{ label: "Conheça a linha Neo Platinum", href: PRE }],
  },
  {
    label: "Corporate Media",
    // sem painel: a página já tem tudo (plataforma, modalidades, proposta)
    href: "/corporate-media",
  },
  {
    label: "WaaS",
    // seções da página não se repetem no menu: só o link da página
    href: "/waas",
  },
  {
    label: "Descubra",
    links: [
      { label: "Sobre a Acquafy", href: ROUTES.sobre },
      // os itens de tecnologia ficam aqui (não há mais o item Tecnologia no menu)
      { label: "Acquafy Platform", href: ROUTES.plataforma },
      { label: "Acquafy Voice (em desenvolvimento)", href: "/voice-ai" },
      { label: "Filtragem UFF e ROF", href: ROUTES.filtragem },
      { label: "Sustentabilidade", href: ROUTES.sustentabilidade },
      { label: "Expansão Global", href: ROUTES.expansao },
      { label: "Parceiros", href: ROUTES.parceria },
      { label: "Grupo Interfy", href: "https://www.interfycorp.com" },
    ],
  },
];
// Utilidades à direita (documento): suporte, país/idioma e conta
export const HEADER = {
  support: { label: "Central de Suporte", href: ROUTES.suporte },
  // país, idioma e moeda são escolhas independentes (documento, seção 02)
  region: [
    { label: "País", value: "Brasil" },
    { label: "Idioma", value: "Português (Brasil)" },
    { label: "Moeda", value: "R$ (BRL)" },
  ],
  // Idiomas (os mesmos 16 do site atual, na mesma ordem); a escolha fica guardada no cookie "acquafy-lang", como lá
  languages: [
    { code: "pt", label: "Português (BR)", flag: "br" },
    { code: "en-gb", label: "English (England)", flag: "uk" },
    { code: "en", label: "English (USA)", flag: "us" },
    { code: "pt-pt", label: "Português (Portugal)", flag: "pt" },
    { code: "es", label: "Español", flag: "es" },
    { code: "fr", label: "Français", flag: "fr" },
    { code: "de", label: "Deutsch", flag: "de" },
    { code: "it", label: "Italiano", flag: "it" },
    { code: "zh", label: "中文", flag: "zh" },
    { code: "ja", label: "日本語", flag: "ja" },
    { code: "ko", label: "한국어", flag: "ko" },
    { code: "sv", label: "Svenska", flag: "sv" },
    { code: "fi", label: "Suomi", flag: "fi" },
    { code: "ru", label: "Русский", flag: "ru" },
    { code: "ro", label: "Română", flag: "ro" },
    { code: "he", label: "עברית", flag: "he" },
  ],
  // Conta: o ícone abre os pedidos; o menu traz as telas que o cliente tem dentro dela (system/config/live-navigation.ts).
  // Quem não entrou passa antes pela tela de acesso.
  accountHref: "/app/orders",
  account: [
    { label: "Pedidos", href: "/app/orders" },
    { label: "Locações", href: "/app/leases" },
    { label: "Suporte", href: "/app/support" },
    { label: "Minha conta", href: "/app/account" },
  ] as Link[],
};

/* ── 1 · Banner ────────────────────────────────────────────────────────── */
// Foto de banner (`img`): `frame` = fração da largura da foto que corresponde à coluna de 1440 (o bloco-base
// da composição); o que sobra nas laterais aparece em telas ultrawide. `cx` = centro desse bloco na largura da foto (padrão 0,5). `ratio` = largura/altura da foto.
// `imgSm` = versão menor: no tablet a foto vira um bloco abaixo do texto (`focus` = ponto do recorte); no celular ela
// ocupa o banner inteiro, com o texto em cima e os botões embaixo (`phone`: largura de referência da foto em % da tela, centro horizontal da cena, faixa vertical da cena e cor acima da foto).
/** `strip`: itens da faixa de destaques só deste slide (ex.: Neo Media na Linha Platinum); sem ele, vale a faixa da página. */
export type Slide = { strip?: { icon: string; title: string; text?: string }[]; eyebrow: string; title: string; text: string; primary: Link; secondary: Link; img: string; imgSm?: string; frame?: number; frameH?: number; cx?: number; cy?: number; after?: number; clear?: number; time?: number; video?: string; videoEnd?: number; ratio?: number; focus?: string; phone?: { w: number; x: number; top: number; bottom: number; fill: string; fillBot?: string }; product?: string; map?: boolean; film?: { src: string; first: string; last: string; cut?: string }; screen?: [[number, number], [number, number], [number, number], [number, number]]; ads?: string[]; screenMask?: string; light?: boolean; scene?: { l: number; r: number; bg: string }; offer?: { label: string; value: string; note?: string; main?: boolean }[] };
// Os 4 banners das referências (as bolinhas mostram a ordem): Essentials, Essentials 2, Professional, Platinum & Corporate Media.
// Dados em lib/pages-v2.ts (BANNER), os mesmos do topo de cada página.
export { HOME_SLIDES as HERO } from "./banners-v2";

/* ── 2 · Faixa de destaques ────────────────────────────────────────────── */
export const HIGHLIGHTS = [
  // representa a Acquafy como um todo (não só o público corporativo)
  { icon: "drop", title: "Água pura e de qualidade", text: "Filtragem de alta performance" },
  { icon: "spark", title: "Design premium", text: "Sofisticação em todos os ambientes" },
  { icon: "wifi", title: "Experiência conectada", text: "App + AI + IoT nos modelos compatíveis" },
  { icon: "cart", title: "Flexibilidade de aquisição", text: "Lease, Cash ou Finance" },
] as const;

/* ── 3 · Linhas (referência: bloco "Conheça as Linhas Acquafy") ─────────
   Essentials = UP + Compact (FIT, TOUCH, PLUS, SMART H₂) · Professional = ULTRA + MAX (3 + 3) · Platinum = PRESTIGE, PRIME, INFINITY (3 × 3) */
export const LINES = {
  eyebrow: "Linhas Acquafy",
  title: "Conheça as Linhas Acquafy",
  accent: "Linhas Acquafy",
  text: "Soluções completas de purificação, tecnologia e design para o seu dia a dia, sua empresa e projetos especiais.",
  cta: "Explore os modelos",
  lines: [
    {
      name: "Essentials",
      text: "Praticidade, qualidade e bem-estar para toda a família.",
      items: [
        { icon: "home", text: "5 modelos" },
        { icon: "family", text: "Ideal para casa e família" },
        { icon: "leaf", text: "Design compacto e moderno" },
        { icon: "thermo", text: "Água pura em múltiplas temperaturas" },
      ],
      href: "/lines/essentials",
      img: "",
      product: "/img/p/neo-up.webp",
    },
    {
      name: "Professional",
      text: "Desempenho e eficiência para empresas e ambientes profissionais.",
      items: [
        { icon: "layers", text: "6 modelos" },
        { icon: "building", text: "Ideal para empresas, clínicas e escritórios" },
        { icon: "chart", text: "Alta performance e durabilidade" },
        { icon: "wifi", text: "Conectividade com App, IA e IoT" },
      ],
      href: "/lines/professional",
      img: "",
      product: "/img/p/neo-ultra.webp",
    },
    {
      name: "Platinum",
      text: "A expressão máxima do design e da tecnologia.",
      items: [
        { icon: "diamond", text: "9 modelos" },
        { icon: "star", text: "Design premium e exclusivo" },
        { icon: "layers", text: "Alta capacidade e versatilidade" },
        { icon: "nodes", text: "App, IA e integração com ecossistemas inteligentes" },
      ],
      href: "/lines/platinum",
      img: "",
      product: "/img/p/neo-infinity.webp",
    },
  ],
  highlights: [
    { icon: "drop", title: "Água pura e segura", text: "Filtragem de alta performance" },
    { icon: "thermo", title: "Múltiplas temperaturas", text: "Natural, gelada, 45°C, 65°C, 85°C e 100°C" },
    { icon: "wifi", title: "Tecnologia e conectividade", text: "App, IA e comando de voz (em desenvolvimento)" },
    { icon: "leaf", title: "Mais sustentabilidade", text: "Menos plástico, mais praticidade" },
  ],
};

/* ── 4 · Comando de voz ────────────────────────────────────────────────── */
export const VOICE = {
  eyebrow: "Acquafy Intelligence",
  // documento v2.0: Voice é recurso futuro — identificar até estar validado
  status: "Em desenvolvimento",
  title: "Comando de voz para mais praticidade.",
  text: "Peça sua água no seu jeito: voz, app ou tela com IA integrada.",
  quote: "“Acquafy, água em copo de alta qualidade.”",
  link: { label: "Veja todas as funcionalidades", href: "/voice-ai" },
  person: "",
  product: "/img/p/neo-ultra.webp",
};

/* ── 5 · Passos ────────────────────────────────────────────────────────── */
export const STEPS = {
  title: "Sua Acquafy em poucos passos.",
  text: "Compre pelo site, acompanhe a entrega pelo app e tenha água pura e tecnologia sempre com você.",
  steps: [
    { icon: "cart", text: "Escolha seu modelo na loja" },
    { icon: "box", text: "Compre online com segurança" },
    { icon: "gear", text: "Receba e instale com a equipe Acquafy" },
    { icon: "phone", text: "Ative no app e ajuste sua experiência" },
    { icon: "check", text: "Pronto! É só usar" },
  ],
  cta: { label: "Ver todas as experiências", href: ROUTES.appAiIot },
  img: "/site/sistema/phone-home.webp",
};

/* ── 6 · Tipos de água (os do site atual: lib/product-content) ─────────── */
export const WATER = {
  title: "Uma experiência completa com a água.",
  accent: "experiência completa",
  text: "Água na temperatura certa, no seu jeito e a qualquer momento.",
  items: [
    { main: "Natural", sub: "Refrescante", crop: { image: "/site/panel-essentials-9.webp", width: "384.615%", left: "-35.577%", top: "-110.324%" } },
    { main: "Gelada", sub: "Equilibrada", crop: { image: "/site/panel-essentials-7.webp", width: "384.615%", left: "-36.538%", top: "-109.811%" } },
    { main: "45ºC", sub: "Leite", crop: { image: "/site/panel-essentials-4.webp", width: "507.614%", left: "-44.162%", top: "-92.104%" } },
    { main: "65ºC", sub: "Chá", crop: { image: "/site/panel-essentials-4.webp", width: "507.614%", left: "-154.061%", top: "-92.104%" } },
    { main: "85ºC", sub: "Café", crop: { image: "/site/panel-essentials-4.webp", width: "507.614%", left: "-264.467%", top: "-92.104%" } },
    { main: "100ºC", sub: "Água quente", crop: { image: "/site/panel-essentials-6.webp", width: "384.615%", left: "-43.269%", top: "-109.811%" } },
    { main: "Com Gás", sub: "Modelos SPARK", crop: { image: "/site/panel-essentials-5.webp", width: "384.615%", left: "-36.538%", top: "-118.534%" } },
    { main: "Hidrogenada", sub: "Modelos H₂", crop: { image: "/site/panel-essentials-8.webp", width: "384.615%", left: "-36.923%", top: "-118.534%" } },
  ],
};

/* ── 7 · Filtragem ─────────────────────────────────────────────────────── */
export const FILTERS = {
  title: "Tecnologia de Filtragem Acquafy",
  text: "Água mais pura, mais leve e com mais minerais para o seu dia.",
  items: [
    { icon: "filter", text: "Filtragem avançada" },
    { icon: "chip", text: "Purificação inteligente" },
    { icon: "leaf", text: "Mais minerais e equilíbrio" },
    { icon: "shield", text: "Sem cloro e sem impurezas" },
  ],
  cta: { label: "Conheça nossa tecnologia", href: ROUTES.filtros },
  img: "/site/image-filters.webp",
};

/* ── 8 · Corporate Media ───────────────────────────────────────────────── */
export const MEDIA = {
  title: "Acquafy",
  accent: "Corporate Media",
  text: "Mídia digital, experiências e comunicação inteligente para empresas, hotelaria e espaços de alto padrão.",
  items: [
    { icon: "chart", text: "Conteúdo dinâmico" },
    { icon: "people", text: "Campanhas personalizadas" },
    { icon: "layers", text: "Integração com a marca" },
    { icon: "flower", text: "Tecnologia Acquafy" },
  ],
  primary: { label: "Conheça o Corporate Media", href: "/corporate-media" },
  secondary: { label: "Solicite uma proposta", href: ROUTES.contato },
  img: "",
  product: "/site/acquafy-media-totem.webp",
};

/* ── 9 · Rede global (números do site atual) ───────────────────────────── */
export const GLOBAL = {
  title: "Rede Global Acquafy",
  text: "Preparado para mais de 180 países, com tecnologia 100% digital e modelos de venda escaláveis.",
  stats: [
    { icon: "globe", value: "180+", label: "países no alcance" },
    { icon: "chat", value: "16", label: "idiomas" },
    { icon: "people", value: "Recorrente", label: "Modelo de receita" },
  ],
  img: "/site/bg-desktop-city.webp",
};

/* ── 10 · Parceiros (níveis do programa atual) ─────────────────────────── */
export const PARTNERS = {
  title: "Programa Global de",
  accent: "Parceiros",
  text: "Cresça com a Acquafy e leve mais tecnologia, inovação e saúde digital para o seu mercado.",
  items: [
    { icon: "hands", title: "Silver", text: "Suporte dedicado" },
    { icon: "medal", title: "Gold", text: "Operação com Media Network" },
    { icon: "building", title: "Platinum", text: "Distribuição em larga escala" },
  ],
  cta: { label: "Seja um parceiro Acquafy", href: ROUTES.parceria },
};

/* ── 11 · Fecho ────────────────────────────────────────────────────────── */
export const CLOSING = {
  title: "Leve a Acquafy para a sua família, sua empresa ou o seu país.",
  secondary: { label: "Fale com a Acquafy", href: ROUTES.contato },
  primary: { label: "Peça agora", href: ROUTES.comprar },
};

/* ── 12 · Rodapé — mesmo padrão e informações do rodapé do site atual (components/Footer.tsx, pt) ── */
export const FOOTER = {
  // assinatura de marca (documento v2.0)
  signature: "Pure Water. Full Life.",
  desc: FOOTER_T.desc,
  group: FOOTER_T.group,
  // as páginas do site novo, agrupadas como no menu
  cols: [
    {
      title: "Produtos",
      links: [
        { label: "Neo Essentials", href: ESS },
        { label: "Neo Professional", href: PRO },
        { label: "Neo Platinum", href: PRE },
        { label: "Corporate Media", href: "/corporate-media" },
      ],
    },
    {
      title: "Soluções",
      links: [
        { label: "WaaS", href: "/waas" },
        { label: "Acquafy Platform", href: ROUTES.plataforma },
        { label: "Acquafy Voice (em desenvolvimento)", href: "/voice-ai" },
        { label: "Filtragem UFF e ROF", href: ROUTES.filtragem },
      ],
    },
    {
      title: "Empresa",
      links: [
        { label: "Sobre Nós", href: ROUTES.sobre },
        { label: "Sustentabilidade", href: ROUTES.sustentabilidade },
        { label: "Expansão Global", href: ROUTES.expansao },
        { label: "Seja um Parceiro", href: ROUTES.parceria },
      ],
    },
    {
      title: "Ajuda",
      links: [
        { label: "Central de Suporte", href: ROUTES.suporte },
        { label: "Termos de Uso", href: ROUTES.termos },
        { label: "Políticas de Privacidade", href: ROUTES.privacidade },
      ],
    },
  ] as { title: string; links: Link[] }[],
  // ícones do banco do site (components/v2/icon-set.ts)
  stats: [
    { icon: "globe", sub: "Preparado para", main: "+ de 180 países" },
    { icon: "translate", sub: "Disponível em", main: "16 idiomas" },
    { icon: "nodes", sub: "Operação", main: "100% global" },
    { icon: "refresh", sub: "Modelo de receita", main: "Recorrente" },
    { icon: "flag", flag: "/site/footer/flag-usa.svg", sub: "Fundada em 2020", main: "Estados Unidos" },
  ] as { icon: string; flag?: string; sub: string; main: string }[],
  social: [
    { label: "Instagram", href: "https://www.instagram.com/acquafy_global/", icon: "/site/footer/cert-badge-a.svg" },
    { label: "YouTube", href: "https://www.youtube.com/@acquafy7873", icon: "/site/footer/cert-badge-d.svg" },
    { label: "Facebook", href: "https://www.facebook.com/Acquafyusa", icon: "/site/footer/cert-badge-e.svg" },
  ],
  copyright: FOOTER_T.copyright,
};
