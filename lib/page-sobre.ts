import type { Slide } from "./home-v2";
import { ROUTES } from "./site";
import type { Item } from "./pages-v2";

// Página Sobre (textos pt-br da página /sobre do site atual: SobreBanner, SobreQuemSomos, SobreEmpresas,
// SobreValores, SobreHistoria, SobreImpacto e CtaBanner).

export const SOBRE = {
  // banner no padrão do site (componente Hero, foto do banner do site atual)
  slides: [
  {
    eyebrow: "Acquafy Corporation",
    title: "Sobre a Acquafy",
    text: "Nossa missão é transformar o acesso à água de qualidade e melhorar vidas.",
    primary: { label: "Conheça nossa história", href: "#historia" },
    secondary: { label: "Fale com nossa equipe", href: ROUTES.contato },
    // SITE NEW V2\SOBRE NÓS\SOBRE NÓS - BANNER.png (9736×5476, logo de água sobre a plataforma, cidade ao fundo; sem diagrama):
    // no computador, a coluna de 1440 = 88% da largura; a borda esquerda da plataforma (46%) fica sempre depois do texto;
    // no celular/tablet a cena é o logo com a plataforma (27% a 73% da altura), o reflexo é complemento
    img: "/site/sobre/banner-v2.webp",
    imgSm: "/site/sobre/banner-v2-sm.webp",
    frame: 0.88, frameH: 0.8, cx: 0.55, cy: 0.5, after: 0.46, ratio: 9736 / 5476,
    phone: { w: 250, x: 0.64, top: 0.26, bottom: 0.74, fill: "#69a3d4" },
  },
  ] as Slide[],
  hero: {
    eyebrow: "Acquafy Corporation",
    title: "Sobre a Acquafy",
    text: "Nossa missão é transformar o acesso à água de qualidade e melhorar vidas.",
    primary: { label: "Conheça nossa história", href: "#historia" },
    secondary: { label: "Fale com nossa equipe", href: ROUTES.contato },
    // imagens do banner do site atual (copiadas de public/figma-assets para public/site/sobre)
    img: "/site/sobre/bg-desktop-lg.webp",
    imgSm: "/site/sobre/banner-card-mobile.webp",
    // destaques ao lado do título
    pills: [
      { icon: "calendar", text: "100% americana", title: "Fundada nos EUA em 2020" },
      { icon: "building", text: "Parte do grupo", title: "Interfy Corporation" },
      { icon: "phone", text: "Presença global com", title: "App + IoT + Acquafy AI" },
    ] as Item[],
  },
  strip: [
    { icon: "chip", title: "Tecnologia + IA", text: "Inteligência artificial aplicada à experiência da água" },
    { icon: "drop", title: "Purificação premium", text: "Água pura, segura e de qualidade superior" },
    { icon: "globe", title: "Conectividade global", text: "Soluções inteligentes com IoT e gestão em tempo real" },
    { icon: "leaf", title: "Sustentabilidade", text: "Impacto positivo para pessoas, comunidades e o planeta" },
  ] as Item[],
  about: {
    title: "Quem Somos",
    lead: "A Acquafy une tecnologia, inteligência artificial, conectividade e design premium para oferecer soluções modernas de purificação, gestão e experiência da água para casas, empresas e operações globais.",
    paragraphs: [
      "A Acquafy Corporation foi fundada em setembro de 2020, nos Estados Unidos, como parte do Interfy Corporation.",
      "Há quase 6 anos desenvolvemos soluções que transformam a forma como famílias, empresas e comunidades têm acesso a água de qualidade.",
      "Desde nossa fundação comercializamos purificadores, filtros, jarras, filtros de chuveiro e garrafas de água alcalina, sempre com foco em inovação, desempenho e bem-estar.",
      "Em 2026 entramos em uma nova fase com o lançamento de nossas linhas exclusivas de produtos e a expansão da Acquafy Global Smart Water Platform.",
    ],
    // ícone e rótulo curto de cada parágrafo (mesma ordem), em cartões
    marks: [
      { icon: "calendar", label: "Fundação" },
      { icon: "family", label: "Água de qualidade" },
      { icon: "box", label: "Produtos" },
      { icon: "globe", label: "Nova fase" },
    ],
    group: {
      prefix: "A Acquafy faz parte do",
      name: "Interfy Corporation",
      logo: "/site/sobre/logo-interfy-corp.webp",
      text: "Um grupo global de tecnologia com mais de 20 anos de história e experiência em inovação, transformação digital e soluções inteligentes.",
      stats: [
        { icon: "medal", title: "+20 anos", text: "de história e experiência global." },
        { icon: "globe", title: "Presença global", text: "operações e parceiros em vários continentes." },
        { icon: "nodes", title: "Ecossistemas digitais", text: "plataformas e marcas complementares." },
        { icon: "spark", title: "Inovação contínua", text: "investindo em pessoas, tecnologia e propósito." },
      ] as Item[],
    },
  },
  brands: {
    title: "Nossas Empresas e Marcas",
    items: [
      { name: "Interfy", img: "/site/sobre/logo-interfy.svg" },
      { name: "Ecofy", img: "/site/sobre/logo-ecofy.svg" },
      { name: "Injectra", img: "/site/sobre/logo-injectra.svg" },
      { name: "Innovecar", img: "/site/sobre/logo-innovecar.webp" },
      { name: "NeoAI", img: "/site/sobre/product-neoai.webp" },
      { name: "Processdoc", img: "/site/sobre/icon-processdoc.svg" },
      { name: "Acquafy", img: "/site/sobre/logo-b.svg" },
      { name: "Visionfy", img: "/site/sobre/logo-visionfy.svg" },
      { name: "Mediafy", img: "/site/sobre/logo-mediafy.svg" },
      { name: "Docsystem", img: "/site/sobre/icon-docsystem.svg" },
    ],
  },
  values: {
    title: "Nossos Valores",
    items: [
      { icon: "spark", title: "Inovação", text: "Criamos soluções que antecipam o futuro e resolvem problemas reais." },
      { icon: "shield", title: "Integridade", text: "Agimos com ética, transparência e responsabilidade." },
      { icon: "people", title: "Foco no cliente", text: "Entendemos necessidades e entregamos experiências excepcionais." },
      { icon: "leaf", title: "Sustentabilidade", text: "Desenvolvemos tecnologias que protegem a água e promovem a vida." },
      { icon: "handshake", title: "Parceria", text: "Acreditamos que juntos vamos mais longe e geramos mais impacto." },
      { icon: "globe", title: "Expansão global", text: "Levamos soluções inteligentes para o mundo todo." },
    ] as Item[],
  },
  history: {
    title: "Nossa História",
    items: [
      { year: "2020", icon: "drop", title: "Fundação", text: "A Acquafy é fundada nos EUA com o propósito de transformar a forma como o mundo cuida da água." },
      { year: "2021", icon: "box", title: "Desenvolvimento", text: "Desenvolvimento da linha inicial de produtos e da plataforma de gestão inteligente." },
      { year: "2024", icon: "play", title: "Ecossistema Neo", text: "Lançamento do ecossistema Neo e do Acquafy Media Network para educação, conteúdo e engajamento." },
      { year: "2025", icon: "wifi", title: "Conectividade", text: "Expansão da plataforma com App + IA + IoT conectando dispositivos e pessoas." },
      { year: "2026+", icon: "globe", title: "Nova fase global", text: "Nova fase de crescimento com presença global escalável e expansão da rede de parceiros." },
    ],
  },
  impact: {
    // título dividido: a parte em azul fecha a frase (bloco Numbers)
    title: "Nosso potencial de",
    accent: "impacto positivo para pessoas e para o planeta.",
    // documento v2.0: projeções não podem aparecer como resultado alcançado
    note: "Valores estimados com base no potencial de expansão da plataforma. Não representam resultados já alcançados.",
    stats: [
      { icon: "globe", label: "Alcance global", count: "180+", text: "países no alcance da plataforma" },
      { icon: "handshake", label: "Rede de parceiros", count: "150+", text: "parceiros distribuidores e integrados" },
      { icon: "people", label: "Pessoas impactadas", count: "+50M", text: "pessoas que podem ser beneficiadas" },
      { icon: "leaf", label: "Sustentabilidade", count: "Milhões", text: "de litros de água que podem ser preservados" },
      { icon: "chat", label: "Mídia inteligente", count: "+1Bi", text: "de interações de mídia que podem ser geradas" },
    ],
  },
  cta: {
    title: "Leve a Acquafy para sua família, sua empresa ou seu país.",
    action: { label: "Comprar agora", href: ROUTES.comprar },
    secondary: { label: "Fale com nossa equipe", href: ROUTES.contato },
  },
};
