import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const db = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/flags", () => ({ buyNow: async () => true }));
vi.mock("@/lib/live/data", () => ({
  serverClient: async () => {
    const chain = { select: () => chain, eq: () => chain, single: async () => ({ data: { id: "fee" }, error: null }) };
    return { auth: { getUser: async () => ({ data: { user: { email_confirmed_at: "2026-12-01" } } }) }, rpc: db.rpc, from: () => chain };
  },
}));
vi.mock("@/lib/orders/checkout", () => ({ depositIntent: async () => "secret", isIntentRef: () => false, paymentCheckoutUrl: async () => null }));
vi.mock("@/lib/orders/notifications", () => ({ sendPendingNotifications: async () => undefined }));
vi.mock("@/lib/orders/payments", () => ({ reconcilePaymentIntent: async () => false }));
import { placeOrder } from "@/lib/orders/place";

const input = {
  kind: "purchase" as const,
  currency: "usd" as const,
  items: [{ product: "neo-up", quantity: 1 }],
  delivery: { name: "Ana Teste", phone: "+4915112345678", iso: "BR", postal_code: "01310-100" },
  pay: "card" as const,
};

describe("language of the order", () => {
  it("is saved with the delivery, for the order e-mails", async () => {
    db.rpc.mockResolvedValue({ data: "order-1", error: null });
    expect(await placeOrder({ ...input, lang: "de" })).toEqual({ orderId: "order-1", secret: "secret" });
    expect(db.rpc.mock.calls[0][1].payload.delivery).toMatchObject({ name: "Ana Teste", lang: "de" });
  });
  it("ignores a language the website does not have", async () => {
    db.rpc.mockReset().mockResolvedValue({ data: "order-2", error: null });
    await placeOrder({ ...input, lang: "xx" });
    expect(db.rpc.mock.calls[0][1].payload.delivery).not.toHaveProperty("lang");
  });
});
