import type { Slide } from "./home-v2";
import { ROUTES } from "./site";
import type { Item } from "./pages-v2";

// Página Filtragem. Base: documento v2.0 ("Tecnologia e filtragem: UFF e ROF, quatro estágios…"; tela 09) e a página
// atual de filtros (acquafy.com/filters = app/filtros do site atual: BannerFiltros, LinhasFiltros,
// FiltrosQualidadeAgua, ReposicaoInteligente), com os textos dela em pt-br. Os números de parceiros da página atual
// (pedidos, assinaturas, países, satisfação) ficaram de fora: o documento pede só dados operacionais verificáveis.
export const FILTRAGEM = {
  slides: [
    {
      eyebrow: "Filtros Acquafy",
      title: "Performance, qualidade e proteção para cada gota",
      text: "Os filtros Acquafy são projetados para manter a água sempre pura, segura e com o máximo desempenho em todos os equipamentos Acquafy.",
      primary: { label: "Comprar filtros", href: ROUTES.comprarFiltros },
      secondary: { label: "Conheça os filtros", href: "#linhas" },
      img: "",
      // animação em 3D (Blender, água simulada): os 5 filtros saem da água, giram e se alinham no pilar; para no último quadro
      film: { src: "/site/v/filtros", first: "/site/filtros/filme-inicio.webp", last: "/site/filtros/filme-fim.webp", cut: "/site/filtros/filme-recorte.webp" },
    },
  ] as Slide[],
  strip: [
    { icon: "drop", title: "Água pura e segura", text: "Mais saúde e bem-estar para você e sua família." },
    { icon: "spark", title: "Tecnologia avançada", text: "Filtros de alta performance e máxima eficiência." },
    { icon: "gear", title: "Fácil instalação e manutenção", text: "Praticidade para o dia a dia e maior durabilidade." },
    { icon: "check", title: "Compatibilidade com produtos Acquafy", text: "Desenvolvidos para performance total do seu equipamento." },
  ] as Item[],
  stages: {
    title: "4 filtros de alta performance",
    text: "A água passa por cada etapa em sequência. No terceiro estágio, cada modelo usa Ultrafiltração ou Osmose Reversa.",
  },
  lines: {
    title: "Ultrafiltração ou Osmose Reversa",
    text: "PPF, ACF e AAF são iguais nas duas linhas. O que muda é o terceiro estágio: Ultrafiltração ou Osmose Reversa, conforme o modelo.",
    items: [
      {
        code: "UFF", name: "Linha UFF", title: "Ultrafiltração de Alta Performance",
        // comparação lado a lado (mesmos tópicos nas duas linhas): diferença geral entre as duas tecnologias + onde cada uma está
        compare: [
          { k: "Como filtra", v: "Membrana com microporos de ultraprecisão, que retém partículas, organismos e macromoléculas." },
          { k: "Minerais", v: "Os minerais naturais dissolvidos na água passam pela membrana." },
          { k: "Indicada para", v: "O dia a dia da família, com a água da rede." },
          { k: "Onde está", v: "Linhas Essentials e Professional (sem H₂) e Neo Media." },
        ],
        stages: [
          { code: "PPF", name: "Polypropilene Filter", text: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
          { code: "ACF", name: "Anti-Scale Activated Block Carbon Filter", text: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
          { code: "UFF", name: "Ultra Filtration Filter", text: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias." },
          { code: "AAF", name: "Alkaline Antioxidant Filter", text: "Ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio." },
        ],
      },
      {
        code: "ROF", name: "Linha ROF", title: "Osmose Reversa de Alta Pureza",
        compare: [
          { k: "Como filtra", v: "Membrana semipermeável de osmose reversa, que separa também sais e substâncias dissolvidas." },
          { k: "Minerais", v: "A membrana retém também os minerais dissolvidos; em seguida, o AAF deixa a água alcalina." },
          { k: "Indicada para", v: "Quem quer ou precisa consumir uma água de alta pureza." },
          { k: "Onde está", v: "Modelos H₂ e linha Platinum." },
        ],
        stages: [
          { code: "PPF", name: "Polypropilene Filter", text: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
          { code: "ACF", name: "Anti-Scale Activated Block Carbon Filter", text: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
          { code: "ROF", name: "Reverse Osmose Filter", text: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), foi desenvolvido para atender pessoas que queiram ou necessitem do consumo de uma água extremamente pura." },
          { code: "AAF", name: "Alkaline Antioxidant Filter", text: "Ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio." },
        ],
      },
    ],
  },
  quality: {
    title: "Qualidade em cada gota",
    text: "Conheça os benefícios dos filtros Acquafy, presentes em todos os purificadores.", // só na Home: na página Filtragem o assunto já está dado
    items: [
      { icon: "drop", title: "Água natural tratada", text: "Pura, com minerais e excelente sabor." },
      { icon: "filters", title: "4 filtros de alta performance", text: "Retém vírus, bactérias e toxinas em 4 estágios de tratamento." },
      { icon: "leaf", title: "Menos garrafas plásticas", text: "Mais economia e menos impacto no meio ambiente." },
      { icon: "diamond", title: "Design moderno e sofisticado", text: "Compacto, elegante e ideal para sua cozinha." },
      { icon: "gear", title: "Instalação Plug & Play", text: "Você mesmo instala, sem depender de técnico." },
    ] as Item[],
    h2: { title: "Água rica em hidrogênio", points: ["Alcalina, pH acima de 9", "Antioxidante e ionizada", "Enriquecida com cálcio, magnésio e potássio"] },
    ph: {
      title: "Escala de pH da água",
      marks: [4, 5, 6, 7, 8, 9, 10],
      zones: ["Ácido", "Neutro", "Alcalino"],
      refs: [
        { name: "Água engarrafada", note: "(pode variar conforme a marca)", value: 4, label: "pH ~4,0" },
        { name: "Purificadores Acquafy", note: "Água alcalina rica em minerais", value: 9.4, label: "pH 9+" },
      ],
    },
  },
  refill: {
    title: "Programação de Reposição Inteligente",
    text: "Mais praticidade para o cliente e mais receita recorrente para o parceiro.",
    items: [
      { icon: "calendar", title: "Vida útil", text: "12 meses ou conforme indicação do sistema de monitoramento do app." },
      { icon: "bell", title: "Lembretes automáticos", text: "Alertas de troca via App + AI." },
      { icon: "card", title: "Planos de Assinatura", text: "Mensais, trimestrais e anuais." },
      { icon: "refresh", title: "No WaaS", text: "Filtros de reposição conforme o contrato." },
      { icon: "support", title: "Agendamento de serviço", text: "Instalação e manutenção." },
      { icon: "chart", title: "Renda recorrente", text: "Mais possibilidades de lucro." },
      { icon: "handshake", title: "Suporte ao parceiro", text: "Materiais, treinamentos e apoio." },
      { icon: "medal", title: "Para Silver, Gold e Platinum", text: "Benefícios exclusivos." },
    ] as Item[],
  },
  cta: {
    title: "Leve a Acquafy para sua família, sua empresa ou seu país.",
    action: { label: "Comprar agora", href: ROUTES.comprar },
  },
};
