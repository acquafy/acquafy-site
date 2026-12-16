/** Portal do cliente (/app: pedido, pagamento, conta). No ar fica no mesmo endereço do site; no PC, na porta 3000. */
export const LEGACY = process.env.NEXT_PUBLIC_LEGACY_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");

/** Link para uma rota do portal. */
export const old = (path: string) => `${LEGACY}${path}`;

/** Rotas do site. Compra de filtros, acessórios e comparação ainda não têm página: o link aparece apagado (components/v2/A.tsx). */
export const ROUTES = {
  linhaNeo: "/lines/essentials",
  media: "/corporate-media",
  filtros: "/filtration",
  comprarFiltros: "/filtros",
  appAiIot: "/smart-platform",
  filtragem: "/filtration",
  plataforma: "/smart-platform",
  tecnologia: "/smart-platform",
  sobre: "/about-us",
  parceria: "/partners",
  expansao: "/expansion",
  sustentabilidade: "/sustainability",
  acessorios: "/acessorios",
  compare: "/compare",
  contato: "/support#message",
  suporte: "/support",
  termos: "/terms",
  privacidade: "/privacy",
  comprar: "/#t03",
  /** Compra de um modelo: check-in novo deste site (app/buy/[produto]), família + id do modelo. */
  comprarModelo: (familia: string, modelo: string) => `/buy/checkin-${familia}?model=${modelo}`,
} as const;

/** Tabela oficial do site atual (USD de venda e parcela do Lease; BRL = USD × 5). */
export const USD_TO_BRL = 5;
export const brl = (usd: number) => `R$ ${(usd * USD_TO_BRL).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;

/** Página da linha de cada família (o site tem páginas de linha, não de produto). */
export const LINE_PAGE: Record<string, string> = {
  "neo-up": "/lines/essentials",
  "neo-compact": "/lines/essentials",
  "neo-ultra": "/lines/professional",
  "neo-max": "/lines/professional",
  "neo-prestige": "/lines/platinum",
  "neo-prime": "/lines/platinum",
  "neo-infinity": "/lines/platinum",
  "acquafy-media": "/corporate-media",
};
export const linePage = (familyId: string) => LINE_PAGE[familyId] ?? "/";
