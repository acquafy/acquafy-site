// Stripe.js, loaded from Stripe (their rule: never bundled or copied). Only what the order form uses is typed here.
export type StripeElement = { mount(el: HTMLElement): void; destroy(): void; on(event: "change", fn: (e: { complete: boolean }) => void): void };
type Intent = { status: string };
export type Stripe = {
  elements(options: { locale: string }): { create(type: string, options: Record<string, unknown>): StripeElement };
  confirmCardPayment(
    secret: string,
    data: { payment_method: { card: StripeElement; billing_details: Record<string, unknown> } },
  ): Promise<{ error?: { type: string; message?: string; payment_intent?: Intent }; paymentIntent?: Intent }>;
};

let loading: Promise<Stripe> | null = null;

export function loadStripe(key: string): Promise<Stripe> {
  loading ??= new Promise<Stripe>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.onload = () => resolve((window as unknown as { Stripe: (key: string) => Stripe }).Stripe(key));
    script.onerror = () => {
      loading = null;
      reject(Error("Stripe.js unavailable"));
    };
    document.head.append(script);
  });
  return loading;
}
