// Order e-mails (one per step), in the language the customer ordered in (messages/<code>.json, like the screens). Orders
// from before the language was kept: Portuguese in BRL, English in USD. Short messages that link to the order page.
import { i18nFor } from "@/lib/i18n-dicts";
import type { I18n, Lang } from "@/lib/i18n";
import { formatMinor, type OrderCurrency } from "./pricing";
import { windowLabel } from "./tasks";

export type NotificationKind = "placed" | "confirmed" | "paid" | "installation_booked" | "shipped" | "installed" | "cancelled" | "refunded";

export type EmailOrder = {
  id: string;
  kind: "purchase" | "lease";
  currency: OrderCurrency;
  total_minor: number;
  fee_minor: number | null;
  /** Trade-in credit taken off the balance (R$ 100 for an old purifier on a Neo UP). */
  trade_in_minor?: number;
  delivery_estimate: string | null;
  tracking_reference: string | null;
  items: { title: string; quantity: number; color?: string }[];
};

type Copy = { subject: string; lead: string };

function copy(kind: NotificationKind, o: EmailOrder, { T, lang, locale }: I18n, booking?: { starts_at: string; ends_at: string }): Copy {
  const money = (minor: number) => formatMinor(minor, o.currency);
  const balance = money(o.total_minor - (o.fee_minor ?? 0) - (o.trade_in_minor ?? 0));
  const when = o.delivery_estimate;
  switch (kind) {
    case "placed":
      return { subject: T("Recebemos seu pedido"), lead: T("O depósito de {0} foi pago e reserva seu pedido. Agora confirmamos a disponibilidade e a data de entrega.", money(o.fee_minor ?? 0)) };
    case "confirmed": {
      const confirmed = when ? T("Seu pedido foi confirmado com entrega prevista {0}.", when) : T("Seu pedido foi confirmado.");
      const next = o.kind === "lease" ? T("O próximo passo é aceitar o acordo de locação.") : T("O próximo passo é pagar o saldo de {0}.", balance);
      return { subject: T("Pedido confirmado"), lead: `${confirmed} ${next}` };
    }
    case "paid":
      return { subject: T("Pagamento recebido"), lead: T("Recebemos o pagamento. O próximo passo é agendar a instalação.") };
    case "installation_booked": {
      if (!booking) return { subject: T("Instalação agendada"), lead: T("Sua instalação está agendada. Você pode remarcar até 48 horas antes.") };
      const slot = windowLabel(booking.starts_at, booking.ends_at, locale);
      return { subject: T("Instalação agendada"), lead: T("Sua instalação está agendada para {0}. Você pode remarcar até 48 horas antes.", lang === "pt" ? slot : T("{0} (horário de Brasília)", slot)) };
    }
    case "shipped":
      return { subject: T("Pedido enviado"), lead: T("Seu pedido foi enviado.") + (o.tracking_reference ? ` ${T("Rastreamento: {0}.", o.tracking_reference)}` : "") };
    case "installed":
      return { subject: T("Purificador instalado"), lead: T("Seu purificador está instalado. Configure o app Acquafy para acompanhar filtros e consumo.") };
    case "cancelled":
      return { subject: T("Pedido cancelado"), lead: T("Seu pedido foi cancelado. Se o saldo já foi pago, ele volta para o cartão usado. O depósito do pedido não é reembolsável.") };
    case "refunded":
      return { subject: T("Reembolso feito"), lead: T("O reembolso foi feito no cartão usado. Ele aparece na fatura em alguns dias, conforme o banco.") };
  }
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Subject, HTML and text of one order e-mail. `origin` is the public site (the order page lives at /app/orders/<id>). */
export function renderOrderEmail(kind: NotificationKind, o: EmailOrder, origin: string, booking?: { starts_at: string; ends_at: string }, lang?: Lang) {
  const i18n = i18nFor(lang ?? (o.currency === "brl" ? "pt" : "en"));
  const { T } = i18n;
  const { subject, lead } = copy(kind, o, i18n, booking);
  const number = T("Pedido {0}", o.id.slice(0, 8).toUpperCase());
  const url = `${origin}/app/orders/${o.id}`;
  const product = o.items.map((i) => `${i.title}${i.color ? ` · ${T(i.color)}` : ""} × ${i.quantity}`).join(", ");
  const button = T("Ver meu pedido");
  const text = `${subject} · ${number}\n\n${lead}\n\n${product}\n\n${button}: ${url}\n\nAcquafy`;
  const html = `<!doctype html><html lang="${i18n.locale}" dir="${i18n.lang === "he" ? "rtl" : "ltr"}"><body style="margin:0;background:#f6f9fe;font-family:Avenir,Arial,sans-serif;color:#1f2e91">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e8ecf4;border-radius:12px">
<tr><td style="padding:28px 28px 8px;font-size:13px;color:#4b5563">${number}</td></tr>
<tr><td style="padding:0 28px;font-size:22px;font-weight:800">${escape(subject)}</td></tr>
<tr><td style="padding:12px 28px 0;font-size:15px;line-height:22px;color:#1f2e91">${escape(lead)}</td></tr>
<tr><td style="padding:12px 28px 0;font-size:13px;color:#4b5563">${escape(product)}</td></tr>
<tr><td style="padding:24px 28px 28px"><a href="${url}" style="display:inline-block;background:#0233c3;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:14px">${button}</a></td></tr>
</table>
<p style="font-size:12px;color:#8a8f97;margin:16px 0 0">Acquafy</p>
</td></tr></table></body></html>`;
  return { subject: `${subject} · ${number}`, html, text };
}
