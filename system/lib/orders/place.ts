"use server";
import { after } from "next/server";
import { serverClient } from "@/lib/live/data";
import { buyNow } from "@/lib/flags";
import { isLang } from "@/lib/i18n";
import { depositIntent, isIntentRef, paymentCheckoutUrl } from "./checkout";
import { deliveryFromZip, type ZipDelivery } from "./delivery";
import { sendPendingNotifications } from "./notifications";
import { reconcilePaymentIntent } from "./payments";

export type PlaceInput = {
  kind: "purchase" | "lease";
  currency: "brl" | "usd";
  items: { product: string; quantity: number; color?: string }[];
  delivery: ZipDelivery;
  /** Language of the form: the order e-mails go out in it. */
  lang: string;
  /** "card": charged inside the form; "page": Stripe's own page (Google Pay, or while the card form is not set up). */
  pay: "card" | "page";
};
export type PlaceResult = { error: "closed" | "signin" | "postal" | "name" | "order" } | { orderId: string; secret?: string; url?: string };

/**
 * Fixed-price order from the order form: created at the catalog price, waiting for the order deposit. Pressing the button
 * under the terms is the acceptance. The customer is signed in by then (lib/orders/account.ts).
 */
export async function placeOrder(input: PlaceInput): Promise<PlaceResult> {
  if (!(await buyNow())) return { error: "closed" };
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user?.email_confirmed_at) return { error: "signin" };
  const items = Array.isArray(input.items) ? input.items : [];
  if (items.length < 1 || items.length > 30) return { error: "order" };
  const parsed = deliveryFromZip(input.delivery);
  if ("error" in parsed) return { error: parsed.error };
  try {
    const placed = await db.rpc("order_command", {
      action: "place",
      payload: { kind: input.kind, currency: input.currency, terms: "yes", items, delivery: { ...parsed.delivery, ...(isLang(input.lang) ? { lang: input.lang } : {}) } },
    });
    if (placed.error || !placed.data) return { error: "order" };
    const orderId = String(placed.data);
    const fee = await db.from("order_payments").select("*").eq("order_id", orderId).eq("kind", "fee").single();
    if (fee.error || !fee.data) return { error: "order" };
    if (input.pay === "card") return { orderId, secret: await depositIntent(fee.data) };
    const url = await paymentCheckoutUrl(fee.data);
    return url ? { orderId, url } : { error: "order" };
  } catch (e) {
    console.error("order form", e instanceof Error ? e.message : "error");
    return { error: "order" };
  }
}

/** After the card went through: records the deposit from Stripe right away, without waiting for the webhook. */
export async function confirmDeposit(orderId: string): Promise<{ paid: boolean }> {
  const db = await serverClient();
  // Row-level security: only the customer's own order.
  const { data } = await db.from("order_payments").select("checkout_id").eq("order_id", orderId).eq("kind", "fee").maybeSingle();
  if (!isIntentRef(data?.checkout_id ?? null)) return { paid: false };
  const paid = await reconcilePaymentIntent(data!.checkout_id).catch(() => false);
  if (paid) after(() => sendPendingNotifications().catch(() => undefined));
  return { paid };
}
