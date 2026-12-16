import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const stripe = vi.hoisted(() => ({ retrieve: vi.fn(), create: vi.fn(), cancel: vi.fn(), session: vi.fn() }));
const db = vi.hoisted(() => ({ rpc: vi.fn(), bound: "pi_1" as string | null, attempt: true }));
vi.mock("@/lib/enrollment/server", () => ({
  stripeClient: () => ({ paymentIntents: stripe, checkout: { sessions: { create: stripe.session } } }),
  serviceClient: () => ({
    rpc: db.rpc,
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { checkout_id: db.bound }, error: null }),
          maybeSingle: async () => ({ data: table === "order_payment_attempts" && db.attempt ? { ref: "pi_1" } : null, error: null }),
        }),
      }),
    }),
  }),
  publicOrigin: () => "https://acquafy.example",
}));
import { depositIntent, paymentCheckoutUrl, publishableKey } from "@/lib/orders/checkout";
import { processOrderEvent, reconcilePaymentIntent } from "@/lib/orders/payments";
import { addressMissing, deliveryFromZip } from "@/lib/orders/delivery";
import { phoneOf } from "@/lib/orders/address-formats";
import { tidyZip, zipComplete } from "@/lib/orders/zip";
import { ORDER_COPY } from "@/lib/orders/form-copy";
import type Stripe from "stripe";

const payment = { id: "pay_1", order_id: "ord_1", kind: "fee" as const, currency: "brl", amount_minor: 12500, status: "open", checkout_id: null as string | null };
const intent = (extra: Record<string, unknown> = {}) => ({
  id: "pi_1", livemode: false, status: "succeeded", amount: 12500, amount_received: 12500, currency: "brl",
  metadata: { integration: "acquafy_order_payment", payment_id: "pay_1" },
  latest_charge: { amount_refunded: 0, disputed: false, refunded: false }, ...extra,
});
const event = { type: "payment_intent.succeeded", livemode: false, data: { object: { id: "pi_1", metadata: { integration: "acquafy_order_payment" } } } } as unknown as Stripe.Event;

describe("deposit paid inside the order form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("STRIPE_ENVIRONMENT", "test");
    db.rpc.mockResolvedValue({ error: null });
    Object.assign(db, { bound: "pi_1", attempt: true });
  });
  it("charges the stored deposit and binds the charge to the payment", async () => {
    stripe.create.mockResolvedValue({ id: "pi_1", client_secret: "secret" });
    await expect(depositIntent(payment)).resolves.toBe("secret");
    expect(stripe.create.mock.calls[0][0]).toMatchObject({ amount: 12500, currency: "brl", metadata: { payment_id: "pay_1" } });
    expect(db.rpc).toHaveBeenCalledWith("order_payment_bind", { payload: { payment_id: "pay_1", session_id: "pi_1", previous_session_id: "" } });
  });
  it("gives no secret when the charge cannot be bound, or when the payment already has one", async () => {
    stripe.create.mockResolvedValue({ id: "pi_1", client_secret: "secret" });
    db.rpc.mockResolvedValue({ error: {} });
    await expect(depositIntent(payment)).rejects.toThrow();
    await expect(depositIntent({ ...payment, checkout_id: "cs_1" })).rejects.toThrow();
  });
  it("records it only once Stripe says it went through", async () => {
    stripe.retrieve.mockResolvedValue(intent({ status: "requires_action" }));
    await expect(reconcilePaymentIntent("pi_1")).resolves.toBe(false);
    expect(db.rpc).not.toHaveBeenCalled();
    stripe.retrieve.mockResolvedValue(intent());
    await processOrderEvent(event);
    expect(db.rpc).toHaveBeenCalledWith("order_payment_event", { payload: expect.objectContaining({ state: "paid", session_id: "pi_1", subtotal_minor: 12500, paid_minor: 12500, payment_intent_id: "pi_1" }) });
  });
  it("leaves the charge of a Stripe page to its own event", async () => {
    db.attempt = false;
    await processOrderEvent(event);
    expect(stripe.retrieve).not.toHaveBeenCalled();
  });
  it("sends a charge that was replaced to staff review", async () => {
    db.bound = "cs_2";
    stripe.retrieve.mockResolvedValue(intent());
    await reconcilePaymentIntent("pi_1");
    expect(db.rpc).toHaveBeenCalledWith("order_payment_stray", { payload: { payment_id: "pay_1", ref: "pi_1" } });
  });
  it("never opens the Stripe page over a paid charge, and closes an unpaid one first", async () => {
    stripe.retrieve.mockResolvedValue(intent());
    await expect(paymentCheckoutUrl({ ...payment, checkout_id: "pi_1" })).resolves.toBeNull();
    expect(stripe.session).not.toHaveBeenCalled();
    stripe.retrieve.mockResolvedValue(intent({ status: "requires_payment_method" }));
    stripe.session.mockResolvedValue({ id: "cs_new", url: "https://stripe.example" });
    await expect(paymentCheckoutUrl({ ...payment, checkout_id: "pi_1" })).resolves.toBe("https://stripe.example");
    expect(stripe.cancel).toHaveBeenCalledWith("pi_1");
  });
  it("shows card fields only with a key of the current mode", () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "x");
    vi.stubEnv("STRIPE_PUBLISHABLE_KEY", "pk_live_x");
    expect(publishableKey()).toBeNull();
    vi.stubEnv("STRIPE_PUBLISHABLE_KEY", "pk_test_x");
    expect(publishableKey()).toBe("pk_test_x");
    // The previous website's variable only counts for the same Stripe account as the secret key.
    vi.stubEnv("STRIPE_PUBLISHABLE_KEY", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_51AAAAAAAAAAAAAAsecret");
    vi.stubEnv("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", "pk_test_51BBBBBBBBBBBBBBpublic");
    expect(publishableKey()).toBeNull();
    vi.stubEnv("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", "pk_test_51AAAAAAAAAAAAAApublic");
    expect(publishableKey()).toBe("pk_test_51AAAAAAAAAAAAAApublic");
  });
});

describe("delivery from the postal code", () => {
  const zip = { name: "Ana Teste", phone: "+5511999990000", iso: "BR", postal_code: "01310100", street: "Avenida Paulista", district: "Bela Vista", city: "São Paulo", state: "SP" };
  it("stores what the code gives and asks for the rest later", () => {
    const r = deliveryFromZip(zip);
    if ("error" in r) throw Error(r.error);
    expect(r.delivery).toMatchObject({ country_code: "BR", postal_code: "01310-100", state: "SP" });
    expect(addressMissing(r.delivery)).toBe(true);
    expect(addressMissing({ ...r.delivery, number: "1000" })).toBe(false);
    expect(deliveryFromZip({ ...zip, postal_code: "1" })).toEqual({ error: "postal" });
  });
  it("reads the code by the website's language, with Brazil and the US in any of them", () => {
    expect(tidyZip("pt", "01310100")).toBe("01310-100");
    expect(tidyZip("en", "01310100")).toBe("01310-100");
    for (const [lang, code] of [["en", "33101"], ["pt", "33101"], ["pt-pt", "1000-001"], ["en-gb", "SW1A 1AA"], ["ja", "100-0001"]]) expect(zipComplete(lang, code)).toBe(true);
    expect(zipComplete("pt", "0131")).toBe(false);
  });
  it("turns the typed phone into the international form", () => {
    expect(phoneOf("BR", "(11) 99999-0000")).toBe("+5511999990000");
    expect(phoneOf("GB", "07400 123456")).toBe("+447400123456");
    expect(phoneOf("US", "123")).toBeNull();
  });
  it("has every text in the 16 languages", () => {
    const keys = Object.keys(ORDER_COPY.pt).sort();
    expect(Object.keys(ORDER_COPY)).toHaveLength(16);
    for (const copy of Object.values(ORDER_COPY)) {
      expect(Object.keys(copy).sort()).toEqual(keys);
      expect(Object.values(copy).every((v) => v.length > 0)).toBe(true);
    }
  });
});
