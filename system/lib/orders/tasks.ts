// The customer's task list for a fixed-price order (Tesla-style "next steps"), derived from what is already stored:
// order status, payments, the installation booking. No task state of its own.

import { makeT, type T as Translate } from "@/lib/i18n";
import { addressMissing } from "./delivery";

const PT = makeT(null);

export type TaskState = "done" | "todo" | "waiting" | "later";
export type TaskKey = "fee" | "address" | "confirmation" | "balance" | "lease" | "trade_in" | "installation" | "installed" | "app";
export type OrderTask = { key: TaskKey; title: string; state: TaskState; detail?: string };

export type TaskOrder = {
  kind: "purchase" | "lease";
  status: string;
  delivery_estimate: string | null;
  placed_at: string | null;
  /** declared → received | missing (the technician's check at installation); null when there is no trade-in. */
  trade_in_status?: string | null;
  delivery?: Record<string, unknown> | null;
};
export type TaskPayment = { kind: "fee" | "balance"; status: string };
export type TaskBooking = { starts_at: string; ends_at: string } | null;

const AFTER_PAYMENT = ["paid", "processing", "shipped", "installed", "completed"];
const rank = (status: string) => ["awaiting_fee", "placed", "confirmed", "accepted", ...AFTER_PAYMENT].indexOf(status);

/** Installation window as shown to the customer, in Brasília time ("seg., 15/12 · 08:00–12:00"). */
export function windowLabel(starts: string, ends: string, locale = "pt-BR") {
  const day = new Intl.DateTimeFormat(locale, { timeZone: "America/Sao_Paulo", weekday: "short", day: "2-digit", month: "2-digit" }).format(new Date(starts));
  const time = new Intl.DateTimeFormat(locale, { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
  return `${day} · ${time.format(new Date(starts))}–${time.format(new Date(ends))}`;
}

/** Trade-in offer of the order: whether its products qualify, and the credit as shown to the customer. */
export type TradeInOffer = { eligible: boolean; credit: string } | null;

export function orderTasks(order: TaskOrder, payments: TaskPayment[], booking: TaskBooking, tradeIn: TradeInOffer = null, T: Translate = PT, locale?: string): OrderTask[] {
  const r = rank(order.status);
  const settled = (kind: TaskPayment["kind"]) => payments.some((p) => p.kind === kind && ["paid", "refunding", "refunded"].includes(p.status));
  const paidStage = AFTER_PAYMENT.includes(order.status);
  const installed = ["installed", "completed"].includes(order.status);
  const confirmed = r >= rank("confirmed");
  const lease = order.kind === "lease";
  const missing = !confirmed && addressMissing(order.delivery);

  const tasks: OrderTask[] = [
    { key: "fee", title: T("Pagar o depósito do pedido"), state: settled("fee") ? "done" : "todo" },
    {
      key: "address",
      title: missing ? T("Completar o endereço de entrega") : T("Confirmar endereço e contato"),
      state: confirmed ? "done" : settled("fee") ? "todo" : "later",
      detail: confirmed ? undefined : missing ? T("Falta o endereço completo: rua, número e complemento. Sem ele, a entrega não pode ser confirmada.") : T("Você pode corrigir até a Acquafy confirmar o pedido."),
    },
    {
      key: "confirmation",
      title: T("Confirmação da Acquafy"),
      state: confirmed ? "done" : order.status === "placed" ? "waiting" : "later",
      detail: order.delivery_estimate ? T("Entrega prevista: {0}", order.delivery_estimate) : confirmed ? undefined : T("Confirmamos disponibilidade e data de entrega."),
    },
    lease
      ? {
          key: "lease",
          title: T("Aceitar o acordo e pagar a 1ª mensalidade"),
          state: paidStage ? "done" : order.status === "accepted" || order.status === "confirmed" ? "todo" : "later",
          detail: T("Em Locações, depois que a Acquafy reservar a unidade."),
        }
      : { key: "balance", title: T("Pagar o saldo"), state: settled("balance") ? "done" : order.status === "confirmed" ? "todo" : "later" },
    {
      key: "installation",
      title: T("Agendar a instalação"),
      state: booking ? "done" : paidStage && !installed ? "todo" : installed ? "done" : "later",
      detail: booking ? windowLabel(booking.starts_at, booking.ends_at, locale) : undefined,
    },
    ...tradeInTask(order, tradeIn, installed, T),
    { key: "installed", title: T("Instalação"), state: installed ? "done" : booking ? "waiting" : "later" },
    { key: "app", title: T("Configurar o app Acquafy"), state: installed ? "todo" : "later" },
  ];
  return tasks;
}

/** What the customer is told before cancelling: the order fee is a reservation and is not refunded; a paid balance is. */
export const cancelNote = (status: string, T: Translate = PT) =>
  status === "awaiting_fee"
    ? T("O pedido será encerrado. Nenhuma cobrança foi feita.")
    : status === "paid"
      ? T("O pedido será encerrado. O saldo pago volta para o cartão usado. O depósito do pedido não é reembolsável.")
      : T("O pedido será encerrado. O depósito do pedido já pago não é reembolsável.");

/** Same rule as order_command 'cancel' for fixed-price orders: until preparation starts (a lease, until its first charge). */
export function canCancel(
  order: TaskOrder & { flow: string },
  who: { owner: boolean; admin: boolean },
  withdrawalDays: number,
  now: number,
) {
  if (order.flow !== "fixed") return false;
  const states = order.kind === "lease" ? ["awaiting_fee", "placed", "confirmed", "accepted"] : ["awaiting_fee", "placed", "confirmed", "paid"];
  if (!states.includes(order.status)) return false;
  if (who.admin) return true;
  const inWithdrawal = !!order.placed_at && now - new Date(order.placed_at).getTime() < withdrawalDays * 86400000;
  return who.owner && (order.status === "awaiting_fee" || inWithdrawal);
}

/**
 * Trade-in ("Seu purificador antigo vale um UP"): offered on eligible purchases until Acquafy confirms the order;
 * once declared, the old unit is handed in at installation and staff record the technician's check.
 */
function tradeInTask(order: TaskOrder, offer: TradeInOffer, installed: boolean, T: Translate): OrderTask[] {
  const status = order.trade_in_status ?? null;
  if (status === "received") return [{ key: "trade_in", title: T("Purificador antigo entregue"), state: "done", detail: offer ? T("Desconto de {0} no saldo.", offer.credit) : undefined }];
  if (status === "missing")
    return [{ key: "trade_in", title: T("Purificador antigo não recebido"), state: "done", detail: T("O técnico não recebeu o purificador antigo. Fale com o suporte.") }];
  if (status === "declared")
    return [
      {
        key: "trade_in",
        title: T("Entregar o purificador antigo na instalação"),
        state: installed ? "waiting" : "later",
        detail: offer ? T("Desconto de {0} no saldo.", offer.credit) : undefined,
      },
    ];
  if (order.kind === "purchase" && offer?.eligible && ["awaiting_fee", "placed"].includes(order.status))
    return [{ key: "trade_in", title: T("Tem um purificador antigo? Ganhe {0} (opcional)", offer.credit), state: "todo", detail: T("Entregue-o ao técnico na instalação.") }];
  return [];
}
