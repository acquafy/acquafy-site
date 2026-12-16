// The portal has English addresses (the same in every language). The Portuguese ones used before keep
// working: links in e-mails already sent, Stripe return addresses and bookmarks.
const LEGACY: Record<string, string> = { pedidos: "orders", pedido: "order", locacoes: "leases", suporte: "support", perfil: "account", cadastro: "signup", contas: "accounts", contrato: "contracts", purificadores: "purifiers", extrato: "statement", calendario: "calendar", documentos: "documents", solicitar: "requests", equipe: "team", painel: "overview", estoque: "stock", instalacoes: "installations", investidores: "investors", parcerias: "partnerships", adesao: "enrollment", ativar: "activate", "cadastro-investidor": "investor-signup" };

/** "/pedidos/<id>" → "/orders/<id>"; any other path stays as it is. */
export const currentPath = (path: string) => path.replace(/^\/([a-z-]+)(?=\/|\?|$)/, (all, first: string) => (Object.hasOwn(LEGACY, first) ? "/" + LEGACY[first] : all));
