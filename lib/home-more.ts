import { BG, brl } from "@/lib/home";
import { ROUTES } from "@/lib/site";

// Conteúdo da home atual (components/Hero, CheckoutUp, LinhaNeo, LinhaPremium, LinhasFiltros, NeoMedia,
// Parceria e CtaBanner, bloco pt) em versão curta para os blocos novos da home.

/** Faixa de números logo abaixo do banner (barra azul do banner atual). */
export const STATS = [
  { value: "180+", label: "países no alcance" },
  { value: "16", label: "idiomas" },
  { value: "App + AI", label: "Acquafy AI integrada" },
  { value: "Wi-Fi 5", label: "+ Bluetooth 5.3" },
  { value: "3 níveis", label: "Parceiros Silver, Gold e Platinum" },
  { value: "Media", label: "Acquafy Media Network" },
];

/** Bloco WaaS (CheckoutUp): Neo UP por compra ou assinatura. */
const UP = ROUTES.comprarModelo("neo-up", "neo-up");
export const WAAS = {
  eyebrow: "Acquafy WaaS · Água como serviço",
  title: "Chega de carregar água toda semana.",
  text: "Água de qualidade para beber, cozinhar e lavar alimentos, com integração à geladeira para água e gelo.",
  stats: [
    { value: "4", label: "filtros de alta performance" },
    { value: "20", label: "estágios de tratamento" },
    { value: "Plug & Play", label: "instalação simples" },
  ],
  benefits: ["Menos gasto com garrafinhas", "Integração com a geladeira", "Água e gelo com qualidade", "Mais comodidade no dia a dia"],
  buy: { label: `Compra: ${brl(400)}`, href: `${UP}&pagamento=compra` },
  lease: { label: `Lease: ${brl(40)}/mês`, href: `${UP}&pagamento=locacao` },
  more: { label: "Conheça a Linha Neo Essentials", href: "/linha/essentials" },
  media: { bg: "/site/bg-slide-1.webp", person: "/site/woman-bottles.webp", product: "/img/p/neo-up.webp" },
};

/** Tipos de água por linha (caixa "Tipos de água dos produtos"). */
export type WaterChip = { label: string; note?: string };
export const LINES = {
  essentials: {
    title: "Neo Essentials",
    text: "Linha acessível e inteligente: Painel LED Touch 10.1, App, UV LED, Wi-Fi 5, Bluetooth 5.3 e filtros UF. Modelos H₂ usam Osmose Reversa (RO).",
    water: [
      { label: "Natural" },
      { label: "Gelada", note: "exceto Neo UP" },
      { label: "45 °C Leite", note: "exceto Neo UP" },
      { label: "65 °C Chá", note: "exceto Neo UP" },
      { label: "85 °C Café", note: "exceto Neo UP" },
      { label: "100 °C Quente", note: "exceto Neo UP" },
      { label: "Com gás", note: "modelos SPARK" },
      { label: "Hidrogenada", note: "modelos H₂" },
    ] as WaterChip[],
  },
  premium: {
    title: "Neo Premium",
    text: "Modelos sofisticados em aço inox com Painel LCD IPS Touch 15.6, Osmose Reversa (RO), App, UV LED, Wi-Fi 5 e Bluetooth 5.3.",
    water: [
      { label: "Natural" },
      { label: "Gelada", note: "tanque de 3 L" },
      { label: "45 °C Leite" },
      { label: "65 °C Chá" },
      { label: "85 °C Café" },
      { label: "100 °C Quente" },
      { label: "Com gás", note: "modelos SPARK" },
      { label: "Hidrogenada", note: "modelos H₂" },
    ] as WaterChip[],
  },
};

/** Três recursos da linha Essentials (cartões do fim do LinhaNeo). */
export const ESSENTIALS_FEATURES = [
  {
    title: "Painel LED Touch Inteligente",
    text: 'Tela touch de 10,1" conectada por Wi-Fi 5 e Bluetooth 5.3.',
    img: "/site/panel-essentials-1.webp",
    checks: ["Contagem de 365 dias para troca dos filtros", "Status da água em tempo real", "Alertas inteligentes", "Comunicação com o App + AI"],
  },
  {
    title: "Acquafy AI no App",
    text: "Inteligência artificial que aprende, analisa e cuida da sua água.",
    img: "/site/sistema/phone-home.webp",
    checks: ["Suporte inteligente 24/7", "Alertas de filtros", "Recomendações personalizadas", "Análise de consumo e hidratação"],
  },
  {
    title: "Controle tudo pelo App",
    text: "Wi-Fi 5 e Bluetooth 5.3, em vários idiomas e em qualquer país.",
    img: "/site/app-view-screen.webp",
    checks: ["Vida útil dos filtros", "Dispositivos conectados", "Suporte rápido e direto", "Operação global"],
  },
];

/** Painel da linha Premium (coluna direita do LinhaPremium). */
export const PREMIUM_PANEL = {
  title: "Painel Premium com Tecnologia IPS",
  text: "Tecnologia avançada para ambientes sofisticados e usuários exigentes.",
  items: [
    { title: "LCD IPS Total Touch", text: "Navegação como iPhone e iPad" },
    { title: "Tecnologia Premium", text: "Filtros de alta performance" },
    { title: "Osmose Reversa (RO)", text: "Água alcalina pura" },
    { title: "IoT Avançado", text: "Telemetria em tempo real" },
  ],
  // telas do painel em sequência (as mesmas 9 do site atual)
  media: { bg: BG.premium, src: "/site/panel-premium-1.webp", slides: Array.from({ length: 9 }, (_, k) => `/site/panel-premium-${k + 1}.webp`) },
  cta: { label: "Conheça a Linha Neo Premium", href: "/linha/premium" },
};

/** Duas linhas de filtros (LinhasFiltros). */
const PPF = { code: "PPF", name: "Polipropileno", text: "Retém sujeira, ferrugem, iodo e partículas em suspensão." };
const ACF = { code: "ACF", name: "Carvão ativado", text: "Remove cloro, compostos químicos, odores e sabores." };
const AAF = { code: "AAF", name: "Alcalino antioxidante", text: "Água alcalina (pH acima de 9), antioxidante e rica em hidrogênio." };
export const FILTER_LINES = [
  {
    title: "Linha UFF",
    sub: "Ultrafiltração de alta performance",
    img: "/site/banner-filtros-uff.webp",
    steps: [PPF, ACF, { code: "UFF", name: "Ultrafiltração", text: "Microporos de ultraprecisão retêm vírus, bactérias e macromoléculas.", key: true }, AAF],
  },
  {
    title: "Linha ROF",
    sub: "Osmose reversa de alta pureza",
    img: "/site/banner-filtros-rof.webp",
    steps: [PPF, ACF, { code: "ROF", name: "Osmose reversa", text: "99% de pureza: livre de vírus e bactérias de até 0,5 mícron.", key: true }, AAF],
  },
];
export const FILTERS_CTA = { label: "Ver Filtros", href: ROUTES.filtros };

/** Acquafy Media (NeoMedia). */
export const MEDIA = {
  eyebrow: "Totem Digital · Media Network",
  title: "Acquafy Media",
  text: "Água + Media Digital + Receita Recorrente. Transforme locais públicos em pontos de hidratação, mídia e negócios.",
  items: [
    { title: "Receita com Anúncios", text: "Monetize com marcas relevantes." },
    { title: "Dashboard do Operador", text: "Campanhas, usuários, vendas e indicadores." },
    { title: "IA + Dados Operacionais", text: "Insights para manutenção e expansão." },
    { title: "Receita Recorrente", text: "Mídia e venda de água, sem parar." },
    { title: "Locais Ideais", text: "Aeroportos, shoppings, hospitais, empresas e universidades." },
  ],
  specs: ["4G/5G + Wi-Fi", "Suporte 24h", "Monitoramento de uso e filtros", "Segurança de dados e LGPD"],
  primary: { label: "Encomendar", href: ROUTES.comprarModelo("acquafy-media", "acquafy-media") },
  secondary: { label: "Saiba mais", href: ROUTES.media },
  media: { bg: BG.premium, src: "/site/acquafy-media-totem.webp" },
};

/** Programa de Parceria (Parceria). */
export const PARTNERS = {
  title: "Programa de Parceria Global Acquafy",
  text: "Cresça conosco e conquiste o mundo com a Acquafy.",
  tiers: [
    { name: "Silver", img: "/site/product-silver-e.webp", checks: ["Suporte dedicado", "Treinamento e materiais", "Condições exclusivas", "Acesso ao App + AI"] },
    { name: "Gold", img: "/site/product-gold-e.webp", checks: ["Operação com Media Network", "Suporte avançado", "Material de marketing", "Receita recorrente"] },
    { name: "Platinum", img: "/site/product-platinum-e.webp", checks: ["Distribuição em larga escala", "Suporte premium 24h", "Soluções personalizadas", "Projetos estratégicos"] },
  ],
  benefits: ["Rede global de parceiros", "Treinamento e certificações", "Marketing e campanhas exclusivas", "Suporte e acompanhamento contínuo"],
  cta: { label: "Seja Parceiro", href: ROUTES.parceria },
};

/** Fecho (CtaBanner). */
export const CLOSING = {
  title: "Leve a Acquafy para sua família, sua empresa ou seu país.",
  primary: { label: "Falar com a Acquafy", href: ROUTES.contato },
  secondary: { label: "Encomendar", href: ROUTES.comprar },
};
