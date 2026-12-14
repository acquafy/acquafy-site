import type { Slide } from "./home-v2";
import { ROUTES } from "./site";
import type { Item } from "./pages-v2";

// Página Sustentabilidade: textos (pt-br) da página antiga /tecnologia
// (TecnologiaBanner, TecnologiaFazDiferenca, TecnologiaSustentSection) e de SobreImpacto.
// Fotos: as da página antiga ficam em /figma-assets do site atual, que este site não serve.
// Enquanto não forem copiadas para cá, os espaços mostram o fundo provisório (Slot sem src).
export const SUSTENTABILIDADE = {
  // banner no padrão do site (componente Hero, foto do banner do site atual)
  slides: [
  {
    eyebrow: "Tecnologia & Sustentabilidade",
    title: "Sustentabilidade em cada gota",
    text: "Inovação que transforma água em qualidade de vida e preserva o planeta para as futuras gerações.",
    primary: { label: "Faça parte dessa transformação", href: ROUTES.parceria },
    secondary: { label: "Conheça nossas iniciativas", href: "#iniciativas" },
    img: "/site/sustentabilidade/ts-banner-bg.webp",
    frame: 1, cx: 0.5, clear: 0.46, ratio: 3200 / 1093,
    phone: { w: 310, x: 0.625, top: 0.1, bottom: 0.86, fill: "#f4f8fc" },
  },
  ] as Slide[],
  // texto e selos do antigo banner, usados no bloco "Tecnologia que faz a diferença"
  hero: {
    text: "A Acquafy combina tecnologia de ponta, inteligência artificial e design sustentável para entregar água pura, segura e acessível, reduzindo o impacto ambiental e promovendo um futuro mais saudável.",
    trust: ["Tecnologia confiável e certificada", "Materiais duráveis e recicláveis", "Compromisso global com um futuro sustentável"],
  },
  strip: [
    { icon: "drop", title: "Água pura e segura" },
    { icon: "chip", title: "Tecnologia inteligente" },
    { icon: "leaf", title: "Sustentabilidade real" },
    { icon: "globe", title: "Impacto global positivo" },
  ] as Item[],
  initiatives: {
    title: "Nossas iniciativas",
    accent: "sustentáveis",
    text: "Acreditamos que a tecnologia deve caminhar junto com a responsabilidade ambiental. Por isso, nossas soluções são projetadas para reduzir o consumo de recursos, eliminar plásticos descartáveis e gerar impacto positivo real.",
    img: "/site/sustentabilidade/ts-sustent-bg.webp",
    items: [
      { icon: "leaf", title: "Menos plástico descartável", text: "Reduzimos milhões de garrafas plásticas ao oferecer água pura acessível em locais estratégicos." },
      { icon: "spark", title: "Consumo consciente de energia", text: "Equipamentos eficientes e inteligentes que otimizam o consumo de energia." },
      { icon: "refresh", title: "Materiais recicláveis e duráveis", text: "Componentes de alta qualidade recicláveis e projetados para longa vida útil." },
      { icon: "drop", title: "Preservação da água", text: "Tecnologias que economizam água em cada etapa do processo de purificação." },
    ] as Item[],
  },
  impact: {
    title: "Transformamos tecnologia em",
    accent: "impacto positivo",
    end: "Para pessoas e para o planeta.",
    stats: [
      { value: "+50M", label: "pessoas impactadas positivamente" },
      { value: "+2.000", label: "toneladas de plástico evitadas por ano" },
      { value: "+15M", label: "litros de água economizados por ano" },
      { value: "+180", label: "países no alcance da plataforma" },
    ],
  },
  tech: {
    title: "Tecnologia",
    accent: "que faz a diferença",
    // cartões: hardware, software e conectividade
    cardsTitle: "Soluções",
    cardsAccent: "completas",
    text: "Desenvolvemos soluções completas que unem hardware avançado, software inteligente e conectividade para oferecer a melhor experiência em purificação de água e gestão de impacto.",
    img: "/site/sustentabilidade/ts-hero-right.webp",
    items: [
      { icon: "filter", title: "Purificação Avançada", text: "Sistemas de filtragem multi-etapas que removem impurezas, odores, metais pesados e microrganismos, garantindo água pura e alcalina." },
      { icon: "chip", title: "Inteligência Artificial", text: "IA integrada para monitoramento da água, manutenção preditiva, uso otimizado e insights para operação e desempenho." },
      { icon: "wifi", title: "Conectividade IoT", text: "Dispositivos conectados em tempo real, com monitoramento remoto, atualizações e gestão centralizadas via plataforma Acquafy." },
      { icon: "chart", title: "Dados e Performance", text: "Dashboards completos com indicadores de uso, qualidade da água, receita e impacto para decisões estratégicas baseadas em dados." },
    ] as Item[],
  },
  cta: {
    title: "Inovação que cuida de pessoas e do planeta ao mesmo tempo.",
    accent: "pessoas e do planeta",
    action: { label: "Faça parte dessa transformação", href: ROUTES.parceria },
  },
};
