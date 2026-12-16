// config/live-navigation.ts
//
// Side menu of the signed-in Acquafy Account. Customers (product buyers and lessees) see only their orders, leases,
// support and account; investors/partners see the investor screens too; staff add the queue; admins add administration.

import {
  BadgeCheck,
  Boxes,
  Building2,
  CalendarCheck,
  CalendarDays,
  FileText,
  Handshake,
  Headset,
  House,
  Inbox,
  LayoutDashboard,
  Repeat,
  ReceiptText,
  ScrollText,
  Settings2,
  ShoppingBag,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { SidebarItem } from "@/components/layout/SidebarNav";
import { PurifierIcon } from "@/components/ui/PurifierIcon";

/** Who is signed in: drives the side menu. */
export type LiveKind = "customer" | "partner" | "support" | "admin";

const orders: SidebarItem = { href: "/orders", label: "Pedidos", icon: ShoppingBag };
const leases: SidebarItem = { href: "/leases", label: "Locações", icon: Repeat };
const support: SidebarItem = { href: "/support", label: "Suporte", icon: Headset };
const account: SidebarItem = { href: "/account", label: "Minha conta", icon: UserRound, group: "account" };

const investor: SidebarItem[] = [
  { href: "/home", label: "Visão geral", icon: House },
  orders,
  { href: "/contracts", label: "Contratos", icon: ScrollText },
  { href: "/purifiers", label: "Purificadores", icon: PurifierIcon },
  { href: "/statement", label: "Extrato", icon: ReceiptText },
  { href: "/calendar", label: "Calendário", icon: CalendarDays },
  { href: "/documents", label: "Documentos", icon: FileText },
  support,
  { href: "/enrollment", label: "Minha adesão", icon: BadgeCheck },
  leases,
];

const queue: SidebarItem = { href: "/team", label: "Fila de atendimento", icon: Inbox };

/** Administrators work across every account first; the screens under the "Conta aberta" label show the one they opened. */
const admin: SidebarItem[] = [
  { href: "/overview", label: "Painel global", icon: LayoutDashboard },
  { href: "/accounts", label: "Contas", icon: Building2 },
  { href: "/investors", label: "Investidores", icon: UsersRound },
  orders,
  { href: "/installations", label: "Instalações", icon: CalendarCheck },
  { href: "/stock", label: "Estoque", icon: Boxes },
  leases,
  queue,
  { href: "/partnerships", label: "Ofertas e adesões", icon: Handshake },
  { href: "/admin", label: "Administração", icon: Settings2 },
  ...investor.filter((item) => ![orders.href, leases.href, "/enrollment"].includes(item.href)).map((item) => ({ ...item, section: "Conta aberta" })),
];

export function liveNavigation(kind: LiveKind): SidebarItem[] {
  if (kind === "customer") return [orders, leases, support, account];
  if (kind === "admin") return [...admin, account];
  return kind === "support" ? [...investor, queue, account] : [...investor, account];
}

/** First screen of the menu: where the logo leads. */
export const liveHome = (kind: LiveKind) => (kind === "customer" ? "/orders" : kind === "admin" ? "/overview" : "/home");
