import type { PSStep } from "@/components/v2/ProblemSolution";
import type { Scene } from "@/components/v2/MediaScenes";
import { ROUTES } from "./site";

// Home na estrutura do documento v2.0 (seção 07, "Mapa da nova homepage"): 14 telas na ordem definida.
// Textos e botões das seções 08–12 do documento. Imagens e vídeos: provisórios até a produção (seção 16);
// `img` vazio = espaço reservado. Preços em US$ como no documento (moeda por região ainda a definir).

export type L = { label: string; href: string };
const buy = (familia: string, modelo: string) => ROUTES.comprarModelo(familia, modelo);
const ESS = "/linha/essentials", PRO = "/linha/professional", PRE = "/linha/platinum";
const usd = (n: number) => `US$ ${n.toLocaleString("en-US")}`;

/* Tela 02 — Acquafy Voice + AI: texto à esquerda, vídeo à direita */
export const T02 = {
  eyebrow: "Acquafy Voice + AI",
  status: "Recurso em desenvolvimento",
  title: "A tecnologia que entende você.",
  text: "Interaja com seu Acquafy de forma natural, utilizando sua voz.",
  primary: { label: "Veja em ação", href: "/voice-ai#video" },
  secondary: { label: "Saiba mais", href: "/voice-ai" },
  video: "",
};

/* Tela 03 — Neo Essentials: carrossel com 2 banners por vez no computador e 1 no celular (5 famílias) */
export const T03 = {
  title: "Design e tecnologia para transformar o seu dia a dia.",
  text: "Conheça a linha residencial da Acquafy.",
  primary: { label: "Faça seu pedido", href: buy("neo-essentials", "neo-fit") },
  secondary: { label: "Saiba mais", href: ESS },
  cards: [
    { name: "Neo UP", call: "Simples. Elegante. Essencial.", price: `A partir de ${usd(400)} ou ${usd(40)}/mês`, img: "/site/card-neo-up.webp", light: true, frame: { cx: 0.630, left: 0.499, right: 0.761, top: 0.207, bottom: 0.605, ratio: 3687 / 3277 }, product: "/img/p/neo-up.webp", more: ESS, buy: buy("neo-up", "neo-up") },
    { name: "Neo FIT", call: "Tecnologia que se adapta a sua rotina.", price: `A partir de ${usd(500)} ou ${usd(50)}/mês`, img: "/site/card-neo-fit.webp", light: true, frame: { cx: 0.669, left: 0.547, right: 0.790, top: 0.188, bottom: 0.638, ratio: 2181 / 1708 }, product: "/img/p/neo-fit.webp", more: ESS, buy: buy("neo-essentials", "neo-fit") },
    { name: "Neo TOUCH", call: "Sua experiência ao alcance de um toque.", price: `A partir de ${usd(600)} ou ${usd(60)}/mês`, img: "/site/card-neo-touch.webp", light: true, frame: { cx: 0.640, left: 0.494, right: 0.786, top: 0.185, bottom: 0.624, ratio: 2956 / 2370 }, product: "/img/p/neo-touch.webp", more: ESS, buy: buy("neo-essentials", "neo-touch") },
    { name: "Neo PLUS", call: "Mais possibilidades para o seu dia a dia.", price: `A partir de ${usd(700)} ou ${usd(70)}/mês`, img: "/site/card-neo-plus.webp", light: true, frame: { cx: 0.654, left: 0.515, right: 0.793, top: 0.194, bottom: 0.581, ratio: 3296 / 2813 }, product: "/img/p/neo-plus.webp", more: ESS, buy: buy("neo-essentials", "neo-plus") },
    { name: "Neo SMART H₂", call: "Uma nova experiência com a água hidrogenada.", price: `A partir de ${usd(700)} ou ${usd(70)}/mês`, img: "/site/card-neo-smart-h2.webp", light: true, frame: { cx: 0.651, left: 0.494, right: 0.808, top: 0.248, bottom: 0.649, ratio: 3156 / 2958 }, product: "/img/p/neo-smart-h2.webp", more: ESS, buy: buy("neo-essentials", "neo-smart-h2") },
  ],
};

/* Tela 04 — Acquafy WaaS: vídeo comercial e condições de compra/locação */
export const T04 = {
  eyebrow: "Acquafy WaaS",
  offer: [
    { label: "Compra", value: usd(400) },
    { label: "WaaS", value: `${usd(40)}/mês`, note: "por 36 meses" },
  ],
  product: "Neo UP",
  primary: { label: "Faça seu pedido", href: buy("neo-up", "neo-up") },
  secondary: { label: "Conheça o WaaS", href: "/waas" },
  // problema > solução: foto e texto trocam juntos (o problema passa rápido; a solução fica mais tempo)
  steps: [
    { label: "Antes", img: "/site/waas-woman-bottles-2.webp", pos: "62% 35%", alt: "Mulher carregando fardos de garrafas de água",
      title: "Cansado de carregar água toda semana?", text: "Fardos pesados, idas ao mercado e garrafas plásticas acumulando em casa." },
    { label: "Com o WaaS", img: "/site/waas-woman-purifier-3.webp", pos: "52% 35%", alt: "Mulher bebendo água do purificador Acquafy na cozinha",
      title: "Então chega. Conheça o Acquafy WaaS.", text: "Água de qualidade para toda a família, com uma simples mensalidade." },
  ] as [PSStep, PSStep],
};

/* Tela 05 — Neo Professional: dois banners amplos (ULTRA e MAX) */
export const T05 = {
  title: "Desempenho profissional para ambientes que exigem mais.",
  text: "Soluções para empresas e ambientes profissionais.",
  cards: [
    { name: "Neo ULTRA", call: "Bancada · Standard, SPARK e SPARK H₂", price: `A partir de ${usd(1000)} ou ${usd(100)}/mês`, img: "/site/card-neo-ultra.webp", light: true, frame: { cx: 0.645, left: 0.477, right: 0.811, top: 0.225, bottom: 0.602, ratio: 3133 / 2844 }, product: "/img/p/neo-ultra.webp", more: PRO, buy: buy("neo-ultra", "neo-ultra") },
    { name: "Neo MAX", call: "Coluna · Standard, SPARK e SPARK H₂", price: `A partir de ${usd(1200)} ou ${usd(120)}/mês`, img: "/site/card-neo-max.webp", light: true, frame: { cx: 0.605, left: 0.524, right: 1.000, top: 0.235, bottom: 0.716, ratio: 2752 / 2508, hd: 0.836, anchor: "left" as const, sm: 1.12 } /* computador: conjunto suporte de copos (topo) + produto e mesa (base) ocupa a altura toda do espaço; produto encostado no início do espaço, mesa segue para a direita */, product: "/img/p/neo-max.webp", more: PRO, buy: buy("neo-max", "neo-max") },
  ],
};

/* Tela 06 — Neo Platinum: três famílias em ambientes sofisticados + link discreto para empresas */
export const T06 = {
  title: "Uma experiência extraordinária.",
  text: "A expressão máxima do design e da tecnologia.",
  cards: [
    { name: "Neo INFINITY", call: "Sofisticação sem limites.", price: `A partir de ${usd(1700)} ou ${usd(170)}/mês`, img: "/site/card-neo-infinity.webp", light: true, frame: { cx: 0.723, left: 0.594, right: 0.852, top: 0.207, bottom: 0.660, ratio: 2900 / 2326 }, product: "/img/p/neo-infinity.webp", more: PRE, buy: buy("neo-infinity", "neo-infinity") },
    { name: "Neo PRESTIGE", call: "Tecnologia integrada à arquitetura.", price: `A partir de ${usd(1730)} ou ${usd(173)}/mês`, img: "/site/card-neo-prestige.webp", light: true, frame: { cx: 0.657, left: 0.504, right: 0.810, top: 0.221, bottom: 0.663, ratio: 2964 / 2936 }, product: "/img/p/neo-prestige.webp", more: PRE, buy: buy("neo-prestige", "neo-prestige") },
    { name: "Neo PRIME", call: "Design e performance em perfeita harmonia.", price: `A partir de ${usd(1700)} ou ${usd(170)}/mês`, img: "/site/card-neo-prime.webp", light: true, frame: { cx: 0.660, left: 0.538, right: 0.781, top: 0.300, bottom: 0.557, ratio: 3688 / 3222 }, product: "/img/p/neo-prime.webp", more: PRE, buy: buy("neo-prime", "neo-prime") },
  ],
};

/* Tela 07 — Acquafy App: vídeo à esquerda, texto e lojas à direita */
export const T07 = {
  eyebrow: "Acquafy App",
  title: "Toda a experiência Acquafy na palma da sua mão.",
  text: "Do primeiro pedido ao uso diário do seu purificador.",
  // blocos ao lado do celular: dados de exemplo das telas do app (as mesmas do celular)
  modules: [
    { title: "My Orders / My Acquafy", text: "Acompanhar pedidos e gerenciar equipamentos.", blocks: [
      { icon: "truck", value: "Pedido a caminho", label: "Chega hoje, das 14h às 17h" },
      { icon: "devices", value: "2 purificadores", label: "Cozinha e escritório no mesmo app" },
      { icon: "invoice", value: "4 pedidos", label: "Histórico completo de compras" },
    ] },
    { title: "Acquafy AI / Voice", text: "Obter orientação e interagir por voz quando disponível.", blocks: [
      { icon: "voice", value: "“Quanto bebi hoje?”", label: "Pergunte por voz ou por texto" },
      { icon: "drop", value: "1,6 L hoje", label: "64% da meta diária de 2,5 L" },
      { icon: "thermo", value: "250 ml gelada", label: "Peça e o purificador serve" },
    ] },
    { title: "Water Consumption", text: "Consultar consumo em modelos com dados compatíveis.", blocks: [
      { icon: "bars", value: "12,4 L na semana", label: "8% a mais que a semana anterior" },
      { icon: "drop", value: "1,8 L por dia", label: "Média diária de consumo" },
      { icon: "leaf", value: "25 garrafas", label: "Plásticas que deixaram de ser usadas" },
    ] },
    { title: "Filter Management", text: "Acompanhar filtros e reposições.", blocks: [
      { icon: "alert", value: "Carvão ativado em 18%", label: "Troca em cerca de 12 dias" },
      { icon: "filters", value: "4 filtros", label: "Vida útil de cada etapa em tempo real" },
      { icon: "cart", value: "Reposição", label: "Pedido do filtro direto pelo app" },
    ] },
    { title: "My Subscription / Support", text: "Gerenciar contratos, pagamentos e suporte.", blocks: [
      { icon: "card", value: "WaaS ativo", label: "Mês 8 de 36 do contrato" },
      { icon: "calendar", value: "15 de dezembro", label: "Próximo pagamento" },
      { icon: "chat", value: "Suporte", label: "Chat e visita técnica pelo app" },
    ] },
  ],
  primary: { label: "Conheça o aplicativo", href: ROUTES.appAiIot },
  secondary: { label: "Baixe o app", href: "/app#download" },
  video: "",
  phone: "/site/app-home-mobile.webp",
};

/* Tela 08 — Experiência com a água */
export const T08 = {
  title: "A água perfeita para cada momento.",
  text: "Água na temperatura certa para cada rotina, do leite ao café, conforme os recursos do seu Acquafy.",
  primary: { label: "Conheça os modelos", href: ESS },
  // imagens de cada tipo de água: Figma "Acquafy - SITE V2" (nó 4274:27825)
  // o aparelho serve água: a linha de cima é a água e a temperatura; a bebida entra só como uso
  types: [
    { main: "Água natural", sub: "Temperatura ambiente", img: "/site/agua/natural.webp" },
    { main: "Água gelada", sub: "Para se refrescar", img: "/site/agua/gelada.webp" },
    { main: "Água a 45 °C", sub: "Ideal para leite", img: "/site/agua/leite.webp" },
    { main: "Água a 65 °C", sub: "Ideal para chá", img: "/site/agua/cha.webp" },
    { main: "Água a 85 °C", sub: "Ideal para café", img: "/site/agua/cafe.webp" },
    { main: "Água a 100 °C", sub: "Para preparos quentes", img: "/site/agua/quente.webp" },
    { main: "Água com gás", sub: "SPARK", img: "/site/agua/gas.webp" },
    { main: "Água hidrogenada", sub: "H₂", img: "/site/agua/hidrogenada.webp" },
  ],
  img: "",
};

/* Tela 09 — Tecnologia de filtragem (animação 3D dos 4 estágios) */
export const T09 = {
  title: "Performance, qualidade e proteção para cada gota",
  text: "Os filtros Acquafy são projetados para manter a água sempre pura, segura e com o máximo desempenho em todos os equipamentos Acquafy.",
  primary: { label: "Comprar filtros", href: ROUTES.comprarFiltros },
  secondary: { label: "Conheça nossa tecnologia", href: ROUTES.filtragem },
  // blocos dos estágios; textos dos filtros: os mesmos do site atual (components/CheckinProduct.tsx, pt-br)
  stages: [
    { code: "PPF", name: "Pré-filtragem", thumbs: ["/images/filters/PPF.webp"], filters: [
      { code: "PPF", title: "Polipropileno", label: "/site/filtros/ppf.webp", desc: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
    ] },
    { code: "ACF", name: "Carvão ativado", thumbs: ["/images/filters/ACF.webp"], filters: [
      { code: "ACF", title: "Carvão Ativado Anti-Escala", label: "/site/filtros/acf.webp", desc: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
    ] },
    { code: "UFF / ROF", name: "Ultrafiltração ou osmose reversa", thumbs: ["/images/filters/UFF.webp", "/images/filters/ROF.webp"], filters: [
      { code: "UFF", title: "Ultrafiltração", label: "/site/filtros/uff.webp", desc: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias.", note: "Presente nos modelos Essentials e Professional sem H₂ e no Neo Media." },
      { code: "ROF", title: "Osmose Reversa", label: "/site/filtros/rof.webp", desc: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), foi desenvolvido para atender pessoas que queiram ou necessitem do consumo de uma água extremamente pura.", note: "Presente nos modelos H₂ e Platinum." },
    ] },
    { code: "AAF", name: "Estágio final", thumbs: ["/images/filters/AAF.webp"], filters: [
      { code: "AAF", title: "Alcalino Antioxidante", label: "/site/filtros/aaf.webp", desc: "Ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio." },
    ] },
  ],
};

/* Tela 10 — Acquafy Corporate Media */
export const T10 = {
  eyebrow: "Acquafy Corporate Media",
  title: "Água de qualidade. Comunicação sem limites.",
  text: "Hidratação e comunicação digital para empresas e espaços públicos.",
  primary: { label: "Conheça o Corporate Media", href: "/corporate-media" },
  secondary: { label: "Solicite uma proposta", href: ROUTES.contato },
  // benefícios: os mesmos destaques da página Corporate Media (CORPORATE.strip em pages-v2.ts)
  benefits: [
    { icon: "drop", title: "Hidratação premium" },
    { icon: "screen", title: "Mídia digital" },
    { icon: "layers", title: "Gestão remota" },
    { icon: "phone", title: "App + AI + IoT" },
  ],
  // anúncios na tela do Neo Media, trocando sozinhos ("" = o banner original da foto)
  // (anúncios: Marketing/media-anuncios/saida; fotos originais: SITE NEW V2/HOME/10 CORPORATE MEDIA)
  ads: ["ad:neo-media", "ad:neo-max", "ad:neo-prestige", "ad:neo-infinity"], // anúncios montados pelo site (components/v2/MediaAd.tsx), no idioma da página; cobrem também o anúncio da foto
  // locais, trocando com a rolagem; screen = cantos da tela na foto (sup. esq., sup. dir., inf. dir., inf. esq.)
  scenes: [
    { img: "/site/media-shopping.webp", alt: "Neo Media em um shopping", s: 1.1013, t: -0.1013, r: 0, ml: "-25.43%",
      screen: [[0.7125, 0.1955], [0.8005, 0.1700], [0.8005, 0.5270], [0.7125, 0.5275]] },
    { img: "/site/media-aeroporto.webp", alt: "Neo Media em um aeroporto", s: 1, t: 0, r: 0, ml: "-22.4%",
      screen: [[0.6848, 0.1078], [0.7866, 0.0930], [0.7860, 0.4833], [0.6848, 0.4795]] },
    { img: "/site/media-academia.webp?v=3", alt: "Neo Media em uma academia", s: 1.054, t: -0.035, r: -0.024, ml: "-22.4%",
      screen: [[0.6892, 0.1418], [0.7796, 0.1157], [0.7798, 0.4925], [0.6892, 0.4925]] },
  ] as Scene[],
};

/* Tela 11 — Acquafy Global Network (mapa só com dados reais) */
export const T11 = {
  eyebrow: "Acquafy Global Network",
  title: "Encontre a Acquafy perto de você.",
  text: "Conheça a rede de atendimento e hidratação Acquafy.",
  status: "Mapa em preparação",
  primary: { label: "Ver rede", href: "/rede" },
  secondary: { label: "Saiba mais", href: ROUTES.expansao },
  img: "/site/bg-desktop-city.webp",
};

/* Tela 12 — Acessórios (os filtros ficaram na tela 09) */
export const T12 = [
  { eyebrow: "Acquafy Accessories", title: "Complete sua experiência Acquafy.", text: "Conheça os acessórios compatíveis com o seu modelo.", primary: { label: "Comprar agora", href: ROUTES.acessorios }, secondary: { label: "Saiba mais", href: ROUTES.acessorios }, img: "/site/acessorios-cena.webp" },
];

/* Tela 13 — Programa Global de Parceiros: um banner institucional, sem os quadros de níveis */
export const T13 = {
  eyebrow: "Programa Global de Parceiros",
  title: "Cresça com a Acquafy.",
  text: "Faça parte de uma nova geração de negócios.",
  primary: { label: "Seja um parceiro Acquafy", href: ROUTES.parceria },
  img: "",
};
