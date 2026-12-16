import { expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const m = vi.hoisted(() => ({ rpc: vi.fn(), retrieve: vi.fn() }));
vi.mock("@/lib/enrollment/server", () => {
  const chain: Record<string, unknown> = {};
  for (const k of ["select", "eq", "like", "gte", "order"]) chain[k] = () => chain;
  chain.limit = async () => ({ data: [{ checkout_id: "pi_paid" }, { checkout_id: "pi_waiting" }], error: null });
  chain.single = async () => ({ data: { checkout_id: "pi_paid" }, error: null });
  return { serviceClient: () => ({ from: () => chain, rpc: m.rpc }), stripeClient: () => ({ paymentIntents: { retrieve: m.retrieve } }) };
});
import { reconcileOpenDeposits } from "@/lib/orders/payments";

it("records the deposits Stripe charged and leaves the unpaid ones open", async () => {
  m.rpc.mockResolvedValue({ data: null, error: null });
  m.retrieve.mockImplementation(async (id: string) => ({
    id, livemode: false, status: id === "pi_paid" ? "succeeded" : "requires_payment_method", currency: "usd", amount: 10000, amount_received: 10000,
    latest_charge: null, metadata: { integration: "acquafy_order_payment", payment_id: "fee" },
  }));
  expect(await reconcileOpenDeposits()).toBe(1);
  expect(m.rpc).toHaveBeenCalledTimes(1);
  expect(m.rpc.mock.calls[0][1].payload).toMatchObject({ payment_id: "fee", state: "paid", session_id: "pi_paid", paid_minor: 10000 });
});
