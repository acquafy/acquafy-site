import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
type Row = { id: string; order_id: string; kind: string; status: string; payment_intent_id: string | null };
const rows = vi.hoisted(() => ({ value: [] as Row[] }));
// Minimal order_payments table: update/select with equality filters.
const table = vi.hoisted(() => () => {
  const filters: [string, unknown][] = [];
  let patch: Record<string, unknown> | null = null;
  const q = {
    update: (p: Record<string, unknown>) => ((patch = p), q),
    select: () => q,
    eq: (k: string, v: unknown) => (filters.push([k, v]), q),
    then: (done: (r: unknown) => unknown) => {
      const hit = rows.value.filter((r) => filters.every(([k, v]) => r[k as keyof Row] === v));
      if (patch) hit.forEach((r) => Object.assign(r, patch));
      return Promise.resolve({ data: hit, error: null }).then(done);
    },
  };
  return q;
});
vi.mock("@/lib/enrollment/server", () => ({ stripeClient: () => ({}), serviceClient: () => ({ from: table }), publicOrigin: () => "https://acquafy.example" }));
import { settleCancelledPayments } from "@/lib/orders/checkout";
import { cancelNote } from "@/lib/orders/tasks";
import { deliveryFromForm } from "@/lib/orders/delivery";

describe("cancelled order", () => {
  const refund = vi.fn();
  beforeEach(() => void refund.mockReset().mockResolvedValue(undefined));
  it("never refunds the order deposit", async () => {
    rows.value = [{ id: "fee", order_id: "o", kind: "fee", status: "refunding", payment_intent_id: "pi_fee" }];
    expect(await settleCancelledPayments("o", refund)).toEqual({ refunded: false, manual: false });
    expect(refund).not.toHaveBeenCalled();
    expect(rows.value[0].status).toBe("paid");
  });
  it("refunds only the balance of a paid order, and leaves a failed refund to staff", async () => {
    const paid = () => [
      { id: "fee", order_id: "o", kind: "fee", status: "refunding", payment_intent_id: "pi_fee" },
      { id: "bal", order_id: "o", kind: "balance", status: "refunding", payment_intent_id: "pi_bal" },
      { id: "other", order_id: "x", kind: "balance", status: "refunding", payment_intent_id: "pi_x" },
    ];
    rows.value = paid();
    expect(await settleCancelledPayments("o", refund)).toEqual({ refunded: true, manual: false });
    expect(refund.mock.calls.map(([p]) => p.id)).toEqual(["bal"]);
    rows.value = paid();
    refund.mockRejectedValue(Error("card"));
    expect(await settleCancelledPayments("o", refund)).toEqual({ refunded: true, manual: true });
  });
  it("tells the customer before cancelling", () => {
    expect(cancelNote("awaiting_fee")).toContain("Nenhuma cobrança");
    for (const s of ["placed", "confirmed", "paid"]) expect(cancelNote(s)).toContain("não é reembolsável");
    expect(cancelNote("paid")).toContain("saldo pago volta");
  });
});

it("joins first and last name and keeps the company in the delivery", () => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ first_name: "Ana", last_name: "Souza", company: "Hotel Sol", phone_country: "BR", phone: "11 99999-9999", country_code: "BR", postal_code: "01310-100", street: "Av. Paulista", number: "1", city: "São Paulo", state: "SP" })) f.set(k, v);
  expect(deliveryFromForm(f)).toMatchObject({ delivery: { name: "Ana Souza", company: "Hotel Sol", address: expect.stringContaining("Hotel Sol, Av. Paulista, 1") } });
});
