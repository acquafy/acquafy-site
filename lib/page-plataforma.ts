import { ROUTES } from "./site";
import type { Slide } from "./home-v2";
import type { Item } from "./pages-v2";

// Página Acquafy Platform (/smart-platform): textos pt-br da página antiga (app/plataforma do site atual).
// "Acquafy Media" virou Neo Media e "Neo Premium" virou linha Platinum (nomes atuais).

export const PLATAFORMA = {
  // banner: texto à esquerda; à direita, tablet e celular com as telas do sistema (foto)
  slides: [
    {
      eyebrow: "Ecossistema digital Acquafy",
      title: "Plataforma Web + App Inteligente",
      text: "Gestão global, App + AI + IoT em uma experiência integrada para mídia, parceiros, vendas e operação.",
      primary: { label: "Solicitar demonstração", href: ROUTES.contato },
      secondary: { label: "Falar com especialista", href: ROUTES.contato },
      // banner anterior (foto do site antigo: tablet + celular à direita, área limpa à esquerda), com as telas do Portal
      // já encaixadas nos aparelhos em cada idioma (/site/sistema/<idioma>/banner-plataforma.webp, escolhida pelo T())
      img: "/site/sistema/banner-plataforma.webp",
      frame: 1, // a foto inteira ocupa a coluna de 1440
      cx: 0.5,
      // tablet + celular sempre inteiros na metade direita; fundo já é limpo, então o texto não leva desfoque
      scene: { l: 0.49, r: 0.772, bg: "linear-gradient(90deg, #eef2fb 0%, #f7f9fc 30%, #f5f8fd 70%, #ecf1fb 100%)" },
      ratio: 2880 / 985,
      // celular/tablet: cena = tablet + celular (49–77% da largura, 18–82% da altura)
      phone: { w: 310, x: 0.63, top: 0.18, bottom: 0.82, fill: "#eef2fb" },
    },
  ] as Slide[],
  strip: [
    { icon: "database", title: "Cloud Platform", text: "Infraestrutura segura e escalável." },
    { icon: "spark", title: "App + AI", text: "Inteligência artificial para decisões e automação." },
    { icon: "wifi", title: "IoT & Dispositivos", text: "Monitoramento remoto e sensores conectados." },
    { icon: "globe", title: "Gestão Global", text: "Preparada para 180+ países e 16 idiomas." },
  ] as Item[],
  // bloco 1 · módulos: os 10 recursos antigos viraram 6 cartões (os textos longos de "Tudo conectado");
  // "App + IoT + AI", "Mapa Global" e "Configurações" foram para os blocos do app, global e perfis
  features: {
    title: "Tudo em uma",
    accent: "única plataforma",
    text: "Visão completa do negócio em tempo real: parceiros, mídia, vendas e comissões conectados em uma única experiência.",
    items: [
      { icon: "bars", title: "Dashboard Global", text: "Visão completa do negócio em tempo real, com operação global e multi-região." },
      { icon: "handshake", title: "Parceiros", text: "Gestão completa de parceiros Gold, Silver e Platinum. Rede Silver e regras comerciais estratégicas." },
      { icon: "qr", title: "QR Codes & Links", text: "Geração, rastreio, origem das vendas, performance e conversão em tempo real." },
      { icon: "megaphone", title: "Media Network", text: "Gestão de anunciantes, campanhas, criativos e exibição no Neo Media e na linha Platinum." },
      { icon: "store", title: "Produtos & Vendas", text: "Catálogo da linha Neo e acessórios, preços EUA, pedidos, clientes, faturamento e devoluções." },
      { icon: "invoice", title: "Comissões", text: "Cálculo e pagamento de comissões para Gold e Silver. Regra FOB do Platinum." },
    ] as Item[],
  },
  app: {
    title: "App +",
    accent: "AI + IoT",
    text: "Dispositivos, IoT e inteligência no app para os dispositivos Neo e Neo Media.",
    // telas do app que se revezam no celular
    imgs: ["purificadores", "home", "financeiro", "calendario", "suporte"].map((p) => `/site/sistema/phone-${p}.webp`),
    blocks: [
      { icon: "chart", title: "Monitoramento em tempo real" },
      { icon: "filters", title: "Status dos filtros" },
      { icon: "calendar", title: "Contagem regressiva 365 dias" },
      { icon: "drop", title: "Qualidade da água" },
      { icon: "bell", title: "Alertas automáticos" },
      { icon: "gear", title: "Manutenção preventiva" },
      { icon: "spark", title: "Acquafy AI Insights" },
    ] as Item[],
  },
  // selos de confiança em cartões grandes
  trust: {
    title: "Segura, escalável e",
    accent: "sempre disponível",
    items: [
      { icon: "shield", title: "Seguro & Confiável", text: "Dados protegidos." },
      { icon: "chart", title: "Escalável", text: "Performance elástica." },
      { icon: "nodes", title: "Integração Total", text: "App + Web + IoT + AI." },
      { icon: "clock", title: "Disponibilidade", text: "99,9% uptime." },
    ] as Item[],
  },
  global: {
    title: "Operação",
    accent: "global e escalável",
    map: "/site/plataforma/map-image.webp", // copiado de figma-assets do site atual
    stats: [
      { value: "180+", label: "Preparado para + de 180 países" },
      { value: "16", label: "Disponível em 16 idiomas" },
      { value: "100%", label: "Operação 100% global" },
      { value: "Recorrente", label: "Modelo de receita" },
    ],
  },
  // mapa só visual: a bandeira de cada idioma no país de origem (posição aproximada, não é local específico)
  languages: {
    title: "Uma experiência multilíngue",
    accent: "para equipes globais",
    items: [
      { flag: "br", label: "Português (Brasil)", lat: -10, lng: -52 },
      { flag: "pt", label: "Português (Portugal)", lat: 39.6, lng: -8.0 },
      { flag: "us", label: "English (Global)", lat: 39.5, lng: -98.5 },
      { flag: "uk", label: "English (England)", lat: 52.8, lng: -1.5 },
      { flag: "es", label: "Español", lat: 40.2, lng: -3.7 },
      { flag: "fr", label: "Français", lat: 46.6, lng: 2.4 },
      { flag: "de", label: "Deutsch", lat: 51.1, lng: 10.4 },
      { flag: "it", label: "Italiano", lat: 42.8, lng: 12.6 },
      { flag: "zh", label: "中文", lat: 35, lng: 103 },
      { flag: "ja", label: "日本語 (日本)", lat: 36.5, lng: 138.5 },
      { flag: "ko", label: "한국어 (한국)", lat: 36.3, lng: 127.8 },
      { flag: "sv", label: "Svenska (Sverige)", lat: 62, lng: 15.5 },
      { flag: "fi", label: "Suomi", lat: 63.5, lng: 26 },
      { flag: "ru", label: "Русский", lat: 60, lng: 90 },
      { flag: "ro", label: "Română (România)", lat: 45.9, lng: 24.9 },
      { flag: "he", label: "עברית (ישראל)", lat: 31.4, lng: 35.0 },
    ],
  },
  // perfis: ícone do banco ou selo de parceiro. Detalhes = os mesmos textos das páginas Parceiros e Corporate Media e dos módulos acima
  profiles: {
    title: "Perfis de",
    accent: "acesso",
    text: "Ajustes, usuários e permissões para cada perfil da plataforma.",
    items: [
      {
        icon: "account", title: "Admin Acquafy", text: "Acesso total à plataforma e gestão global.",
        rows: [
          { icon: "bars", label: "Dashboard Global", value: "Visão completa do negócio em tempo real, com operação global e multi-região." },
          { icon: "handshake", label: "Parceiros", value: "Gestão completa de parceiros Gold, Silver e Platinum. Rede Silver e regras comerciais estratégicas." },
          { icon: "store", label: "Produtos & Vendas", value: "Catálogo da linha Neo e acessórios, preços EUA, pedidos, clientes, faturamento e devoluções." },
          { icon: "invoice", label: "Comissões", value: "Cálculo e pagamento de comissões para Gold e Silver. Regra FOB do Platinum." },
        ],
      },
      {
        img: "/site/product-silver-e.webp", title: "Parceiro Silver", text: "Vendas, comissões e acompanhamento.",
        rows: [
          { icon: "user", label: "Perfil", value: "Afiliado / Indicador" },
          { icon: "chart", label: "Como ganha", value: "20% sobre vendas indicadas via link ou QR Code" },
          { icon: "check", label: "Entrada", value: "Cadastro simples e operação leve" },
          { icon: "people", label: "Ideal para", value: "Influenciadores, consultores, vendedores e parceiros locais." },
        ],
      },
      {
        img: "/site/product-gold-e.webp", title: "Parceiro Gold", text: "Gestão de equipe, vendas, comissões e relatórios.",
        rows: [
          { icon: "user", label: "Perfil", value: "Operador do Neo Media" },
          { icon: "chart", label: "Como ganha", value: "20% sobre vendas Neo via QR Code / link próprio" },
          { icon: "screen", label: "Receita extra", value: "Monetização de mídia local e operação do ponto de hidratação" },
          { icon: "store", label: "Ideal para", value: "Empreendedores, operadores de mídia e negócios locais" },
        ],
      },
      {
        img: "/site/product-platinum-e.webp", title: "Parceiro Platinum", text: "Gestão avançada, regras FOB e performance.",
        rows: [
          { icon: "user", label: "Perfil", value: "Distribuidor regional / master partner" },
          { icon: "truck", label: "Como opera", value: "Compra com 70% de desconto sobre o preço EUA" },
          { icon: "doc", label: "Regra comercial", value: "Modalidade FOB. Revenda livre na sua região." },
          { icon: "nodes", label: "Rede Silver", value: "Pode operar rede própria de parceiros Silver, pagando 20% para essa rede" },
        ],
      },
      {
        icon: "megaphone", title: "Anunciante", text: "Criação e gestão de campanhas e mídia.",
        rows: [
          { icon: "screen", label: "Campanhas e playlists", value: "Programe conteúdos, vídeos e promoções." },
          { icon: "share", label: "Gestão remota", value: "Controle seus equipamentos em qualquer lugar." },
          { icon: "qr", label: "QR Codes", value: "Conecte o público aos seus produtos, serviços e experiências." },
          { icon: "chart", label: "Acompanhamento", value: "Visualize o desempenho das suas campanhas na plataforma." },
        ],
      },
    ] as { icon?: string; img?: string; title: string; text: string; rows: { icon: string; label: string; value: string }[] }[],
  },
  ecosystem: {
    title: "Como a plataforma conecta o ecossistema",
    steps: [
      { icon: "drop", title: "Produtos Neo / Neo Media" },
      { icon: "phone", title: "App + IoT" },
      { icon: "database", title: "Plataforma Cloud" },
      { icon: "spark", title: "AI Insights" },
      { icon: "qr", title: "QR Codes + Vendas" },
      { icon: "invoice", title: "Comissões + Operação Global" },
    ] as Item[],
  },
  cta: {
    title: "Pronto para operar a nova geração da Acquafy?",
    accent: "nova geração",
    text: "The Global Smart Water Platform.",
    action: { label: "Solicitar demonstração", href: ROUTES.contato },
    secondary: { label: "Falar com especialista", href: ROUTES.contato },
  },
};
