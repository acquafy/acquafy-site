import type { Slide } from "./home-v2";
import { ROUTES } from "./site";
import type { Item } from "./pages-v2";

// Programa de Parceria Global (textos pt da página /parceria do site atual).
// Nomes de produto atualizados: Acquafy Media → Neo Media; Linha Neo Premium → Linha Platinum;
// a antiga "Linha Essentials" (que incluía ULTRA e MAX) agora são as linhas Essentials e Professional.

type Row = { icon: string; label: string; value: string };
export type Tier = { key: string; name: string; medal: string; footer: string; cta: string; rows: Row[] };

export const PARCEIROS = {
  // banner no padrão do site (componente Hero, foto do banner do site atual)
  slides: [
  {
    eyebrow: "Nova fase global",
    title: "Programa de Parceria Global Acquafy",
    text: "Três níveis para crescer com a marca em escala global: indicar, operar ou distribuir.",
    primary: { label: "Modelos de parceria", href: "#modelos" },
    secondary: { label: "Falar com especialista", href: ROUTES.contato },
    // foto do usuário (aperto de mão na sala de reunião, com o Neo INFINITY SPARK H₂ e cadeiras; 5600×2880)
    img: "/site/parceiros/banner.webp",
    imgSm: "/site/parceiros/banner-sm.webp",
    frame: 0.6, cx: 0.5, cy: 0.54, after: 0.465, ratio: 5600 / 2880, light: true,
    phone: { w: 260, x: 0.63, top: 0.3, bottom: 0.76, fill: "#4d4a44" },
  },
  ] as Slide[],
  // faixa no rodapé do banner
  strip: [
    { icon: "phone", title: "App + AI + IoT", text: "Controle total na palma da mão" },
    { icon: "translate", title: "16 idiomas", text: "Plataforma pronta para o mundo" },
    { icon: "globe", title: "Preparado para 180+ países", text: "Estrutura pronta para a expansão global" },
    { icon: "play", title: "Media Network", text: "Rede global de conteúdo e valor" },
    { icon: "bars", title: "Expansão Global", text: "Presença em 6 regiões comerciais" },
  ],
  // números do programa (mesmos fatos dos níveis e da expansão)
  numbers: [
    { value: "20%", label: "Comissão Silver e Gold", text: "Sobre vendas indicadas via link ou QR Code." },
    { value: "US$ 2.000", label: "Entrada Gold", text: "Compra do Neo Media." },
    { value: "70%", label: "Desconto Platinum", text: "Sobre o preço EUA, modalidade FOB." },
    { value: "180+", label: "Países no alcance", text: "Em 6 regiões comerciais." },
  ],
  why: {
    title: "Por que se tornar um",
    accent: "parceiro Acquafy?",
    items: [
      { icon: "layers", title: "Modelo escalável", text: "Atue localmente com estrutura global e grande potencial de crescimento." },
      { icon: "refresh", title: "Receita recorrente", text: "Ganhos contínuos com vendas, mídia ou distribuição do ecossistema Neo." },
      { icon: "globe", title: "Expansão global", text: "Preparado para mais de 180 países, em 6 regiões comerciais." },
      { icon: "chip", title: "Tecnologia inteligente", text: "Plataforma com App, IA e IoT para mais eficiência e controle total." },
      { icon: "diamond", title: "Produtos de alta performance", text: "Purificadores Neo de alta performance para todos os perfis de mercado." },
      { icon: "support", title: "Suporte comercial", text: "Acompanhamento global com materiais, treinamentos e suporte multilíngue." },
    ] as Item[],
  },
  tiers: {
    title: "Modelos de",
    accent: "parceria",
    text: "Três níveis para crescer com a marca em escala global: indicar, operar ou distribuir.",
    items: [
      {
        key: "silver",
        name: "Silver",
        medal: "/site/product-silver-e.webp",
        footer: "Indica e recebe comissão sobre vendas.",
        cta: "Seja um parceiro Silver",
        rows: [
          { icon: "user", label: "Perfil", value: "Afiliado / Indicador" },
          { icon: "chart", label: "Como ganha", value: "20% sobre vendas indicadas via link ou QR Code" },
          { icon: "check", label: "Entrada", value: "Cadastro simples e operação leve" },
          { icon: "people", label: "Ideal para", value: "Influenciadores, consultores, vendedores e parceiros locais." },
        ],
      },
      {
        key: "gold",
        name: "Gold",
        medal: "/site/product-gold-e.webp",
        footer: "Opera o Neo Media e vende Neo.",
        cta: "Seja um parceiro Gold",
        rows: [
          { icon: "user", label: "Perfil", value: "Operador do Neo Media" },
          { icon: "chart", label: "Como ganha", value: "20% sobre vendas Neo via QR Code / link próprio" },
          { icon: "screen", label: "Receita extra", value: "Monetização de mídia local e operação do ponto de hidratação" },
          { icon: "check", label: "Entrada", value: "Compra do Neo Media por US$ 2.000" },
          { icon: "store", label: "Ideal para", value: "Empreendedores, operadores de mídia e negócios locais" },
        ],
      },
      {
        key: "platinum",
        name: "Platinum",
        medal: "/site/product-platinum-e.webp",
        footer: "Distribui Neo e expande regionalmente.",
        cta: "Seja um parceiro Platinum",
        rows: [
          { icon: "user", label: "Perfil", value: "Distribuidor regional / master partner" },
          { icon: "truck", label: "Como opera", value: "Compra com 70% de desconto sobre o preço EUA" },
          { icon: "doc", label: "Regra comercial", value: "Modalidade FOB. Revenda livre na sua região." },
          { icon: "alert", label: "Observação", value: "Sem comissão da Acquafy. Assume frete, impostos e taxas." },
          { icon: "nodes", label: "Rede Silver", value: "Pode operar rede própria de parceiros Silver, pagando 20% para essa rede" },
          { icon: "globe", label: "Entrada", value: "Estrutura regional de distribuição." },
        ],
      },
    ] as Tier[],
  },
  products: {
    title: "Produtos para cada",
    accent: "modelo de parceria",
    neo: {
      title: "Linhas Essentials e Professional",
      text: "Silver pode indicar e vender toda a linha Neo.",
      list: [
        { name: "Neo UP", img: "/img/p/neo-up.webp" },
        { name: "Neo FIT", img: "/img/p/neo-fit.webp" },
        { name: "Neo TOUCH", img: "/img/p/neo-touch.webp" },
        { name: "Neo PLUS", img: "/img/p/neo-plus.webp" },
        { name: "Neo SMART H₂", img: "/img/p/neo-smart-h2.webp" },
        { name: "Neo ULTRA", img: "/img/p/neo-ultra.webp" },
        { name: "Neo ULTRA SPARK", img: "/img/p/neo-ultra-spark.webp" },
        { name: "Neo ULTRA SPARK H₂", img: "/img/p/neo-ultra-spark-h2.webp" },
        { name: "Neo MAX", img: "/img/p/neo-max.webp" },
        { name: "Neo MAX SPARK", img: "/img/p/neo-max-spark.webp" },
        { name: "Neo MAX SPARK H₂", img: "/img/p/neo-max-spark-h2.webp" },
      ],
      links: [
        { label: "Linha Essentials", href: "/linha/essentials" },
        { label: "Linha Professional", href: "/linha/professional" },
      ],
    },
    platinum: {
      title: "Linha Platinum",
      text: "Silver e Gold vendem. Platinum distribui.",
      list: [
        { name: "Neo INFINITY", img: "/img/p/neo-infinity.webp" },
        { name: "Neo PRESTIGE", img: "/img/p/neo-prestige.webp" },
        { name: "Neo PRIME", img: "/img/p/neo-prime.webp" },
      ],
      link: { label: "Linha Platinum", href: "/linha/platinum" },
    },
    media: {
      title: "Neo Media",
      text: "Gold opera e monetiza. Ideal para mídia e hidratação.",
      img: "/site/acquafy-media-totem.webp",
      link: { label: "Corporate Media", href: "/corporate-media" },
    },
  },
  how: {
    title: "Como funciona o",
    accent: "Programa de Parceria Global",
    steps: [
      { icon: "medal", title: "Escolha seu nível", text: "Selecione o modelo de parceria que melhor se encaixa no seu perfil e na sua estratégia." },
      { icon: "phone", title: "Receba estrutura digital", text: "Acesso ao App, materiais, treinamentos, links, QR Codes e suporte multilíngue." },
      { icon: "megaphone", title: "Ative vendas, mídia ou distribuição", text: "Indique, opere o Neo Media ou distribua a linha Neo na sua região." },
      { icon: "bars", title: "Escale com a Plataforma Acquafy", text: "Acompanhe resultados, expanda sua rede e cresça com o ecossistema global." },
    ] as Item[],
  },
  ops: {
    title: "Uma operação",
    accent: "global, simples e inteligente",
    img: "/site/sistema/phone-financeiro.webp",
    items: [
      { icon: "database", title: "Plataforma Cloud", text: "Infraestrutura segura, escalável e sempre disponível." },
      { icon: "qr", title: "QR Codes e Links", text: "Gere links e QR Codes personalizados para vendas e mídia." },
      { icon: "chart", title: "Vendas e Comissões", text: "Acompanhe vendas, comissões e relatórios em tempo real." },
      { icon: "phone", title: "App + AI + IoT", text: "Controle total, dados inteligentes e gestão de dispositivos." },
      { icon: "screen", title: "Media Network", text: "Rede de conteúdo e valor para sua operação." },
    ] as Item[],
    // blocos de complemento ao lado do celular (estrutura da tela 07 da Home), um conjunto por item; só o que os itens e os níveis já dizem
    shots: ["home", "solicitar", "financeiro", "purificadores", "home"].map((p) => `/site/sistema/phone-${p}.webp`),
    modules: [
      { title: "Plataforma Cloud", text: "Infraestrutura segura, escalável e sempre disponível.", blocks: [
        { icon: "database", value: "Sempre disponível", label: "Infraestrutura em nuvem" },
        { icon: "shield", value: "Segura", label: "Dados protegidos" },
        { icon: "layers", value: "Escalável", label: "Cresce com a sua operação" },
      ] },
      { title: "QR Codes e Links", text: "Gere links e QR Codes personalizados para vendas e mídia.", blocks: [
        { icon: "qr", value: "QR Code próprio", label: "Personalizado para vendas e mídia" },
        { icon: "share", value: "Link próprio", label: "Para indicar e vender" },
        { icon: "store", value: "Vendas e mídia", label: "Cada canal com o seu código" },
      ] },
      { title: "Vendas e Comissões", text: "Acompanhe vendas, comissões e relatórios em tempo real.", blocks: [
        { icon: "chart", value: "Tempo real", label: "Vendas e comissões acompanhadas" },
        { icon: "card", value: "20% sobre vendas", label: "Comissão Silver e Gold" },
        { icon: "bars", value: "Relatórios", label: "Desempenho da sua operação" },
      ] },
      { title: "App + AI + IoT", text: "Controle total, dados inteligentes e gestão de dispositivos.", blocks: [
        { icon: "phone", value: "Controle total", label: "Tudo no aplicativo Acquafy" },
        { icon: "chip", value: "Dados inteligentes", label: "Com a Acquafy AI" },
        { icon: "devices", value: "Dispositivos", label: "Gestão dos purificadores" },
      ] },
      { title: "Media Network", text: "Rede de conteúdo e valor para sua operação.", blocks: [
        { icon: "screen", value: "Neo Media", label: "Rede de conteúdo nos pontos" },
        { icon: "megaphone", value: "Mídia local", label: "Monetização no ponto de hidratação" },
        { icon: "globe", value: "Preparado para 180+ países", label: "Expansão global" },
      ] },
    ],
  },
  cta: {
    title: "Pronto para crescer com a Acquafy?",
    accent: "crescer com a Acquafy?",
    text: "Junte-se ao ecossistema de gestão inteligente de água que mais cresce no mundo.",
    action: { label: "Quero ser parceiro", href: "#modelos" },
    secondary: { label: "Solicitar apresentação", href: ROUTES.contato },
  },
};
