"use client";
import { useEffect, useRef } from "react";
import { loadStripe, type Stripe, type StripeElement } from "@/lib/orders/stripe-js";

const LOCALE: Record<string, string> = { pt: "pt-BR", "pt-pt": "pt" };
const STYLE = {
  base: { fontSize: "15px", lineHeight: "20px", color: "#0b1d4a", fontFamily: "Arial, sans-serif", "::placeholder": { color: "#5b6685" } },
  invalid: { color: "#b42318" },
};

/** Stripe's card number, expiry date and security code, mounted in the order form's own boxes; `pay` confirms the charge. */
export function useOrderCard(key: string | null, lang: string) {
  const number = useRef<HTMLDivElement>(null);
  const expiry = useRef<HTMLDivElement>(null);
  const cvc = useRef<HTMLDivElement>(null);
  const live = useRef<{ stripe: Stripe; number: StripeElement } | null>(null);
  const done = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (!key) return;
    let gone = false;
    const mounted: StripeElement[] = [];
    loadStripe(key)
      .then((stripe) => {
        if (gone) return;
        const elements = stripe.elements({ locale: LOCALE[lang] ?? lang });
        for (const [type, box] of [["cardNumber", number], ["cardExpiry", expiry], ["cardCvc", cvc]] as const) {
          if (!box.current) return;
          const element = elements.create(type, { style: STYLE, ...(type === "cardExpiry" ? {} : { placeholder: "" }) });
          element.on("change", (e) => {
            done.current[type] = e.complete;
          });
          element.mount(box.current);
          mounted.push(element);
        }
        live.current = { stripe, number: mounted[0] };
      })
      .catch(() => undefined);
    return () => {
      gone = true;
      live.current = null;
      done.current = {};
      mounted.forEach((m) => m.destroy());
    };
  }, [key, lang]);

  return {
    number,
    expiry,
    cvc,
    complete: () => !!live.current && ["cardNumber", "cardExpiry", "cardCvc"].every((k) => done.current[k]),
    pay: async (secret: string, billing: Record<string, unknown>): Promise<{ ok: boolean; message?: string }> => {
      if (!live.current) return { ok: false };
      const { error, paymentIntent } = await live.current.stripe.confirmCardPayment(secret, { payment_method: { card: live.current.number, billing_details: billing } });
      // Paid already (a second press after a lost answer) counts as paid.
      if (error?.payment_intent?.status === "succeeded") return { ok: true };
      if (error) return { ok: false, message: ["card_error", "validation_error"].includes(error.type) ? error.message : undefined };
      return { ok: ["succeeded", "processing"].includes(paymentIntent?.status ?? "") };
    },
  };
}
