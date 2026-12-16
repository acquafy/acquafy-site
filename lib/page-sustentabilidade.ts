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
    secondary: { label: "Conheça nossas iniciativas", href: "#initiatives" },
    // SITE NEW V2\SUSTENTABILIDADE\SUSTENTABILIDADE v2 - BANNER.png (7836×4040): esfera (52,8–74,3% × 28–69%) à direita, texto escuro sobre a luz da esquerda
    img: "/site/sustentabilidade/banner-v4.webp",
    imgSm: "/site/sustentabilidade/banner-v4-sm.webp",
    frame: 0.94, cx: 0.5, after: 0.525, ratio: 7836 / 4040,
    // imgSm: mesma foto com a névoa clara da manhã mais forte no alto, para o texto escuro ficar legível sobre as janelas
    phone: { w: 360, x: 0.635, top: 0.27, bottom: 0.7, fill: "#f0eae3", fillBot: "#2a7a7a" },
  },
  ] as Slide[],
  // texto e selos do antigo banner, usados no bloco "Tecnologia que faz a diferença"
  hero: {
    text: "A Acquafy combina tecnologia de ponta, inteligência artificial e design sustentável para entregar água pura, segura e acessível, reduzindo o impacto ambiental e promovendo um futuro mais saudável.",
    trust: [
      { icon: "badge", title: "Tecnologia confiável e certificada", text: "Filtragem em várias etapas, com a qualidade da água acompanhada em tempo real." },
      { icon: "recycle", title: "Materiais duráveis e recicláveis", text: "Componentes feitos para durar mais e que podem ser reciclados no fim do uso." },
      { icon: "globe", title: "Compromisso global com um futuro sustentável", text: "Menos garrafas plásticas e menos desperdício de água em cada lugar onde estamos." },
    ] as Item[],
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
      { icon: "leaf", title: "Menos plástico descartável", text: "Ajudamos a reduzir o uso de garrafas plásticas ao oferecer água pura acessível em locais estratégicos." },
      { icon: "spark", title: "Consumo consciente de energia", text: "Equipamentos eficientes e inteligentes que otimizam o consumo de energia." },
      { icon: "refresh", title: "Materiais recicláveis e duráveis", text: "Componentes de alta qualidade recicláveis e projetados para longa vida útil." },
      { icon: "drop", title: "Preservação da água", text: "Tecnologias que economizam água em cada etapa do processo de purificação." },
    ] as Item[],
  },
  impact: {
    title: "Nosso potencial de",
    accent: "impacto positivo",
    end: "Estimativas para pessoas e para o planeta.",
    // documento v2.0: projeções não podem aparecer como resultado alcançado
    note: "Valores estimados com base no potencial de expansão da plataforma. Não representam resultados já alcançados.",
    stats: [
      { value: "+50M", label: "pessoas que podem ser beneficiadas" },
      { value: "+2.000", label: "toneladas de plástico que podem ser evitadas por ano" },
      { value: "+15M", label: "litros de água que podem ser economizados por ano" },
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
