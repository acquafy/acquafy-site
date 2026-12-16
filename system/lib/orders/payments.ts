import "server-only";
import type Stripe from "stripe";
import { stripeClient, serviceClient } from "@/lib/enrollment/server";
import { checkoutAmounts, checkoutSettled } from "@/lib/payments/discounts";
import { getParceladoOrder, parceladoOrderId } from "./parceladousa";
export async function processOrderEvent(event: Stripe.Event) {
  if (
    event.livemode !==
    ((process.env.STRIPE_ENVIRONMENT ?? "test") === "live")
  )
    throw Error("Environment mismatch");
  if (
    ![
      "checkout.session.completed",
      "checkout.session.async_payment_succeeded",
      "checkout.session.async_payment_failed",
      "payment_intent.succeeded",
      "charge.refunded",
      "charge.dispute.created",
    ].includes(event.type)
  )
    return;
  const stripe = stripeClient(),
    db = serviceClient();
  let orderId: string | undefined;
  const check = (r: { error: unknown }) => {
    if (r.error) throw Error("Order payment update failed");
  };
  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    if (intent.metadata?.integration !== "acquafy_order_payment") return;
    // Checkout pages have an intent of their own, recorded by checkout.session.completed: only the ones the order form made count here.
    const own = await db.from("order_payment_attempts").select("ref").eq("ref", intent.id).maybeSingle();
    if (own.error) throw Error("Order payment mismatch");
    if (own.data) await reconcilePaymentIntent(intent.id);
    return;
  }
  if (event.type.startsWith("checkout.session.")) {
    const input = event.data.object as Stripe.Checkout.Session;
    if (input.metadata?.integration === "acquafy_order_payment")
      return reconcilePaymentSession(input.id, event.type);
    if (input.metadata?.integration !== "acquafy_order") return;
    const s = await stripe.checkout.sessions.retrieve(input.id, {
      expand: ["payment_intent.latest_charge"],
    });
    if (s.livemode !== ((process.env.STRIPE_ENVIRONMENT ?? "test") === "live"))
      throw Error("Environment mismatch");
    orderId = s.metadata?.order_id;
    const { data: o, error } = await db
      .from("product_orders")
      .select("*")
      .eq("id", orderId ?? "")
      .single();
    // The quoted total is the pre-discount subtotal; a promotion code lowers the charge.
    const amounts = checkoutAmounts(s);
    if (
      error ||
      !amounts ||
      !o ||
      o.kind !== "purchase" ||
      o.id !== s.client_reference_id ||
      (o.checkout_id && o.checkout_id !== s.id) ||
      o.total_minor !== amounts.subtotal ||
      s.currency !== "usd" ||
      !o.accepted_at
    )
      throw Error("Order payment mismatch");
    const pi = typeof s.payment_intent === "object" ? s.payment_intent : null;
    const charge =
      pi && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
    if (charge && (charge.amount_refunded > 0 || charge.disputed)) {
      check(
        await db
          .from("product_orders")
          .update({ status: "review" })
          .eq("id", o.id),
      );
      return;
    }
    if (
      event.type === "checkout.session.async_payment_failed" &&
      !checkoutSettled(s)
    )
      check(
        await db
          .from("product_orders")
          .update({ checkout_failed: true })
          .eq("id", o.id)
          .eq("checkout_id", s.id)
          .eq("status", "accepted"),
      );
    if (checkoutSettled(s))
      check(
        await db
          .from("product_orders")
          .update({
            status: "paid",
            checkout_id: s.id,
            payment_intent_id:
              (typeof s.payment_intent === "string"
                ? s.payment_intent
                : pi?.id) ?? null,
            paid_minor: amounts.paid,
            discount_minor: amounts.discount,
            promotion: amounts.promotion,
            updated_at: new Date().toISOString(),
          })
          .eq("id", o.id)
          .eq("status", "accepted"),
      );
  } else {
    const object = event.data.object as Stripe.Charge | Stripe.Dispute;
    const charge =
      "charge" in object
        ? await stripe.charges.retrieve(
            typeof object.charge === "string"
              ? object.charge
              : object.charge.id,
          )
        : await stripe.charges.retrieve(object.id);
    const pi =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;
    if (!pi) return;
    const intent = await stripe.paymentIntents.retrieve(pi);
    if (intent.metadata.integration === "acquafy_order_payment") {
      // A full refund of a cancelled order completes it; anything else (partial refund, dispute) goes to staff review.
      const full = event.type === "charge.refunded" && charge.refunded;
      check(
        await db.rpc("order_payment_event", {
          payload: {
            payment_id: intent.metadata.payment_id,
            state: event.type === "charge.refunded" ? "refunded" : "disputed",
            full: full ? "yes" : "no",
            // Only the charge recorded on the payment settles it; a replaced session's refund does not.
            payment_intent_id: intent.id,
          },
        }),
      );
      return;
    }
    if (intent.metadata.integration !== "acquafy_order") return;
    orderId = intent.metadata.order_id;
    check(
      await db
        .from("product_orders")
        .update({ status: "review", updated_at: new Date().toISOString() })
        .eq("id", orderId),
    );
  }
}

/**
 * Fixed-price orders: one Checkout session per payment (order fee or balance), checked by order_payment_event.
 * Also called before opening a new session, so a completed payment is recorded even if its webhook is late.
 */
export async function reconcilePaymentSession(sessionId: string, type = "checkout.session.completed") {
  const stripe = stripeClient();
  const s = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge"],
  });
  if (s.livemode !== ((process.env.STRIPE_ENVIRONMENT ?? "test") === "live"))
    throw Error("Environment mismatch");
  const amounts = checkoutAmounts(s);
  const paymentId = s.metadata?.payment_id;
  if (!amounts || !paymentId || s.client_reference_id !== paymentId)
    throw Error("Order payment mismatch");
  const pi = typeof s.payment_intent === "object" ? s.payment_intent : null;
  const charge =
    pi && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  const settled = checkoutSettled(s);
  // A late event can find the charge already refunded (after a cancellation): report the refund, not a dispute,
  // so the database keeps it as refunded.
  const state = charge?.disputed
    ? "disputed"
    : charge && charge.amount_refunded > 0
      ? "refunded"
      : settled
        ? "paid"
        : type === "checkout.session.async_payment_failed"
          ? "failed"
          : null;
  if (!state) return;
  const db = serviceClient();
  if (state === "paid" && (await strayAttempt(paymentId, s.id))) return;
  const result = await db.rpc("order_payment_event", {
    payload: {
      payment_id: paymentId,
      state,
      session_id: s.id,
      currency: s.currency,
      subtotal_minor: amounts.subtotal,
      paid_minor: amounts.paid,
      discount_minor: amounts.discount,
      promotion: amounts.promotion,
      payment_intent_id:
        (typeof s.payment_intent === "string" ? s.payment_intent : pi?.id) ??
        null,
      full: charge?.refunded ? "yes" : "no",
    },
  });
  if (result.error) throw Error("Order payment update failed");
}

/**
 * The card charge of the order form (a PaymentIntent bound to the payment, lib/orders/checkout.ts depositIntent): records it
 * once Stripe says it went through. Called after the customer pays, when the order opens, and by the webhook.
 * Returns whether it is paid.
 */
export async function reconcilePaymentIntent(intentId: string): Promise<boolean> {
  const intent = await stripeClient().paymentIntents.retrieve(intentId, { expand: ["latest_charge"] });
  if (intent.livemode !== ((process.env.STRIPE_ENVIRONMENT ?? "test") === "live")) throw Error("Environment mismatch");
  const paymentId = intent.metadata?.payment_id;
  if (intent.metadata?.integration !== "acquafy_order_payment" || !paymentId) throw Error("Order payment mismatch");
  if (intent.status !== "succeeded") return false;
  const charge = typeof intent.latest_charge === "object" ? intent.latest_charge : null;
  const state = charge?.disputed ? "disputed" : charge && charge.amount_refunded > 0 ? "refunded" : "paid";
  if (state === "paid" && (await strayAttempt(paymentId, intent.id))) return true;
  const result = await serviceClient().rpc("order_payment_event", {
    payload: {
      payment_id: paymentId,
      state,
      session_id: intent.id,
      currency: intent.currency,
      subtotal_minor: intent.amount,
      paid_minor: intent.amount_received,
      discount_minor: 0,
      promotion: null,
      payment_intent_id: intent.id,
      full: charge?.refunded ? "yes" : "no",
    },
  });
  if (result.error) throw Error("Order payment update failed");
  return true;
}

/**
 * Deposits charged by the order form and still open here: the browser closed before the answer. Run by the cron, so they
 * are recorded even when Stripe's webhook does not send payment_intent.succeeded.
 */
export async function reconcileOpenDeposits(limit = 20) {
  const since = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const open = await serviceClient().from("order_payments").select("checkout_id").eq("status", "open").like("checkout_id", "pi_%").gte("updated_at", since).order("updated_at", { ascending: false }).limit(limit);
  let paid = 0;
  for (const p of open.data ?? []) if (await reconcilePaymentIntent(p.checkout_id).catch(() => false)) paid++;
  return paid;
}

/**
 * A session or ParceladoUSA order that is no longer the one bound to the payment (the customer opened another one
 * or switched method) was paid anyway: the payment and the order go to staff review instead of being rejected.
 * Returns true when `ref` is such a replaced attempt of this payment.
 */
async function strayAttempt(paymentId: string, ref: string) {
  const db = serviceClient();
  const { data: pay, error } = await db.from("order_payments").select("checkout_id").eq("id", paymentId).single();
  if (error || !pay) throw Error("Order payment mismatch");
  if (pay.checkout_id === ref) return false;
  const stray = await db.rpc("order_payment_stray", { payload: { payment_id: paymentId, ref } });
  if (stray.error) throw Error("Order payment mismatch");
  return true;
}

/** Thrown when the public callback asks about the same ParceladoUSA order again within THROTTLE_SECONDS. */
export const CHECKED_RECENTLY = "Checked recently";
const THROTTLE_SECONDS = 10;

/**
 * Records the state of a ParceladoUSA order of a payment, read from ParceladoUSA (never from the callback):
 * approved = paid; aborted = failed; canceled = refunded once paid (failed before); open, pending and analysis
 * wait for the next callback. Returns the order's status and its payment page.
 * `throttle` (the public callback) checks each order at most once every THROTTLE_SECONDS, so the callback cannot
 * be used to flood ParceladoUSA's API; a throttled call throws CHECKED_RECENTLY (ParceladoUSA retries).
 */
export async function reconcileParcelado(paymentId: string, ref: string, { throttle = false } = {}) {
  const db = serviceClient();
  const { data: attempt } = await db.from("order_payment_attempts").select("payment_id,url").eq("ref", ref).maybeSingle();
  if (!attempt || attempt.payment_id !== paymentId) throw Error("Order payment mismatch");
  if (throttle) {
    const since = new Date(Date.now() - THROTTLE_SECONDS * 1000).toISOString();
    const claimed = await db
      .from("order_payment_attempts")
      .update({ checked_at: new Date().toISOString() })
      .eq("ref", ref)
      .or(`checked_at.is.null,checked_at.lt.${since}`)
      .select("ref");
    if (claimed.error) throw Error("Order payment update failed");
    if (!claimed.data?.length) throw Error(CHECKED_RECENTLY);
  }
  const { data: pay, error } = await db.from("order_payments").select("id,status,currency,amount_minor,checkout_id").eq("id", paymentId).single();
  if (error || !pay) throw Error("Order payment mismatch");
  const order = await getParceladoOrder(parceladoOrderId(ref));
  if ((order.amountMinor !== null && order.amountMinor !== pay.amount_minor) || (order.currency !== null && order.currency !== pay.currency))
    throw Error("Order payment mismatch");
  const state =
    order.status === "approved" || order.status === "delivered"
      ? "paid"
      : order.status === "aborted" || (order.status === "canceled" && ["open", "failed"].includes(pay.status))
        ? "failed"
        : order.status === "canceled"
          ? "refunded"
          : null;
  const checked = { status: order.status, url: (attempt.url as string | null) ?? null };
  if (!state) return checked;
  if (pay.checkout_id !== ref) {
    // A replaced order: only a payment on it matters.
    if (state === "paid") await strayAttempt(paymentId, ref);
    return checked;
  }
  const result = await db.rpc("order_payment_event", {
    payload: {
      payment_id: paymentId,
      state,
      session_id: ref,
      currency: pay.currency,
      subtotal_minor: pay.amount_minor,
      paid_minor: pay.amount_minor,
      discount_minor: 0,
      payment_intent_id: ref,
      full: "yes",
    },
  });
  if (result.error) throw Error("Order payment update failed");
  return checked;
}
