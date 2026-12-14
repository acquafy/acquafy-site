import { traits, type Family } from "./catalog";

/** Textos e imagens dos blocos da página de produto. Tudo vem do site atual:
 *  LinhaNeo.tsx, LinhaPremium.tsx, LinhasFiltros.tsx, PorqueNeo.tsx e o banner WaaS (lib/waas-copy.ts), bloco pt. */

/* ── Tipos de água (cartões do bloco "Conheça") ────────────────────────── */
// A foto é a tela do painel do produto; "crop" enquadra a bebida dentro da tela (cartão 4:3).
export type WaterType = { key: string; label: string; note?: string; image: string; crop: { width: string; left: string; top: string } };

const WATER: WaterType[] = [
  { key: "natural", label: "Água Natural", image: "/site/panel-essentials-9.webp", crop: { width: "384.615%", left: "-35.577%", top: "-110.324%" } },
  { key: "gelada", label: "Água Gelada", image: "/site/panel-essentials-7.webp", crop: { width: "384.615%", left: "-36.538%", top: "-109.811%" } },
  { key: "leite", label: "45ºC Leite", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-44.162%", top: "-92.104%" } },
  { key: "cha", label: "65ºC Chá", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-154.061%", top: "-92.104%" } },
  { key: "cafe", label: "85ºC Café", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-264.467%", top: "-92.104%" } },
  { key: "quente", label: "100ºC Água Quente", image: "/site/panel-essentials-6.webp", crop: { width: "384.615%", left: "-43.269%", top: "-109.811%" } },
  { key: "gas", label: "Água com Gás", note: "Modelos SPARK", image: "/site/panel-essentials-5.webp", crop: { width: "384.615%", left: "-36.538%", top: "-118.534%" } },
  { key: "h2", label: "Água Hidrogenada", note: "Modelos H₂", image: "/site/panel-essentials-8.webp", crop: { width: "384.615%", left: "-36.923%", top: "-118.534%" } },
];

export function waterTypes(f: Family): WaterType[] {
  const t = traits(f);
  return WATER.filter((w) => {
    if (w.key === "natural") return true;
    if (w.key === "gas") return t.gas;
    if (w.key === "h2") return t.h2;
    return t.cold; // gelada e as temperaturas quentes vêm juntas nos modelos com painel
  });
}

/* ── Blocos de recurso: mídia → título → frase → cartões ───────────────── */
export type FeatureItem = { title: string; text?: string };
export type FeatureSection = {
  id: string;
  title: string;
  text?: string;
  items: FeatureItem[];
  media: { bg: string; images: string[]; dark?: boolean };
};

const PAINEL_LED: FeatureSection = {
  id: "painel",
  title: "Painel LED Touch Inteligente",
  text: 'Tela touch de 10,1" com conectividade total via Wi-Fi 5 e Bluetooth 5.3.',
  items: [
    { title: "Contagem regressiva de 365 dias até a troca dos filtros" },
    { title: "Relógio digital e data" },
    { title: "Status da água em tempo real" },
    { title: "Comunicação total com o App + IA" },
    { title: "Alertas Inteligentes" },
  ],
  media: { bg: "#0b1020", images: ["/site/panel-essentials-1.webp"], dark: true },
};

const PAINEL_PREMIUM: FeatureSection = {
  id: "painel",
  title: "Painel Premium com Tecnologia IPS",
  text: "Tecnologia avançada para ambientes sofisticados e usuários exigentes.",
  items: [
    { title: "LCD IPS / Total Touch", text: "Navegação como iPhone / iPad" },
    { title: "Tecnologia Premium", text: "Filtros de alta performance" },
    { title: "Osmose Reversa(RO)", text: "Água alcalina pura" },
    { title: "IoT Avançado", text: "Telemetria em tempo real" },
  ],
  media: { bg: "#0b1020", images: ["/site/panel-premium-1.webp"], dark: true },
};

const ACQUAFY_AI: FeatureSection = {
  id: "ai",
  title: "Acquafy AI no App",
  text: "Inteligência artificial que aprende, analisa e cuida da sua água.",
  items: [
    { title: "Suporte inteligente 24/7" },
    { title: "Alertas de filtros" },
    { title: "Recomendações personalizadas" },
    { title: "Análise do consumo e hidratação" },
    { title: "Monitoramento do equipamento" },
    { title: "Experiência conectada com IA" },
  ],
  media: { bg: "/site/bg-slide-1.webp", images: ["/site/image-banner-home.webp"] },
};

const APP: FeatureSection = {
  id: "app",
  title: "Controle tudo pelo App Acquafy",
  items: [
    { title: "Vida útil dos filtros" },
    { title: "Dispositivos conectados" },
    { title: "Suporte rápido e direto" },
    { title: "Operação global" },
    { title: "Multi Idioma" },
  ],
  media: { bg: "/site/bg-essentials-section.webp", images: ["/site/sistema/phone-financeiro.webp"] },
};

const PPF = { title: "PPF - Polypropilene Filter", text: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." };
const ACF = { title: "ACF - Anti-Scale Activated Block Carbon Filter", text: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." };
const UFF = { title: "UFF - Ultra Filtration Filter", text: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias." };
const ROF = { title: "ROF - Reverse Osmose Filter", text: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), foi desenvolvido para atender pessoas que queiram ou necessitem do consumo de uma água extremamente pura." };
const AAF = { title: "AAF - Alkaline Antioxidant Filter", text: "Ele ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio" };

const FILTROS_UF: FeatureSection = {
  id: "filtros",
  title: "Linha UFF — Ultrafiltração de Alta Performance",
  items: [PPF, ACF, UFF, AAF],
  media: { bg: "/site/bg-essentials-section.webp", images: ["/img/filters/PPF.webp", "/img/filters/ACF.webp", "/img/filters/UFF.webp", "/img/filters/AAF.webp"] },
};

const FILTROS_RO: FeatureSection = {
  id: "filtros",
  title: "Linha ROF — Osmose Reversa de Alta Pureza",
  items: [PPF, ACF, ROF, AAF],
  media: { bg: "/site/bg-premium-section.webp", images: ["/img/filters/PPF.webp", "/img/filters/ACF.webp", "/img/filters/ROF.webp", "/img/filters/AAF.webp"] },
};

// Neo UP: os quatro cartões do banner WaaS atual.
const WAAS: FeatureSection = {
  id: "waas",
  title: "Água de qualidade por compra ou assinatura.",
  text: "ACQUAFY WAAS | ÁGUA COMO SERVIÇO",
  items: [
    { title: "4 filtros de alta performance" },
    { title: "20 estágios de tratamento" },
    { title: "Plug & Play" },
    { title: "Integração com geladeira" },
  ],
  media: { bg: "/site/banner-campanha-home.webp", images: [] },
};

export function featureSections(f: Family): FeatureSection[] {
  const t = traits(f);
  if (!t.panel) return [WAAS, FILTROS_UF];
  if (f.premium) return [PAINEL_PREMIUM, ACQUAFY_AI, APP, FILTROS_RO];
  return [PAINEL_LED, ACQUAFY_AI, APP, FILTROS_UF];
}

/* ── Três números ──────────────────────────────────────────────────────── */
export type BigNumber = { value: string; unit?: string; label: string };

export function numbers(f: Family): { title: string; text: string; items: BigNumber[] } {
  const t = traits(f);
  if (!t.panel)
    return {
      title: "Água pura todos os dias",
      text: "Mais praticidade. Menos garrafas plásticas. Opção de compra ou Lease.",
      items: [
        { value: "4", label: "Filtros de alta performance" },
        { value: "20", label: "Estágios de tratamento" },
        { value: "pH 9", unit: "+", label: "Água alcalina e antioxidante" },
      ],
    };
  if (f.premium)
    return {
      title: "Alta Performance",
      text: "Tecnologia global e filtros de última geração.",
      items: [
        { value: "99", unit: "%", label: "De pureza com Osmose Reversa" },
        { value: "pH 9", unit: "+", label: "Água alcalina e antioxidante" },
        { value: "15,6", unit: "″", label: "Painel LCD IPS Touch" },
      ],
    };
  return {
    title: "Alta Performance",
    text: "Tecnologia global e filtros de última geração.",
    items: [
      { value: "365", unit: "dias", label: "Contagem regressiva até a troca dos filtros" },
      { value: "pH 9", unit: "+", label: "Água alcalina e antioxidante" },
      { value: "24", unit: "/7", label: "Suporte inteligente" },
    ],
  };
}

/* ── Argumentos ("Porque escolher a Linha Neo") ────────────────────────── */
export const WHY = {
  title: "Porque escolher a Linha Neo",
  items: [
    { title: "App Acquafy", text: "Controle total pelo app de onde quiser." },
    { title: "Acquafy AI", text: "Inteligência que aprende seus hábitos." },
    { title: "IoT Inteligente", text: "Conectividade e dados em tempo real." },
    { title: "Água Personalizada", text: "Temperaturas e funções para cada momento." },
    { title: "Alta Performance", text: "Tecnologia global e filtros de última geração." },
    { title: "Design Global", text: "Acabamento sofisticado e premiado." },
  ] as FeatureItem[],
};
