/** Base do site atual: checkout, páginas internas e textos legais continuam lá até serem refeitos. */
export const LEGACY = process.env.NEXT_PUBLIC_LEGACY_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");

/** Link para uma rota do site atual. */
export const old = (path: string) => `${LEGACY}${path}`;

/** Rotas do site atual usadas na Home nova. */
export const ROUTES = {
  linhaNeo: old("/linha-neo"),
  media: old("/neo-media"),
  filtros: old("/filtros"),
  appAiIot: old("/app-ai-iot"),
  filtragem: "/filtragem",
  plataforma: "/plataforma",
  tecnologia: old("/tecnologia"),
  sobre: "/sobre",
  parceria: "/parceiros",
  expansao: "/expansao-global",
  sustentabilidade: "/sustentabilidade",
  acessorios: old("/acessorios"),
  compare: old("/compare"),
  contato: old("/contact"),
  suporte: old("/central-de-suporte"),
  termos: old("/termos-de-uso"),
  privacidade: old("/politicas-privacidade"),
  comprar: old("/buy"),
  /** Compra de um modelo: check-in novo deste site (app/buy/[produto]), família + id do modelo. */
  comprarModelo: (familia: string, modelo: string) => `/buy/checkin-${familia}?modelo=${modelo}`,
} as const;

/** Tabela oficial do site atual (USD de venda e parcela do Lease; BRL = USD × 5). */
export const USD_TO_BRL = 5;
export const brl = (usd: number) => `R$ ${(usd * USD_TO_BRL).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

/** Página da linha de cada família (o site tem páginas de linha, não de produto). */
export const LINE_PAGE: Record<string, string> = {
  "neo-up": "/linha/essentials",
  "neo-compact": "/linha/essentials",
  "neo-ultra": "/linha/professional",
  "neo-max": "/linha/professional",
  "neo-prestige": "/linha/platinum",
  "neo-prime": "/linha/platinum",
  "neo-infinity": "/linha/platinum",
  "acquafy-media": "/corporate-media",
};
export const linePage = (familyId: string) => LINE_PAGE[familyId] ?? "/";
