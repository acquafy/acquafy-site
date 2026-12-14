import type { MeetFrame } from "./lines-v2";
import { ROUTES } from "./site";
import type { Link, Slide } from "./home-v2";

// Páginas V2 (referências em ACQ - MATERIAIS DE SUPORTE\SITE NEW V2\IMAGENS BASE).
// O banner de cada página segue a imagem "… - BANNER" quando ela existe; o resto segue a imagem da página.
// Textos das referências. Imagens provisórias: `img` vazio = espaço reservado até a imagem final.

/** `steps`: o item ocupa um passo de rolagem por etapa (uma foto cada); o nome da etapa da foto fica marcado. */
// icon (co2/h2): a etapa só aparece nos modelos que têm o recurso (mesma regra dos itens)
/** `hide`: modelos (id) em que a etapa/o item não aparece (ex.: o Neo Media não tem tela LCD nem água quente). */
export type Step = { label: string; note?: string; img?: string; imgBy?: Record<string, string>; icon?: string; hide?: string[] };
export type Item = { icon: string; title: string; hide?: string[]; only?: string[]; text?: string; img?: string; imgBy?: Record<string, string>; duo?: [string, string]; videos?: string[]; steps?: Step[]; filters3d?: boolean; info?: string; panel?: { ratio: number; x: number; y: number; w: number; h: number; rx: number; ry: number }; ads?: { ratio: number; x: number; y: number; w: number; h: number; srcs: string[]; quad?: [[number, number], [number, number], [number, number], [number, number]] }; frame?: MeetFrame };

const buy = (familia: string, modelo: string) => ROUTES.comprarModelo(familia, modelo);
const demo = (id: string) => `/demo?produto=${id}`;

/* ── Banners (também são os slides do banner da home, na ordem das bolinhas das referências) ── */
// SITE NEW V2\HOME - BANNER 8.png (9736×5476, Neo Media num corredor corporativo, homem enchendo o copo): no
// computador, o mesmo bloco do banner 2 (não veio diagrama próprio); o texto fica sobre o corredor (até 46%, antes
// da coluna branca); no celular/tablet a cena é o totem + o homem (ação direta), 56,6–73% × 20–80%
/** anúncios do site (MediaAd, traduzidos) que cobrem a tela do Neo Media nas fotos */
const ADS = ["ad:neo-media", "ad:neo-max", "ad:neo-prestige", "ad:neo-infinity"];

const MEDIA_PHOTO = {
  img: "/site/banners/home-media.webp",
  imgSm: "/site/banners/home-media-sm.webp",
  frame: 0.683,
  frameH: 0.631,
  cx: 0.506,
  clear: 0.46,
  ratio: 9736 / 5476,
  phone: { w: 320, x: 0.648, top: 0.2, bottom: 0.8, fill: "#85796f" },
  // tela do totem na foto (cantos medidos em home-media.webp; a -sm tem o mesmo enquadramento): os anúncios montados
  // pelo site (MediaAd, no idioma da página) cobrem o anúncio em português gravado na foto
  screen: [[0.6026, 0.2309], [0.6595, 0.2432], [0.6592, 0.4771], [0.6026, 0.4771]] as [[number, number], [number, number], [number, number], [number, number]],
  ads: ["ad:neo-media", "ad:neo-max", "ad:neo-prestige", "ad:neo-infinity"],
  // a cabeça do homem entra na frente da tela: a máscara (mesmo enquadramento da foto) recorta o anúncio ali
  screenMask: "/site/banners/home-media-screen-mask.png",
};

export const BANNER = {
  // documento v2.0, Banner 01 (texto e preço de referência em US$; moeda por região ainda a definir)
  up: {
    eyebrow: "Neo UP",
    title: "Uma nova forma de viver.",
    text: "Compre por US$ 400 ou tenha seu Acquafy por US$ 40/mês.",
    primary: { label: "Faça seu pedido", href: buy("neo-up", "neo-up") },
    secondary: { label: "Conheça a Linha Neo Essentials", href: "/linha/essentials" },
    // SITE NEW V2\HOME - BANNER - cena 2.png (9736×5476, última imagem do vídeo): no computador, 72% da largura com centro
    // em 58,9% (bloco deslocado para a direita): Neo UP logo à direita do texto, geladeira e moça inteiras
    img: "/site/banners/home-up.webp",
    imgSm: "/site/banners/home-up-sm.webp",
    // vídeo definitivo (SITE NEW V2/BANNER 1 NEO UP.mp4, 3840×2160, 5,46 s, mesmo enquadramento das cenas 1 e 2): toca inteiro
    video: "/site/v/home-up",
    frame: 0.72,
    cx: 0.589,
    after: 0.528, // borda esquerda do Neo UP na foto: nunca fica por baixo do texto
    ratio: 9736 / 5476,
    focus: "100% 50%", // tablet: Neo UP, geladeira e moça no centro do bloco
    phone: { w: 300, x: 0.661, top: 0.375, bottom: 0.64, fill: "#d0ced1" }, // celular/tablet: cena = Neo UP + dispensador (topo do Neo UP 37,5% até a base dele 64%; da borda esquerda do Neo UP 52,8% à direita do dispensador 79,4%, centro 66,1%), centralizada entre texto e botões; reflexo e moça são complemento
    product: "/img/p/neo-up.webp",
  },
  essentials: {
    eyebrow: "Neo TOUCH · PLUS · SMART H₂",
    title: "Design e tecnologia para transformar o seu dia a dia.",
    text: "Água pura, na temperatura ideal, com mais praticidade, bem-estar e integração ao seu estilo de vida.",
    primary: { label: "Faça seu pedido", href: buy("neo-essentials", "neo-smart-h2") },
    secondary: { label: "Conheça a Linha Neo Essentials", href: "/linha/essentials" },
    // SITE NEW V2\HOME - BANNER 3.png (9736×5476, Neo SMART H₂, cozinha mais fria): mesmo encaixe do banner 2 no
    // computador; o texto fica na parede limpa (até 56% da foto, antes do produto); no celular/tablet a cena é o
    // Neo SMART H₂ com o copo (27,8%–74,2% da altura, 57,6%–79,8% da largura)
    img: "/site/banners/home-essentials-3.webp",
    imgSm: "/site/banners/home-essentials-3-sm.webp",
    frame: 0.683,
    frameH: 0.631, // altura do bloco vermelho (18,8%–81,9% da foto)
    cx: 0.506,
    clear: 0.56,
    time: 0.6, // fica 60% do tempo dos outros slides (4,2 s)
    ratio: 9736 / 5476,
    phone: { w: 300, x: 0.687, top: 0.278, bottom: 0.742, fill: "#c3c0c7" }, // centro no produto
    product: "/img/p/neo-smart-h2.webp",
  },
  essentials2: {
    eyebrow: "Neo FIT",
    title: "Sua casa merece água pura com mais conforto.",
    text: "Design sofisticado, múltiplas temperaturas, conectividade com App + IA e praticidade para toda a família.",
    primary: { label: "Faça seu pedido", href: buy("neo-essentials", "neo-fit") },
    secondary: { label: "Conheça a Linha Neo Essentials", href: "/linha/essentials" },
    // SITE NEW V2\HOME - BANNER 2.png (9736×5476): enquadramento do computador = bloco vermelho da referência
    // (16,5%–84,7% da largura, 18,8%–81,9% da altura) = coluna de 1440; no celular/tablet a cena é o Neo FIT com o copo
    // (29%–74% da altura, 62,8%–81,8% da largura)
    img: "/site/banners/home-essentials.webp",
    imgSm: "/site/banners/home-essentials-sm.webp",
    frame: 0.683,
    frameH: 0.631, // altura do bloco vermelho (18,8%–81,9% da foto)
    cx: 0.506,
    time: 0.6, // fica 60% do tempo dos outros slides (4,2 s)
    clear: 0.44, // a parede lisa vai até 44% da largura da foto (onde começa a planta pendurada): o texto acompanha essa parte limpa
    ratio: 9736 / 5476,
    phone: { w: 300, x: 0.723, top: 0.29, bottom: 0.74, fill: "#dbccc2" }, // centro no Neo FIT (72,3%); a família é complemento
    product: "/img/p/neo-fit.webp",
  },
  professional: {
    eyebrow: "Neo ULTRA · SPARK · SPARK H₂", // a família inteira (Neo ULTRA é só o 1º modelo)
    title: "Performance e praticidade para ambientes profissionais.",
    text: "Soluções ideais para escritórios, clínicas, recepções e pequenas operações que exigem água de qualidade com design e eficiência.",
    primary: { label: "Faça seu pedido", href: buy("neo-ultra", "neo-ultra") },
    secondary: { label: "Conheça a Linha Neo Professional", href: "/linha/professional" },
    // SITE NEW V2\HOME - BANNER 5.png (9736×5476, Neo ULTRA SPARK H₂ no escritório): no computador, o mesmo bloco
    // vermelho do banner 2 (16,5%–84,7% da largura, 18,8%–81,9% da altura) = coluna de 1440; o texto fica na parede
    // limpa (até 45,5% da foto); no celular/tablet a cena é o Neo ULTRA (33,5%–73% da altura, 54,1%–77,5% da largura)
    img: "/site/banners/home-professional-ultra.webp",
    imgSm: "/site/banners/home-professional-ultra-sm.webp",
    frame: 0.683,
    frameH: 0.631,
    cx: 0.506,
    clear: 0.455,
    ratio: 9736 / 5476,
    phone: { w: 300, x: 0.658, top: 0.335, bottom: 0.73, fill: "#bbaaa6" }, // centro no produto
    product: "/img/p/neo-ultra.webp",
  },
  professional2: {
    eyebrow: "Neo MAX · SPARK · SPARK H₂", // a família inteira (Neo MAX é só o 1º modelo)
    title: "Desempenho profissional para ambientes que exigem mais.",
    text: "Soluções para empresas e ambientes profissionais.",
    primary: { label: "Faça seu pedido", href: buy("neo-max", "neo-max") },
    secondary: { label: "Conheça a Linha Neo Professional", href: "/linha/professional" },
    // SITE NEW V2\HOME - BANNER 4.png (9736×5476, Neo MAX no escritório; versão ampliada, a anterior está dentro dela
    // em 86,8% do tamanho): no computador, o bloco vermelho do diagrama (18,3%–76,2% da largura, 18,5%–79,2% da altura, com a cabeça da moça)
    // = coluna de 1440, inteiro também na altura; o texto fica na parte do vidro (até 51,5% da foto); no celular/tablet
    // a cena é o Neo MAX com a moça, centralizados; a mesa é complemento
    img: "/site/banners/home-professional.webp",
    imgSm: "/site/banners/home-professional-sm.webp",
    frame: 0.5785,
    frameH: 0.607, // topo do bloco subido para 18,5% (a cabeça da moça começa em ~21%); base em 79,2%
    cx: 0.4724,
    cy: 0.4885,
    clear: 0.515,
    ratio: 9736 / 5476,
    phone: { w: 340, x: 0.666, top: 0.2, bottom: 0.78, fill: "#d0bdaf" }, // a moça usa o produto (ação direta): a cena é o Neo MAX + a moça, da cabeça (20%) aos pés (78%), da borda do MAX (56%) às costas dela (77%)
    product: "/img/p/neo-max.webp",
  },
  premium: {
    // banner da linha Platinum (antes "Premium"; sem Corporate Media)
    eyebrow: "Neo PRESTIGE · SPARK · SPARK H₂", // nome do produto (a linha vai no botão)
    title: "Tecnologia premium para experiências que encantam.", // a descrição base da linha vai nos blocos de baixo, não no banner
    text: "Design sofisticado, acabamento em aço inox e tecnologia avançada para residências de alto padrão, empresas e projetos arquitetônicos exclusivos.",
    primary: { label: "Faça seu pedido", href: buy("neo-prestige", "neo-prestige") },
    secondary: { label: "Conheça a Linha Neo Platinum", href: "/linha/platinum" },
    // SITE NEW V2\HOME - BANNER 6.png (9736×5476, Neo PRESTIGE embutido na torre de armários, versão de 02/12 14:32):
    // no computador, o mesmo bloco do banner 2 (não veio diagrama próprio); o texto fica do lado dos outros cômodos
    // (até 47%, antes da torre); no celular/tablet a cena é a moldura do Neo PRESTIGE (56,4–76,9% × 30,3–68%)
    img: "/site/banners/home-premium.webp",
    imgSm: "/site/banners/home-premium-sm.webp",
    frame: 0.683,
    frameH: 0.631,
    cx: 0.506,
    clear: 0.47,
    ratio: 9736 / 5476,
    phone: { w: 330, x: 0.6665, top: 0.303, bottom: 0.68, fill: "#bfab96" }, // centro no produto
    product: "/img/p/neo-prestige.webp",
  },
  // último banner (documento, Banner 05): Acquafy Voice, com o texto da imagem "ACQUAFY VOICE + AI BANNER"
  // 2º banner da linha Platinum: Neo INFINITY (texto que já era o 2º slide da página da linha)
  // SITE NEW V2\HOME - BANNER 7.png (9736×5476, moça usando a tela do Neo INFINITY na bancada): no computador, o mesmo
  // bloco do banner 2 (não veio diagrama próprio); o texto fica do lado da sala (até 44%, antes da parede branca);
  // no celular/tablet a cena é o produto + a moça (ação direta), 51,8–83,4% × 22,2–72%
  platinum2: {
    eyebrow: "Neo INFINITY · SPARK · SPARK H₂",
    title: "Design sofisticado, tecnologia máxima e uma experiência premium.",
    text: "Purificadores em aço inox com LCD IPS Touch, osmose reversa e conectividade inteligente para residências de alto padrão e ambientes corporativos.",
    primary: { label: "Faça seu pedido", href: buy("neo-infinity", "neo-infinity") },
    secondary: { label: "Conheça a Linha Neo Platinum", href: "/linha/platinum" },
    img: "/site/banners/home-platinum-infinity.webp",
    imgSm: "/site/banners/home-platinum-infinity-sm.webp",
    frame: 0.683,
    frameH: 0.631,
    cx: 0.506,
    clear: 0.44,
    ratio: 9736 / 5476,
    phone: { w: 300, x: 0.676, top: 0.222, bottom: 0.72, fill: "#7a5e46" }, // produto + a moça, centralizados juntos
    product: "/img/p/neo-infinity.webp",
  },
  // Banner Corporate Media (Neo Media em ambiente com pessoas e campanhas no painel). Inativo até a foto chegar.
  media: {
    eyebrow: "Neo Media",
    title: "Água de qualidade. Comunicação sem limites.",
    text: "Uma nova experiência de hidratação e comunicação digital para empresas.",
    primary: { label: "Faça seu pedido", href: buy("acquafy-media", "acquafy-media") },
    secondary: { label: "Conheça o Corporate Media", href: "/corporate-media" },
    ...MEDIA_PHOTO,
    product: "/site/acquafy-media-totem.webp",
  },
  voice: {
    eyebrow: "Acquafy Voice + AI",
    title: "Comando de voz para mais praticidade.",
    text: "Peça água na temperatura ideal, consulte os filtros, verifique o consumo e muito mais, tudo por voz.",
    primary: { label: "Veja em ação", href: "/voice-ai#video" },
    secondary: { label: "Conheça o Voice + AI", href: "/voice-ai" },
    img: "",
    product: "/img/p/neo-touch.webp",
  },
} satisfies Record<string, Slide>;

/* ── Linha Neo Essentials ─────────────────────────────────────────────── */
// Nas páginas de linha o segundo botão é "Compare produtos" (documento, seções 03–05)
// Nas páginas das linhas os banners mantêm os mesmos dois botões da home ("Faça seu pedido" e "Saiba mais");
// "Saiba mais" leva aos modelos da própria página.
const onLine = (s: Slide): Slide => ({ ...s, secondary: { label: "Saiba mais", href: "#modelos" } });

export const ESSENTIALS = {
  // os banners da linha, na ordem da home: Neo UP (vídeo), família com o Neo FIT e o Neo SMART H₂
  slides: [BANNER.up, BANNER.essentials2, BANNER.essentials].map(onLine),
  strip: [
    { icon: "drop", title: "Água pura e segura", text: "Filtragem de alta performance" },
    { icon: "thermo", title: "Múltiplas temperaturas", text: "Natural, gelada, 45°C, 65°C, 85°C e 100°C" },
    { icon: "wifi", title: "Conectividade total", text: "App, IA e comando de voz (em desenvolvimento)" },
    { icon: "leaf", title: "Mais sustentabilidade", text: "Menos plástico, mais praticidade" },
  ] as Item[],
  models: {
    title: "Conheça os 5 modelos da linha",
    accent: "Neo Essentials",
    text: "Três famílias de produtos e cinco modelos: UP, FIT, TOUCH, PLUS e SMART H₂.",
    cards: [
      {
        name: "Neo UP",
        text: "Essencial, compacto e funcional.",
        items: [
          { icon: "drop", title: "Água natural (temperatura ambiente)" },
          { icon: "layers", title: "Filtragem de alta performance" },
          { icon: "box", title: "Design compacto e prático" },
        ],
        img: "/img/p/neo-up.webp",
        more: demo("neo-up"),
        buy: buy("neo-up", "neo-up"),
      },
      {
        name: "Neo FIT",
        text: "Mais recursos e conectividade.",
        items: [
          { icon: "thermo", title: "Até 6 temperaturas (Natural, Gelada, 45°C, 65°C, 85°C e 100°C)" },
          { icon: "wifi", title: "App e Wi-Fi" },
          { icon: "layers", title: "Filtragem avançada e alta vazão" },
        ],
        img: "/img/p/neo-fit.webp",
        more: demo("neo-compact"),
        buy: buy("neo-essentials", "neo-fit"),
      },
      {
        name: "Neo TOUCH",
        text: "Tecnologia Touch com mais praticidade.",
        items: [
          { icon: "hand", title: "Painel Touch sensível e intuitivo" },
          { icon: "layers", title: "Versões com maior capacidade (PLUS)" },
          { icon: "h2", title: "Opção com Hidrogênio Molecular (SMART H₂)" },
        ],
        img: "/img/p/neo-touch.webp",
        more: demo("neo-compact"),
        buy: buy("neo-essentials", "neo-touch"),
        family: {
          title: "Família TOUCH",
          text: "Design moderno, painel Touch e mais tecnologia.",
          list: [
            { icon: "phone", title: "Neo TOUCH" },
            { icon: "drop", title: "Neo PLUS" },
            { icon: "h2", title: "Neo SMART H₂" },
          ],
        },
      },
    ],
  },
  diffs: [
    { icon: "layers", title: "Filtragem avançada", text: "(UF/RO/ACF)", filters3d: true },
    { icon: "thermo", title: "Tipos de água", steps: [
      { label: "Natural", img: "/site/linha/essentials/temp-natural-foto.webp" },
      { label: "Gelada", img: "/site/linha/essentials/temp-gelada-foto.webp", hide: ["neo-up"] },
      { label: "Quente", note: "45°C, 65°C, 85°C e 100°C", img: "/site/linha/essentials/temp-quente.webp?v=2", hide: ["neo-up"] },
    ] },
    { icon: "phone", title: "App Acquafy", text: "(iOS e Android)", duo: ["/site/sistema/app-ios.webp", "/site/sistema/app-android.webp"] },
    { icon: "mic", title: "Comando de voz", text: "(em desenvolvimento)", img: "/site/voice-ai-cena.webp" },
    { icon: "leaf", title: "Design moderno", text: "e compacto", img: "/site/linha/essentials/design-moderno.webp" },
    { icon: "shield", title: "Qualidade, segurança", text: "e durabilidade", img: "/site/linha/essentials/diff-seguranca.webp" },
  ] as Item[],
  places: {
    title: "Ideal para diferentes ambientes",
    text: "A linha Neo Essentials se adapta à sua rotina, oferecendo água pura, saudável e na temperatura ideal em qualquer lugar.",
    items: [
      { icon: "home", title: "Casa" },
      { icon: "briefcase", title: "Escritório" },
      { icon: "dumbbell", title: "Academia" },
      { icon: "cross", title: "Clínica" },
      { icon: "cart", title: "Lojas" },
    ] as Item[],
  },
  filters: { title: "Tecnologia de", accent: "Filtragem Acquafy", text: "Sistema multietapas que remove impurezas, cloro, odores e contaminantes, garantindo água pura, leve e de excelente sabor." },
  app: {
    title: "App Acquafy com IA e Voz",
    accent: "Acquafy",
    items: ["Controle total do seu purificador", "Monitoramento de filtros", "Consumo e alertas inteligentes", "Comando de voz (em desenvolvimento)", "Suporte e diagnósticos online"],
  },
  cta: {
    title: "Pronto para ter um Acquafy Neo Essentials?",
    text: "Escolha o modelo ideal, a modalidade de aquisição (Lease, Cash ou Finance) e faça seu pedido agora mesmo.",
    action: { label: "Faça seu pedido", href: buy("neo-essentials", "neo-fit") },
  },
};

/* ── Linha Neo Professional ───────────────────────────────────────────── */
export const PROFESSIONAL = {
  // os dois banners da linha, como na home: Neo ULTRA e Neo MAX
  slides: [BANNER.professional, BANNER.professional2].map(onLine),
  strip: [
    { icon: "drop", title: "Alta capacidade", text: "Ideal para uso frequente" },
    { icon: "thermo", title: "Água na temperatura certa", text: "Mais comodidade no dia a dia" },
    { icon: "wifi", title: "Operação conectada", text: "App, IA e gestão inteligente" },
    { icon: "leaf", title: "Design profissional", text: "Presença elegante para empresas" },
  ] as Item[],
  models: {
    title: "Conheça a linha Neo Professional",
    text: "Dois designs. Escolha o formato ideal para sua empresa.",
    cards: [
      {
        name: "Neo ULTRA",
        kind: "Desktop • Bancada",
        text: "Desempenho e versatilidade para instalação sobre bancadas.",
        checks: ["Formato de bancada", "Design compacto e robusto", "Ideal para espaços profissionais"],
        versions: "Versões: Standard, SPARK e SPARK H₂",
        img: "/img/p/neo-ultra.webp",
        more: demo("neo-ultra"),
        buy: buy("neo-ultra", "neo-ultra"),
      },
      {
        name: "Neo MAX",
        kind: "Floor Standing • Coluna",
        text: "Design de coluna para ambientes de maior circulação.",
        checks: ["Instalação em piso", "Gabinete vertical", "Ideal para espaços de uso intenso"],
        versions: "Versões: Standard, SPARK e SPARK H₂",
        img: "/img/p/neo-max.webp",
        more: demo("neo-max"),
        buy: buy("neo-max", "neo-max"),
      },
    ],
  },
  diffs: [
    // tudo o que a Essentials tem (mesma estrutura) + os recursos a mais da Professional. Sem foto ainda: espaço de foto
    { icon: "layers", title: "Filtragem avançada", text: "(UFF ou ROF*)", filters3d: true },
    { icon: "thermo", title: "Tipos de água", steps: [
      { label: "Natural", img: "/site/linha/professional/tipo-natural.webp" },
      { label: "Gelada", img: "/site/linha/professional/tipo-gelada.webp" },
      { label: "Quente", note: "45°C, 65°C, 85°C e 100°C", img: "/site/linha/professional/tipo-quente.webp" },
      { label: "Com gás", note: "Nas versões SPARK", icon: "co2", img: "/site/linha/professional/tipo-gas.webp" },
      { label: "Hidrogenada", note: "Na versão SPARK H₂", icon: "h2", img: "/site/linha/professional/tipo-h2.webp" },
    ] },
    { icon: "phone", title: "App Acquafy", text: "(iOS e Android)", duo: ["/site/sistema/app-ios.webp", "/site/sistema/app-android.webp"] },
    { icon: "mic", title: "Comando de voz", text: "(em desenvolvimento)", img: "/site/voice-ai-cena.webp" },
    { icon: "briefcase", title: "Design profissional", text: "Presença elegante para empresas", img: "/site/linha/professional/design-profissional-2.webp" },
    { icon: "shield", title: "Qualidade, segurança", text: "e durabilidade", img: "/site/linha/professional/qualidade-seguranca.webp" },
  ] as Item[],
  diffsNote: "* Tecnologia de filtragem conforme as especificações do modelo.",
  places: {
    title: "Ideal para diversos ambientes profissionais",
    text: "Desempenho e praticidade para empresas e espaços de maior circulação.",
    items: [
      { icon: "screen", title: "Empresas e Escritórios", img: "/site/linha/professional/empresas-escritorios-2.webp", frame: { cx: 0.508, top: 0.259, bottom: 0.628, ratio: 2349 / 3067, h: 0.486, b: 0.675 } },
      { icon: "dumbbell", title: "Academias", img: "/site/linha/professional/academias.webp" },
      { icon: "cross", title: "Clínicas e Consultórios", img: "/site/linha/professional/clinicas-consultorios.webp", frame: { cx: 0.465, top: 0.253, bottom: 0.68, ratio: 1792 / 2400, h: 0.52, b: 0.675 } },
      { icon: "fork", title: "Restaurantes e Cafés", img: "/site/linha/professional/restaurantes-cafes.webp" },
      { icon: "bed", title: "Hotéis e Hospedagem", img: "/site/linha/professional/hoteis-hospedagem.webp", frame: { cx: 0.506, top: 0.325, bottom: 0.667, ratio: 2183 / 2910, h: 0.52, b: 0.675 } },
      { icon: "factory", title: "Indústrias e Operações", img: "/site/linha/professional/industrias-operacoes.webp" },
    ] as Item[],
  },
  filters: { title: "Tecnologia de", accent: "Filtragem Acquafy", text: "Quatro estágios de filtragem com ultrafiltração ou osmose reversa, conforme o modelo. Água pura e de qualidade." },
  app: {
    title: "App Acquafy com IA e Voz",
    accent: "Acquafy",
    items: ["Monitoramento e alertas", "Gestão de filtros", "Suporte e diagnósticos", "Integração com o equipamento", "Voice em desenvolvimento"],
  },
  cta: {
    title: "Pronto para ter um Acquafy Neo Professional?",
    text: "Escolha o modelo ideal, a modalidade de aquisição (Lease, Cash ou Finance) e faça seu pedido agora mesmo.",
    action: { label: "Faça seu pedido", href: buy("neo-ultra", "neo-ultra") },
  },
};

/* ── Linha Neo Platinum (antes "Premium"; referência "LINHA NEO PREMIUM 2", a mais nova) ── */
export const PREMIUM = {
  slides: [
    // os banners da linha, como na home: Neo PRESTIGE, Neo INFINITY e Neo Media (o "Saiba mais" abre o Neo Media no Explore)
    onLine(BANNER.premium),
    onLine(BANNER.platinum2),
    { ...BANNER.media, secondary: { label: "Saiba mais", href: "/linha/platinum?modelo=acquafy-media#modelos" } },
  ] as Slide[],
  strip: [
    { icon: "layers", title: "Aço Inox", text: "Durabilidade e acabamento premium" },
    { icon: "hand", title: "LCD IPS Touch", text: "Interface moderna, intuitiva e elegante" },
    { icon: "drop", title: "RO / Osmose Reversa", text: "Água pura, segura e de alta qualidade" },
    { icon: "wifi", title: "App + AI + IoT", text: "Controle, monitoramento e diagnósticos remotos" },
    { icon: "spark", title: "Água com gás (SPARK)" },
    { icon: "h2", title: "Água hidrogenada (H₂)" },
  ] as Item[],
  // tudo o que a Professional tem + os recursos da Platinum (documento base, "Neo Premium Residential": aço inox,
  // LCD IPS Touch 15,6", osmose reversa, UV LED, Wi-Fi 5 e Bluetooth 5.3). Sem foto ainda: espaço de foto
  diffs: [
    { icon: "layers", title: "Filtragem avançada", text: "(RO / Osmose Reversa)", info: "Com UV LED*.", filters3d: true },
    { icon: "thermo", title: "Tipos de água", steps: [
      { label: "Natural", img: "/site/linha/platinum/tipo-natural-v2.webp", imgBy: { "acquafy-media": "/site/linha/platinum/tipo-natural-media.webp?v=2" } },
      { label: "Gelada", img: "/site/linha/platinum/tipo-gelada-v2.webp", imgBy: { "acquafy-media": "/site/linha/platinum/tipo-gelada-media.webp" } },
      { label: "Quente", note: "45°C, 65°C, 85°C e 100°C", img: "/site/linha/platinum/tipo-quente-v2.webp", hide: ["acquafy-media"] },
      { label: "Com gás", note: "Nas versões SPARK", icon: "co2", img: "/site/linha/platinum/tipo-gas-v2.webp" },
      { label: "Hidrogenada", note: "Na versão SPARK H₂", icon: "h2", img: "/site/linha/platinum/tipo-h2-v2.webp" },
    ] },
    { icon: "medal", title: "Aço inox", text: "Durabilidade e acabamento premium", img: "/site/linha/platinum/aco-inox-v2.webp", imgBy: { "acquafy-media": "/site/linha/platinum/aco-inox-media.webp?v=3" } },
    { icon: "hand", title: "Tela LCD IPS Touch de 15,6\"", hide: ["acquafy-media"], text: "Interface moderna, intuitiva e elegante", img: "/site/linha/platinum/tela-lcd.webp", panel: { ratio: 1173 / 806, x: 0.2728, y: 0.0596, w: 0.4535, h: 0.8809, rx: 0.1, ry: 0.076 } },
    // Neo Media: tela da ficha do modelo (lib/lines-v2.ts, painel 'Samsung Business 24/7 43"'); texto do site atual (NeoMediaBanner)
    { icon: "screen", title: "Tela Samsung Business 24/7 de 43\"", only: ["acquafy-media"], text: "de alta visibilidade", img: "/site/linha/platinum/tela-media.webp", ads: { ratio: 2834 / 1700, x: 1063 / 2834, y: 211 / 1700, w: 709 / 2834, h: 1306 / 1700, srcs: ADS } },
    { icon: "phone", title: "App Acquafy", text: "(iOS e Android)", duo: ["/site/sistema/app-ios.webp", "/site/sistema/app-android.webp"] },
    { icon: "mic", title: "Comando de voz", hide: ["acquafy-media"], text: "(em desenvolvimento)", img: "/site/linha/platinum/comando-de-voz.webp" },
    { icon: "diamond", title: "Design sofisticado", text: "Integrado a projetos de alto padrão", img: "/site/linha/platinum/design-sofisticado.webp", imgBy: { "acquafy-media": "/site/linha/platinum/design-sofisticado-media-v2.webp" } },
    { icon: "shield", title: "Qualidade, segurança", hide: ["acquafy-media"], text: "e durabilidade", img: "/site/linha/platinum/qualidade-seguranca.webp" },
  ] as Item[],
  diffsNote: "* Recursos conforme as especificações de cada modelo.",
  models: {
    title: "Conheça os modelos da linha",
    accent: "Neo Platinum",
    text: "Quatro soluções premium que unem hidratação, tecnologia e design para diferentes ambientes.",
    cards: [
      { name: "Neo INFINITY", text: "Versatilidade, alto desempenho e design vertical.", items: [{ icon: "home", title: "Residências de alto padrão" }, { icon: "building", title: "Ambientes corporativos" }, { icon: "diamond", title: "Projetos sofisticados" }], img: "/img/p/neo-infinity.webp", more: demo("neo-infinity"), buy: buy("neo-infinity", "neo-infinity"), buyLabel: "Faça seu pedido" },
      { name: "Neo PRESTIGE", text: "Sofisticação e integração total ao seu ambiente.", items: [{ icon: "layers", title: "Cozinhas planejadas e gourmet" }, { icon: "building", title: "Empresas e consultórios" }, { icon: "diamond", title: "Arquitetura e alto padrão" }], img: "/img/p/neo-prestige.webp", more: demo("neo-prestige"), buy: buy("neo-prestige", "neo-prestige"), buyLabel: "Faça seu pedido" },
      { name: "Neo PRIME", text: "Design elegante, robusto e funcional.", items: [{ icon: "home", title: "Residências modernas" }, { icon: "building", title: "Escritórios e empresas" }, { icon: "diamond", title: "Ambientes exigentes" }], img: "/img/p/neo-prime.webp", more: demo("neo-prime"), buy: buy("neo-prime", "neo-prime"), buyLabel: "Faça seu pedido" },
      { name: "Neo MEDIA", text: "Hidratação e comunicação digital em grande escala.", items: [{ icon: "megaphone", title: "Publicidade e campanhas" }, { icon: "people", title: "Alta circulação de pessoas" }, { icon: "building", title: "Shoppings, aeroportos e empresas" }], img: "/site/acquafy-media-totem.webp", more: demo("acquafy-media"), buy: buy("acquafy-media", "acquafy-media"), buyLabel: "Solicite uma proposta" },
    ],
  },
  places: {
    title: "Ideal para diversos ambientes",
    text: "Tecnologia e design que se adaptam a residências, empresas e espaços de grande circulação.",
    items: [
      { icon: "home", title: "Residências de Alto Padrão", img: "/site/linha/platinum/residencias-alto-padrao.webp", frame: { cx: 0.5, top: 0.314, bottom: 0.741, ratio: 3 / 4, h: 0.5, b: 0.72 } },
      { icon: "screen", title: "Escritórios Executivos", img: "/site/linha/platinum/escritorios-executivos.webp", frame: { cx: 0.5, top: 0.3, bottom: 0.69, ratio: 3 / 4, h: 0.5, b: 0.72 } },
      { icon: "cross", title: "Clínicas e Consultórios", img: "/site/linha/platinum/clinicas-consultorios.webp", frame: { cx: 0.5, top: 0.248, bottom: 0.652, ratio: 3 / 4, h: 0.5, b: 0.72 } },
      { icon: "fork", title: "Restaurantes e Cafés", img: "/site/linha/platinum/restaurantes-cafes.webp", frame: { cx: 0.5, top: 0.231, bottom: 0.7, ratio: 3 / 4, h: 0.5, b: 0.72 } },
      { icon: "bed", title: "Hotéis e Hospedagem", img: "/site/linha/platinum/hoteis-hospedagem.webp", frame: { cx: 0.5, top: 0.298, bottom: 0.667, ratio: 3 / 4, h: 0.5, b: 0.72 } },
      { icon: "building", title: "Empresas e Corporativo", img: "/site/linha/platinum/empresas-corporativo.webp", frame: { cx: 0.5, top: 0.233, bottom: 0.631, ratio: 3 / 4, h: 0.5, b: 0.72 } },
    ] as Item[],
  },
  cta: {
    title: "Leve a tecnologia Acquafy Neo Platinum para o seu ambiente.",
    text: "Escolha o modelo ideal e configure na modalidade Lease, Cash ou Finance.",
    action: { label: "Faça seu pedido", href: buy("neo-infinity", "neo-infinity") },
  },
};

/* ── Acquafy Corporate Media ──────────────────────────────────────────── */
export const CORPORATE = {
  slides: [
    {
      eyebrow: "Acquafy Corporate Media",
      title: "Água de qualidade e comunicação digital para empresas.",
      text: "Uma solução empresarial que une hidratação premium, mídia digital, conectividade e gestão remota para marcas, recepções, lojas e ambientes corporativos.",
      primary: { label: "Conheça as soluções", href: "#solucoes" },
      secondary: { label: "Solicite uma proposta", href: ROUTES.contato },
      ...MEDIA_PHOTO, // mesma foto do banner do Neo Media na home
      product: "/site/acquafy-media-totem.webp",
    },
  ] as Slide[],
  strip: [
    { icon: "drop", title: "Hidratação premium", text: "Água pura e de qualidade para o dia a dia." },
    { icon: "screen", title: "Mídia digital", text: "Campanhas, anúncios e conteúdos em tela." },
    { icon: "layers", title: "Gestão remota", text: "Programação e atualização centralizada." },
    { icon: "phone", title: "App + AI + IoT", text: "Conectividade, monitoramento e inteligência." },
  ] as Item[],
  solutions: {
    title: "Conheça as soluções do Acquafy Corporate Media",
    text: "Escolha o formato ideal para levar água e comunicação digital para sua operação.",
    premium: {
      title: "Platinum Corporate",
      text: "Modelos premium com locação empresarial e plataforma de comunicação digital.",
      list: "Neo INFINITY • Neo PRESTIGE • Neo PRIME",
      products: [
        { name: "Neo INFINITY", img: "/img/p/neo-infinity.webp" },
        { name: "Neo PRESTIGE", img: "/img/p/neo-prestige.webp" },
        { name: "Neo PRIME", img: "/img/p/neo-prime.webp" },
      ],
      cta: { label: "Explore os modelos", href: "/linha/platinum#modelos" },
    },
    media: {
      title: "Neo Media",
      text: "Solução exclusiva para grande circulação, unindo hidratação e mídia digital no mesmo equipamento.",
      img: "/site/acquafy-media-totem.webp",
      cta: { label: "Conheça o Neo Media", href: "/linha/platinum?modelo=acquafy-media#modelos" },
    },
  },
  plans: {
    title: "Modalidades e contratação",
    items: [
      { icon: "cart", title: "Produto comprado + plataforma", price: "200" },
      { icon: "crown", title: "Linha Platinum alugada + plataforma", price: "400" },
      { icon: "drop", title: "Neo Media alugado + plataforma", price: "500" },
    ],
    terms: [
      { icon: "calendar", title: "Plataforma:", text: "mínimo de 12 meses" },
      { icon: "doc", title: "Locação:", text: "contrato de 36 meses" },
      { icon: "shield", title: "Fidelidade mínima", text: "de 12 meses" },
    ],
  },
  places: {
    title: "Onde o Corporate Media faz a diferença",
    text: "Ideal para ambientes com circulação, experiência de marca e comunicação recorrente.",
    items: [
      // produto (totem + base) medido em cada foto; no cartão ocupa 75,2% da altura com a base a 82,8%
      { icon: "plane", title: "Aeroportos", img: "/site/corporate-media/onde-aeroporto.webp?v=2",
        frame: { cx: 0.498, top: 0.218, bottom: 0.841, ratio: 1200 / 1599, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1599, x: 0, y: 0, w: 0, h: 0, quad: [[0.4004, 0.2612], [0.555, 0.2419], [0.5546, 0.5132], [0.4013, 0.5122]], srcs: ADS } },
      { icon: "bag", title: "Shoppings", img: "/site/corporate-media/onde-shopping.webp?v=2",
        frame: { cx: 0.498, top: 0.216, bottom: 0.851, ratio: 1200 / 1600, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1600, x: 0, y: 0, w: 0, h: 0, quad: [[0.4013, 0.257], [0.5557, 0.2373], [0.5557, 0.5082], [0.4021, 0.5079]], srcs: ADS } },
      { icon: "building", title: "Escritórios corporativos", img: "/site/corporate-media/onde-escritorio.webp?v=2",
        frame: { cx: 0.502, top: 0.27, bottom: 0.8, ratio: 1200 / 1601, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1601, x: 0, y: 0, w: 0, h: 0, quad: [[0.417, 0.3071], [0.5479, 0.2907], [0.5474, 0.5202], [0.4174, 0.5174]], srcs: ADS } },
      { icon: "bed", title: "Recepções", img: "/site/corporate-media/onde-recepcao.webp?v=2",
        frame: { cx: 0.498, top: 0.189, bottom: 0.849, ratio: 1200 / 1600, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1600, x: 0, y: 0, w: 0, h: 0, quad: [[0.3963, 0.2328], [0.5596, 0.2123], [0.5591, 0.4986], [0.3972, 0.498]], srcs: ADS } },
      { icon: "cross", title: "Hospitais", img: "/site/corporate-media/onde-hospital.webp?v=2",
        frame: { cx: 0.49, top: 0.187, bottom: 0.825, ratio: 1200 / 1600, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1600, x: 0, y: 0, w: 0, h: 0, quad: [[0.3911, 0.2293], [0.5483, 0.2097], [0.5479, 0.4858], [0.3921, 0.4837]], srcs: ADS } },
      { icon: "cap", title: "Universidades", img: "/site/corporate-media/onde-universidade.webp?v=2",
        frame: { cx: 0.494, top: 0.209, bottom: 0.843, ratio: 1200 / 1601, h: 0.752, b: 0.828 },
        ads: { ratio: 1200 / 1601, x: 0, y: 0, w: 0, h: 0, quad: [[0.3947, 0.2401], [0.554, 0.2204], [0.554, 0.5003], [0.3966, 0.5]], srcs: ADS } },
    ] as Item[],
  },
  how: {
    title: "Como funciona",
    steps: [
      { icon: "box", title: "Escolha o equipamento" },
      { icon: "doc", title: "Contrate a locação" },
      { icon: "play", title: "Ative a plataforma" },
      { icon: "chart", title: "Gerencie suas campanhas" },
    ] as Item[],
  },
  network: {
    title: "Acquafy Media Network",
    text: "Gerencie conteúdos, playlists, campanhas e atualizações de forma simples e remota.",
    items: [
      { icon: "screen", title: "Campanhas e playlists", text: "Programe conteúdos, vídeos e promoções." },
      { icon: "share", title: "Gestão remota", text: "Controle seus equipamentos em qualquer lugar." },
      { icon: "qr", title: "QR Codes", text: "Conecte o público aos seus produtos, serviços e experiências." },
      { icon: "chart", title: "Acompanhamento", text: "Visualize o desempenho das suas campanhas na plataforma." },
    ] as Item[],
  },
  cta: {
    title: "Leve a Acquafy Corporate Media para a sua empresa.",
    text: "Hidratação, tecnologia e comunicação digital em uma única solução.",
    action: { label: "Solicite uma proposta", href: ROUTES.contato },
    secondary: { label: "Fale com a Acquafy", href: ROUTES.contato },
  },
};

export type { Link };

/* ── Acquafy WaaS (Água como Serviço) ──────────────────────────────────────
   Documento v2.0: "Acquafy WaaS | Como funciona; compra e locação; prazo, filtros incluídos, manutenção, condições,
   modelos, preços regionais, FAQ e pedido." Tela 04: Neo UP US$ 400 ou US$ 40/mês por 36 meses (referência comercial);
   filtros de reposição e suporte conforme contrato; sem promessa de economia universal. */
export const WAAS = {
  // banner: os itens do bloco antes/depois da home (tela 04), que sai desta página; foto do banner a fazer
  slides: [
    {
      eyebrow: "Acquafy WaaS",
      title: "Água como Serviço.",
      text: "Água de qualidade para toda a família, com uma simples mensalidade.",
      offer: [
        // há outros produtos no WaaS: os valores do Neo UP são o ponto de partida
        // página do WaaS: a mensalidade vem primeiro e em destaque; a compra fica ao lado como comparação
        { label: "WaaS · a partir de", value: "US$ 40/mês", note: "por 36 meses", main: true },
        { label: "Compra · a partir de", value: "US$ 400" },
      ],
      // abre o pedido já na modalidade WaaS (locação)
      primary: { label: "Assine o WaaS", href: `${buy("neo-up", "neo-up")}&pagamento=locacao` },
      secondary: { label: "Como funciona", href: "#como-funciona" },
      // SITE NEW V2\WAAS\WAAS - BANNER.png (9736×5476, moça bebendo água ao lado do Neo UP na cozinha; sem diagrama):
      // no computador, o bloco de 9% a 97% da largura = coluna de 1440 (texto na parede lisa, antes dos armários, em 39% da foto);
      // no celular/tablet a cena é o purificador + a moça (ação direta), da cabeça (21%) à frente da bancada (78%)
      img: "/site/banners/waas.webp?v=2",
      imgSm: "/site/banners/waas-sm.webp?v=2",
      frame: 0.88,
      frameH: 0.8,
      cx: 0.53,
      cy: 0.55,
      after: 0.39, // borda esquerda dos armários: fica sempre depois do fim do texto
      ratio: 9736 / 5476,
      phone: { w: 205, x: 0.725, top: 0.21, bottom: 0.78, fill: "#7d746b" },
    },
  ] as Slide[],
  strip: [
    { icon: "drop", title: "Sem carregar garrafas", text: "Menos fardos e idas ao mercado." },
    { icon: "calendar", title: "Contrato de 36 meses", text: "Conforme a referência comercial." },
    { icon: "filters", title: "Filtros de reposição", text: "Conforme o contrato." },
    { icon: "support", title: "Suporte", text: "Conforme o contrato." },
  ] as Item[],
  benefits: {
    title: "Água de qualidade em casa, sem carregar garrafas",
    text: "Troque os fardos e as idas ao mercado por um purificador Acquafy na sua cozinha.",
  },
  how: {
    title: "Como funciona",
    text: "Do pedido ao uso no dia a dia, tudo acompanhado pela sua conta Acquafy.",
    steps: [
      { icon: "cart", title: "Escolha o modelo", text: "Selecione a família, a versão, a cor e a modalidade WaaS." },
      { icon: "doc", title: "Contrate", text: "Revise os termos, autorize o pagamento e confirme o pedido." },
      { icon: "truck", title: "Receba", text: "Instruções de instalação, manual, cuidados de segurança e acesso ao suporte." },
      { icon: "phone", title: "Use e acompanhe", text: "Registre o equipamento e acompanhe filtros, pagamentos e suporte no app." },
    ] as Item[],
  },
  buy: {
    title: "Compra ou locação",
    text: "Valores de referência do modelo de entrada, o mais acessível da Acquafy. Os preços dos outros modelos aparecem logo abaixo.",
    product: "Neo UP",
    options: [
      { icon: "cart", label: "Compra", value: "US$ 400", note: "", list: ["Pagamento único", "Escolha no pedido a modalidade Cash"] },
      { icon: "refresh", label: "WaaS", value: "US$ 40/mês", note: "por 36 meses", list: ["Uma simples mensalidade", "Filtros de reposição conforme o contrato", "Suporte conforme o contrato"] },
    ],
    cta: { label: "Faça seu pedido", href: buy("neo-up", "neo-up") },
  },
  models: {
    title: "Modelos com WaaS",
    text: "Cada modelo mostra o valor de compra e a mensalidade de referência.",
  },
  terms: {
    title: "Condições",
    items: [
      { icon: "calendar", title: "Prazo", text: "Contrato de 36 meses, conforme a referência comercial." },
      { icon: "filters", title: "Filtros e manutenção", text: "Filtros de reposição e suporte conforme o contrato." },
      { icon: "globe", title: "Preços regionais", text: "Preços e disponibilidade conforme o seu país e região." },
    ] as Item[],
  },
  faq: {
    title: "Perguntas frequentes",
    items: [
      { q: "O que é o Acquafy WaaS?", a: "É a Água como Serviço: você tem um purificador Acquafy em casa pagando uma mensalidade, em vez de comprar o equipamento." },
      { q: "Qual é o prazo do contrato?", a: "A referência comercial é de 36 meses. As condições finais aparecem no resumo do pedido, antes da contratação." },
      { q: "Os filtros estão incluídos?", a: "Os filtros de reposição e o suporte seguem o que está no seu contrato." },
      { q: "Quais modelos posso ter no WaaS?", a: "Os modelos com WaaS mostram a mensalidade de referência ao lado do preço de compra. No pedido, você escolhe a modalidade." },
      { q: "O preço é o mesmo em todos os países?", a: "Não. Preços e disponibilidade dependem do país e da região." },
      { q: "Onde acompanho o meu contrato?", a: "Na sua conta Acquafy e no app: pedidos, equipamentos, contratos WaaS, pagamentos, filtros e suporte." },
    ],
  },
  cta: {
    title: "Água de qualidade para toda a família.",
    text: "Escolha seu modelo e a modalidade WaaS no pedido.",
    action: { label: "Faça seu pedido", href: buy("neo-up", "neo-up") },
    secondary: { label: "Fale com a Acquafy", href: ROUTES.contato },
  },
};
