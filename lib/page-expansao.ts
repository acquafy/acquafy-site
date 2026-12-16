import type { Slide } from "./home-v2";
import type { Item } from "./pages-v2";
import { ROUTES } from "./site";

// Expansão Global: textos em pt-br da página atual (/expansao-global do site antigo), sem dados novos.

export const EXPANSAO = {
  // banner no padrão do site (componente Hero, foto do banner do site atual)
  slides: [
  {
    eyebrow: "Nova fase",
    title: "Expansão Global",
    text: "Levando gestão inteligente de água e oportunidades para todos os continentes.",
    primary: { label: "Seja um parceiro", href: ROUTES.parceria },
    secondary: { label: "Falar com especialista", href: ROUTES.contato },
    // SITE NEW V2\EXPANSÃO GLOBAL\EXPANSÃO GLOBAL - BANNER v2.png (5972×2560: céu claro para o texto, cidade e água no pé)
    map: true, // mapa dos países com as conexões, por cima do céu
    img: "/site/expansao/banner-v4.webp",
    frame: 1, cx: 0.5, clear: 0.42, ratio: 5972 / 2560,
    phone: { w: 235, x: 0.8, top: 0.3, bottom: 0.97, fill: "#c0e3fb" },
  },
  ] as Slide[],
  // bloco "rede global": os 2 parágrafos do banner antigo + o cartão "Novos mercados" (saiu do rodapé do mapa)
  intro: {
    title: "Novos mercados,",
    accent: "novas oportunidades",
    text: "A Acquafy está construindo a maior rede global de hidratação inteligente, mídia digital e soluções sustentáveis.",
    paras: [
      "Com tecnologia escalável e parceiros estratégicos, estamos transformando a forma como o mundo acessa água pura, informação e bem-estar.",
      "Buscamos parceiros visionários para levar a Plataforma Acquafy a ainda mais cidades e comunidades, oferecendo impacto real e retorno sustentável.",
    ],
    primary: { label: "Explore oportunidades", href: ROUTES.parceria },
    // topo de linha (Neo Platinum), em ambiente real, passando em slide
    products: [
      { name: "Neo INFINITY", text: "Sofisticação sem limites.", img: "/site/expansao/ambiente-neo-infinity.webp", href: "/linha/platinum?modelo=neo-infinity#modelos" },
      { name: "Neo PRESTIGE", text: "Tecnologia integrada à arquitetura.", img: "/site/expansao/ambiente-neo-prestige.webp", href: "/linha/platinum?modelo=neo-prestige#modelos" },
      { name: "Neo PRIME", text: "Design e performance em perfeita harmonia.", img: "/site/expansao/ambiente-neo-prime.webp", href: "/linha/platinum?modelo=neo-prime#modelos" },
    ],
  },
  stats: [
    { icon: "globe", number: "16", label: "idiomas", text: "com presença ativa" },
    { icon: "handshake", number: "+150", label: "parceiros", text: "distribuidores e integradores" },
    { icon: "drop", number: "+2.000", label: "pontos", text: "instalados e em operação" },
    { icon: "chart", number: "Expansão", label: "contínua", text: "novos mercados toda semana" },
  ],
  presence: {
    title: "Presença global",
    accent: "em crescimento",
    text: "Uma rede internacional sólida, conectando pessoas, tecnologia e oportunidades.",
    regions: [
      { name: "América do Norte", countries: ["EUA", "Canadá", "México"] },
      { name: "América do Sul", countries: ["Brasil", "Argentina", "Colômbia", "Chile", "Peru e outros"] },
      { name: "Europa", countries: ["Reino Unido", "Espanha", "França", "Alemanha", "Itália e outros"] },
      { name: "África e Oriente Médio", countries: ["EAU", "Arábia Saudita", "África do Sul e outros"] },
      { name: "Ásia Pacífico", countries: ["Austrália", "Singapura", "Índia", "Japão e outros"] },
    ],
  },
  pillars: {
    title: "Nossos pilares para",
    accent: "expansão",
    items: [
      { icon: "handshake", title: "Parcerias estratégicas", text: "Trabalhamos com distribuidores, integradores e investidores que compartilham nossa visão de impacto e crescimento." },
      { icon: "layers", title: "Modelo escalável", text: "Tecnologia própria, operação padronizada e suporte completo para garantir crescimento consistente e rentável." },
      { icon: "globe", title: "Adaptação local", text: "Soluções flexíveis que se adaptam à cultura, necessidades e regulamentações de cada mercado." },
      { icon: "cap", title: "Capacitação contínua", text: "Treinamentos, marketing e suporte técnico para impulsionar nossos parceiros e garantir o sucesso da operação." },
      { icon: "leaf", title: "Impacto sustentável", text: "Promovemos saúde, inclusão, renda e preservação ambiental por meio do acesso a água pura e consciente." },
    ] as Item[],
  },
  cta: {
    title: "Faça parte da rede global Acquafy",
    accent: "rede global Acquafy",
    text: "Juntos podemos transformar milhões de vidas, gerar oportunidades e construir um futuro mais saudável e sustentável.",
    action: { label: "Seja um parceiro", href: ROUTES.parceria },
    secondary: { label: "Fale com um especialista", href: ROUTES.contato },
  },
};
