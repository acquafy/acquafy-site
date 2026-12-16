"use server";
import { serverClient, context } from "@/lib/live/data";
import {
  publicOrigin,
  serviceClient,
  stripeClient,
} from "@/lib/enrollment/server";
import { usdToMinor } from "@/lib/enrollment/validation";
import { customerDestination } from "./destination";
import { expireCheckout, PARCELADO_OPEN, PAYMENT_IN_PROGRESS, parceladoCheckoutUrl, paymentCheckoutUrl, settleCancelledPayments } from "./checkout";
import { sendPendingNotifications } from "./notifications";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/lib/enrollment/types";
import { buyNow } from "@/lib/flags";
import { getI18n } from "@/lib/i18n-server";
export async function customerSignup(
  _state: ActionResult,
  f: FormData,
): Promise<ActionResult> {
  if (!(await buyNow()))
    return { error: "O cadastro de clientes não está disponível no momento." };
  const email = String(f.get("email") ?? "").trim(),
    password = String(f.get("password") ?? "");
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 12 ||
    password.length > 128 ||
    f.get("consent") !== "yes"
  )
    return {
      error:
        "Informe um e-mail válido, uma senha de 12 a 128 caracteres e aceite a política de privacidade.",
    };
  const db = await serverClient();
  const { error } = await db.auth.signUp({
    email,
    password,
    options: {
      data: { signup_kind: "customer", lang: (await getI18n()).lang },
      emailRedirectTo:
        publicOrigin() +
        "/app/auth/confirm?next=" +
        encodeURIComponent(customerDestination(String(f.get("next") ?? ""))),
    },
  });
  if (error)
    return {
      error:
        "Não foi possível enviar a confirmação agora. Tente novamente mais tarde ou entre com sua conta existente.",
    };
  return {
    success:
      "Confira seu e-mail e confirme o cadastro para acessar sua conta. Se já possui conta, entre com seu e-mail e senha.",
  };
}
export async function orderAction(
  _state: ActionResult,
  f: FormData,
): Promise<ActionResult> {
  const ctx = await context(),
    action = String(f.get("action") ?? "");
  // New orders stop with the flag; quotes, acceptance and payment of orders already placed keep working.
  if (action === "request" && !(await buyNow()))
    return { error: "Novos pedidos não estão disponíveis no momento." };
  const payload = Object.fromEntries(
    [...f.entries()].filter(
      (x): x is [string, string] => typeof x[1] === "string",
    ),
  ) as Record<string, unknown>;
  try {
    if (action === "pay") {
      // Order fee (retry) or balance of a fixed-price order, paid by its owner.
      const pay = await ctx.db.from("order_payments").select("*").eq("id", String(f.get("payment_id"))).single();
      if (pay.error || !pay.data) throw Error();
      const { data: o, error } = await ctx.db.from("product_orders").select("*").eq("id", pay.data.order_id).single();
      if (
        error ||
        !o ||
        o.user_id !== ctx.user.id ||
        o.status !== (pay.data.kind === "fee" ? "awaiting_fee" : "confirmed") ||
        !ctx.accounts.some((a) => a.id === o.account_id && a.status === "active")
      )
        throw Error();
      let url: string | null;
      try {
        // ParceladoUSA (installments) for the balance of a BRL order; Stripe (card) otherwise.
        url = f.get("method") === "parcelado" ? await parceladoCheckoutUrl(pay.data, parceladoCustomer(o.delivery ?? {}, ctx.user.email ?? "")) : await paymentCheckoutUrl(pay.data);
      } catch (e) {
        if (e instanceof Error && e.message === PAYMENT_IN_PROGRESS)
          return { error: "Seu pagamento parcelado está em análise na ParceladoUSA. Aguarde a resposta antes de pagar de outra forma." };
        if (e instanceof Error && e.message === PARCELADO_OPEN)
          return { error: "Você tem um pagamento parcelado aberto na ParceladoUSA. Conclua ou cancele o pagamento lá, ou escolha “Parcelado em reais” para voltar a ele." };
        throw e;
      }
      if (url) redirect(url);
      // The previous Checkout was already completed: it was recorded now instead of charging again.
      revalidatePath("/orders");
      return { success: "Este pagamento já foi feito e está sendo confirmado. Atualize a página em instantes." };
    }
    if (action === "cancel") {
      const { data: o } = await ctx.db.from("product_orders").select("id,flow,lease_id").eq("id", String(f.get("order_id"))).single();
      if (o?.flow === "fixed") {
        // Close unpaid sessions first (order fee, balance, or the lease's first month) so they cannot be paid after the cancellation.
        const open = await ctx.db.from("order_payments").select("checkout_id").eq("order_id", o.id).eq("status", "open");
        for (const p of open.data ?? []) await expireCheckout(p.checkout_id);
        if (o.lease_id) {
          const lease = await ctx.db.from("customer_leases").select("checkout_id").eq("id", o.lease_id).single();
          await expireCheckout(lease.data?.checkout_id ?? null);
        }
        const cancelled = await ctx.db.rpc("order_command", { action: "cancel", payload: { order_id: o.id } });
        if (cancelled.error) throw Error();
        after(() => sendPendingNotifications().catch(() => undefined));
        revalidatePath("/orders");
        const { refunded, manual } = await settleCancelledPayments(o.id);
        if (manual) return { success: "Pedido cancelado. O reembolso do saldo será concluído pela nossa equipe." };
        return { success: refunded ? "Pedido cancelado. O reembolso do saldo foi solicitado ao cartão usado." : "Pedido cancelado." };
      }
    }
    if (action === "request") {
      const items = JSON.parse(String(f.get("items") ?? "[]"));
      if (!Array.isArray(items) || items.length > 30) throw Error();
      payload.items = items;
      payload.delivery = {
        name: String(f.get("name") ?? "").trim(),
        address: String(f.get("address") ?? "").trim(),
        phone: String(f.get("phone") ?? "").trim(),
      };
    } else if (action === "quote") {
      const amount = usdToMinor(String(f.get("price") ?? ""));
      if (amount === null) throw Error();
      payload.total_minor = amount;
    }
    if (action === "checkout") {
      const { data: o, error } = await ctx.db
        .from("product_orders")
        .select("*")
        .eq("id", String(f.get("order_id")))
        .single();
      if (
        error ||
        !o ||
        o.user_id !== ctx.user.id ||
        o.kind !== "purchase" ||
        o.status !== "accepted" ||
        !ctx.accounts.some(
          (a) => a.id === o.account_id && a.status === "active",
        )
      )
        throw Error();
      const stripe = stripeClient();
      let session = o.checkout_id
        ? await stripe.checkout.sessions.retrieve(o.checkout_id)
        : null;
      if (session?.status === "expired" || o.checkout_failed) session = null;
      if (!session)
        session = await stripe.checkout.sessions.create(
          {
            mode: "payment",
            integration_identifier: "acquafy_orders_qmvtlxpa",
            allow_promotion_codes: true,
            client_reference_id: o.id,
            metadata: { integration: "acquafy_order", order_id: o.id },
            payment_intent_data: {
              metadata: { integration: "acquafy_order", order_id: o.id },
            },
            line_items: [
              {
                quantity: 1,
                price_data: {
                  currency: "usd",
                  unit_amount: o.total_minor,
                  product_data: { name: "Acquafy · Pedido " + o.id },
                },
              },
            ],
            success_url: publicOrigin() + "/app/orders",
            cancel_url: publicOrigin() + "/app/orders",
          },
          {
            idempotencyKey:
              "product-order-promo-" +
              o.id +
              "-" +
              (o.checkout_id ?? "initial"),
          },
        );
      const result = await serviceClient()
        .from("product_orders")
        .update({ checkout_id: session.id, checkout_failed: false })
        .eq("id", o.id)
        .eq("status", "accepted");
      if (result.error) throw Error();
      if (session.url) redirect(session.url);
      return { success: "Aguardando confirmação do pagamento." };
    }
    const result = await ctx.db.rpc("order_command", { action, payload });
    if (result.error) throw Error();
    after(() => sendPendingNotifications().catch(() => undefined));
    revalidatePath("/orders");
    if (action === "request") redirect("/orders");
    return { success: "Alteração registrada." };
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    return {
      error:
        "Não foi possível concluir. Confira os dados, as permissões e o estado do pedido.",
    };
  }
}

/** Customer data ParceladoUSA asks for, from the order's delivery (phone without the country code for Brazil). */
function parceladoCustomer(d: Record<string, string>, email: string) {
  const phone = String(d.phone ?? "");
  return {
    name: String(d.name ?? ""),
    email,
    phone: phone.startsWith("+55") ? phone.slice(3) : phone.replace(/^\+/, ""),
    postal_code: String(d.postal_code ?? ""),
    address: String(d.street ?? d.address ?? ""),
    number: String(d.number ?? ""),
    city: String(d.city ?? ""),
    state: String(d.state ?? ""),
  };
}
