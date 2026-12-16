import type { Slide } from "./home-v2";
import { ROUTES } from "./site";
import type { Item } from "./pages-v2";

// Página Acquafy Voice + AI no padrão V2 (Hero + blocos de InfoBlocks + CtaBand). Mesmos textos da versão anterior
// (referências ACQUAFY VOICE + AI PAGE/BANNER). Documento v2.0: o Voice aparece como recurso em desenvolvimento.
export const VOICE = {
  slides: [
    {
      eyebrow: "Acquafy Voice + AI",
      title: "Comando de voz para mais praticidade.",
      text: "Peça água na temperatura ideal, consulte os filtros, verifique o consumo e muito mais, tudo por voz.",
      primary: { label: "Veja em ação", href: "#video" },
      secondary: { label: "Modelos compatíveis", href: "#modelos" },
      // SITE NEW V2\VOICE\BANNER TOPO - ACQUAFY VOICE.png (9526×3126, versão clara: moça falando com o Neo TOUCH pelo celular
      // na cozinha): no computador, o texto fica na parede clara à esquerda; o purificador (a partir de 46,1% da largura)
      // fica sempre depois do fim do texto; no celular/tablet a cena é o purificador + a moça, da cabeça (11%) até 95%
      img: "/site/banners/voice.webp",
      imgSm: "/site/banners/voice-sm.webp",
      frame: 0.75,
      cx: 0.49,
      after: 0.461,
      ratio: 9526 / 3126,
      phone: { w: 300, x: 0.62, top: 0.11, bottom: 0.95, fill: "#ead9c9" },
    },
  ] as Slide[],
  // faixa abaixo do banner: o que o Voice reúne + o status (documento v2.0)
  strip: [
    { icon: "mic", title: "Comandos por voz", text: "Peça água, consulte os filtros e o consumo." },
    { icon: "chip", title: "Inteligência Artificial", text: "Aprende seus hábitos e faz recomendações." },
    { icon: "wifi", title: "Conectividade IoT", text: "Voz, aplicativo e purificador integrados." },
    { icon: "clock", title: "Em desenvolvimento", text: "Previsto para todos os modelos com painel, exceto o Neo UP." },
  ] as Item[],
  // cena do banner: Neo TOUCH (3D) com o celular encostado à frente e o balão de fala
  scene: {
    product: "/img/p/neo-touch.webp",
    phone: "/site/sistema/phone-home.webp",
    quote: "“Acquafy, quero um copo de água gelada.”",
  },
  video: {
    title: "Veja o Acquafy Voice + AI",
    accent: "em funcionamento.",
    text: "Descubra como é simples e intuitivo interagir com o seu purificador Acquafy usando apenas a sua voz.",
    poster: "/site/voice-ai-cena.webp", // a mesma cena da Home (tela 02)
    // etapas da demonstração animada (VoiceDemo): só o que a página já afirma nos recursos
    steps: [
      { icon: "mic", title: "Faça o pedido por voz", text: "Peça a água do seu jeito, usando só a voz." },
      { icon: "chip", title: "A Acquafy AI entende", text: "Identifica o tipo de água, a temperatura e o volume." },
      { icon: "drop", title: "A água é servida", text: "O purificador prepara e serve o que você pediu." },
      { icon: "phone", title: "Acompanhe no aplicativo", text: "Seu consumo diário fica registrado." },
    ] as Item[],
    quote: "“Acquafy, quero um copo de água gelada.”",
    order: ["Água gelada", "1 copo"],
    serving: "Servindo a água",
    done: "Consumo do dia atualizado",
  },
  features: {
    title: "Tudo o que você pode",
    accent: "pedir por voz.",
    items: [
      { icon: "thermo", title: "Controle por voz", text: "Escolha o tipo de água, a temperatura ideal e o volume desejado." },
      { icon: "chip", title: "Acquafy AI", text: "Assistente inteligente que aprende seus hábitos e oferece recomendações personalizadas." },
      { icon: "heart", title: "Consumo e hidratação", text: "Acompanhe seu consumo diário e receba lembretes inteligentes para manter sua hidratação em dia." },
      { icon: "calendar", title: "Gerenciamento de filtros", text: "Consulte a vida útil de cada filtro e receba alertas automáticos de substituição." },
      { icon: "gear", title: "Diagnóstico inteligente", text: "Monitoramento contínuo do seu equipamento, com alertas e suporte proativo." },
      { icon: "phone", title: "App + AI + Voice + IoT", text: "Tudo integrado: controle por voz, aplicativo, inteligência artificial e conectividade em um único ecossistema." },
    ] as Item[],
  },
  models: {
    title: "Modelos compatíveis com o",
    accent: "Voice + AI",
    // documento v2.0: o Neo UP não tem painel nem placa (sem Wi-Fi e sem voz); todos os outros modelos têm
    text: "Previsto para todos os modelos com painel touch das linhas Essentials, Professional e Platinum. O Neo UP não tem painel e fica de fora.",
    items: [
      { name: "Neo FIT", img: "/img/p/neo-fit.webp", href: "/linha/essentials?modelo=neo-fit#modelos" , buy: ROUTES.comprarModelo("neo-essentials", "neo-fit") },
      { name: "Neo TOUCH", img: "/img/p/neo-touch.webp", href: "/linha/essentials?modelo=neo-touch#modelos" , buy: ROUTES.comprarModelo("neo-essentials", "neo-touch") },
      { name: "Neo PLUS", img: "/img/p/neo-plus.webp", href: "/linha/essentials?modelo=neo-plus#modelos" , buy: ROUTES.comprarModelo("neo-essentials", "neo-plus") },
      { name: "Neo SMART H₂", img: "/img/p/neo-smart-h2.webp", href: "/linha/essentials?modelo=neo-smart-h2#modelos" , buy: ROUTES.comprarModelo("neo-essentials", "neo-smart-h2") },
      { name: "Neo ULTRA", img: "/img/p/neo-ultra.webp", href: "/linha/professional?modelo=neo-ultra#modelos" , buy: ROUTES.comprarModelo("neo-ultra", "neo-ultra") },
      { name: "Neo MAX", img: "/img/p/neo-max.webp", href: "/linha/professional?modelo=neo-max#modelos" , buy: ROUTES.comprarModelo("neo-max", "neo-max") },
      { name: "Neo PRESTIGE", img: "/img/p/neo-prestige.webp", href: "/linha/platinum?modelo=neo-prestige#modelos" , buy: ROUTES.comprarModelo("neo-prestige", "neo-prestige") },
      { name: "Neo PRIME", img: "/img/p/neo-prime.webp", href: "/linha/platinum?modelo=neo-prime#modelos" , buy: ROUTES.comprarModelo("neo-prime", "neo-prime") },
      { name: "Neo INFINITY", img: "/img/p/neo-infinity.webp", href: "/linha/platinum?modelo=neo-infinity#modelos" , buy: ROUTES.comprarModelo("neo-infinity", "neo-infinity") },
    ],
  },
  // mesmo layout da tela 07 da Home (AppShowcase): cada item mostra os seus blocos e a sua tela do app.
  integration: {
    eyebrow: "Voz + App + AI + IoT",
    title: "Integração",
    accent: "completa",
    text: "Voz, aplicativo, inteligência artificial e purificador conectados em um único ecossistema.",
    // telas do sistema (public/site/sistema), uma por item
    shots: ["home", "solicitar", "financeiro", "purificadores", "home"].map((p) => `/site/sistema/phone-${p}.webp`),
    // estrutura da tela 07 da Home; conteúdo próprio do Voice + AI (só o que a página já afirma nos recursos)
    modules: [
      { title: "Comando de voz e IA", text: "Peça água e tire dúvidas falando com o purificador.", blocks: [
        { icon: "mic", value: "“Acquafy, água gelada.”", label: "Peça a água falando com o purificador" },
        { icon: "thermo", value: "Tipo e temperatura", label: "Escolha a água ideal por voz" },
        { icon: "drop", value: "Volume desejado", label: "Diga quanto quer servir" },
      ] },
      { title: "Aplicativo Acquafy", text: "Voz e aplicativo no mesmo ecossistema.", blocks: [
        { icon: "nodes", value: "Tudo integrado", label: "Voz, aplicativo, AI e purificador conectados" },
        { icon: "wifi", value: "Wi-Fi 5", label: "Purificador conectado à internet" },
        { icon: "phone", value: "Bluetooth 5.3", label: "Conexão direta com o celular" },
      ] },
      { title: "Monitoramento em tempo real", text: "Consumo e hidratação acompanhados pela AI.", blocks: [
        { icon: "voice", value: "“Quanto bebi hoje?”", label: "Pergunte e a Acquafy AI responde" },
        { icon: "heart", value: "Hidratação em dia", label: "Lembretes inteligentes de consumo" },
        { icon: "bars", value: "Consumo diário", label: "Acompanhe no aplicativo" },
      ] },
      { title: "Gestão de filtros e manutenção", text: "Vida útil dos filtros e diagnóstico do equipamento.", blocks: [
        { icon: "filters", value: "“Como estão os filtros?”", label: "Consulte a vida útil de cada filtro" },
        { icon: "alert", value: "Alerta de troca", label: "Aviso automático de substituição" },
        { icon: "gear", value: "Diagnóstico", label: "Monitoramento contínuo, com suporte proativo" },
      ] },
      { title: "Experiência personalizada", text: "A AI aprende seus hábitos e faz recomendações.", blocks: [
        { icon: "chip", value: "Acquafy AI", label: "Assistente que aprende os seus hábitos" },
        { icon: "star", value: "Recomendações", label: "Sugestões feitas para a sua rotina" },
        { icon: "bell", value: "Lembretes", label: "Na hora certa, para você" },
      ] },
    ],
    primary: { label: "Conheça o aplicativo", href: ROUTES.appAiIot },
  },
  security: {
    title: "Segurança e",
    accent: "privacidade",
    text: "Seus dados protegidos com criptografia, controle de acesso e total conformidade com as melhores práticas de privacidade.",
    items: [
      { icon: "shield", title: "Dados protegidos" },
      { icon: "database", title: "Controle de acesso" },
      { icon: "badge", title: "Conformidade e transparência" },
    ] as Item[],
  },
  cta: {
    title: "Conheça seu próximo Acquafy com Voice + AI.",
    accent: "Voice + AI.",
    text: "Tecnologia, saúde e bem-estar na sua casa ou empresa.",
    action: { label: "Faça seu pedido", href: ROUTES.comprar },
    secondary: { label: "Fale com a Acquafy", href: ROUTES.contato },
  },
};
