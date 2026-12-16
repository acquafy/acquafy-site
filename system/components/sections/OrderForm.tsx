"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { useOrderCard } from "@/components/sections/useOrderCard";
import { sendOrderCode, verifyOrderCode, type AccountError } from "@/lib/orders/account";
import { DIAL, phoneOf } from "@/lib/orders/address-formats";
import { HOME_COUNTRY, ORDER_COPY } from "@/lib/orders/form-copy";
import { confirmDeposit, placeOrder, type PlaceInput } from "@/lib/orders/place";
import { findZip, tidyZip, zipComplete, zipMayGrow, zipPlace, type ZipAddress } from "@/lib/orders/zip";

const FIELDS = ["first", "last", "email", "emailConfirm", "phone", "nameOnCard", "card", "billingZip", "deliveryZip", "code"] as const;
type Field = (typeof FIELDS)[number];
type Errors = Partial<Record<Field, string>>;
type Order = Pick<PlaceInput, "kind" | "currency" | "items">;

const box =
  "h-12 w-full rounded-[10px] bg-[#e9eef7] px-4 text-[15px] text-ink outline-none transition-shadow placeholder:text-[#5b6685] focus:shadow-[inset_0_0_0_2px_var(--color-brand)] aria-[invalid=true]:shadow-[inset_0_0_0_2px_#d92d20]";
const link = "text-ink underline underline-offset-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const PHONE_HINT: Record<string, string> = { BR: "(11) 99999-9999", US: "(201) 555-0123" };

/**
 * The order form, with Tesla's structure: account details, card, delivery ZIP, what is due today and one button.
 * The button sends the 6-digit e-mail code (our accounts have no password), shows its field right above itself, then places
 * the order and charges the deposit. Card fields are Stripe's own (Elements): the numbers never reach our servers.
 * Without a Stripe publishable key, or with Google Pay (`gpay`), the payment happens on Stripe's page instead.
 */
export function OrderForm({
  lang,
  order,
  fee,
  next,
  account,
  publishableKey,
  gpay,
}: {
  lang: string;
  order: Order;
  fee: string;
  next: string;
  /** Signed-in customer: the account fields start filled and the e-mail is already confirmed. */
  account: { email: string; first_name: string; last_name: string; phone: string } | null;
  publishableKey: string | null;
  gpay: boolean;
}) {
  const t = ORDER_COPY[lang]!;
  const [signedIn] = useState(account); // as the form opened: signing in midway must not change the fields
  const signed = useRef(!!account);
  const [v, setV] = useState({
    first: account?.first_name ?? "",
    last: account?.last_name ?? "",
    email: account?.email ?? "",
    emailConfirm: account?.email ?? "",
    phone: account?.phone ?? "",
    nameOnCard: "",
    billingZip: "",
    deliveryZip: "",
    code: "",
  });
  const [dial, setDial] = useState(HOME_COUNTRY[lang] ?? "US");
  const [address, setAddress] = useState<ZipAddress | null>(null);
  const [codeStep, setCodeStep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const placed = useRef<{ key: string; orderId: string; secret: string } | null>(null);
  const payOnPage = gpay || !publishableKey;
  const card = useOrderCard(payOnPage ? null : publishableKey, lang);

  const set = (name: keyof typeof v, value: string) => {
    setV((s) => ({ ...s, [name]: value }));
    setBad((b) => ({ ...b, [name]: undefined }));
    // Another e-mail needs its own code.
    if (codeStep && (name === "email" || name === "emailConfirm")) setCodeStep(false);
  };

  const lookup = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const setZip = (raw: string) => {
    const value = tidyZip(lang, raw);
    const id = ++lookup.current;
    clearTimeout(timer.current);
    set("deliveryZip", value);
    setAddress(null);
    if (!zipComplete(lang, value)) return;
    timer.current = setTimeout(async () => {
      const found = await findZip(lang, value);
      if (id !== lookup.current) return;
      if (found.error === "missing") return setBad((b) => ({ ...b, deliveryZip: t.errZip }));
      setAddress(found.address);
    }, zipMayGrow(lang, value) ? 900 : 0);
  };

  // Inside the product page the delivery ZIP was already typed above the prices: it fills this one.
  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== "acquafy-order-address") return;
      const found = e.data.address as ZipAddress;
      lookup.current++;
      setAddress(found);
      setV((s) => ({ ...s, deliveryZip: found.postal_code }));
      setBad((b) => ({ ...b, deliveryZip: undefined }));
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "acquafy-order-address-request" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const stop = (errors: Errors, message = "") => {
    setBad(errors);
    setFailure(message);
    setBusy(false);
    const first = FIELDS.find((k) => errors[k]);
    const row = first && form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    if (!row) return;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    row.querySelector<HTMLElement>("input")?.focus({ preventScroll: true });
  };
  const accountError = (error: AccountError) => {
    const fields: Partial<Record<AccountError, Errors>> = {
      name: { first: t.errName },
      email: { email: t.errEmail },
      email_confirm: { emailConfirm: t.errEmailConfirm },
      phone: { phone: t.errPhone },
      code: { code: t.errCode },
    };
    stop(fields[error] ?? {}, fields[error] ? "" : error === "send" ? t.errSend : t.errOrder);
  };

  const check = (phone: string | null): Errors => {
    const e: Errors = {};
    const email = v.email.trim().toLowerCase();
    if (!v.first.trim()) e.first = t.errName;
    if (!v.last.trim()) e.last = t.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = t.errEmail;
    else if (v.emailConfirm.trim().toLowerCase() !== email) e.emailConfirm = t.errEmailConfirm;
    if (!phone) e.phone = t.errPhone;
    if (!payOnPage) {
      if (!v.nameOnCard.trim()) e.nameOnCard = t.errCard;
      if (!card.complete()) e.card = t.errCard;
      if (v.billingZip.trim().length < 3) e.billingZip = t.errZip;
    }
    if (!zipComplete(lang, v.deliveryZip) || bad.deliveryZip) e.deliveryZip = t.errZip;
    if (codeStep && v.code.replace(/\D/g, "").length !== 6) e.code = t.errCode;
    return e;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const phone = phoneOf(dial, v.phone);
    const errors = check(phone);
    if (!phone || Object.keys(errors).length) return stop(errors);
    const email = v.email.trim().toLowerCase();
    const leave = (url: string) => (window.top ?? window).location.assign(url);

    setBad({});
    setFailure("");
    setBusy(true);
    try {
      const details = { first_name: v.first, last_name: v.last, phone };
      if (!signed.current) {
        if (!codeStep) {
          const sent = await sendOrderCode({ ...details, email, email_confirm: v.emailConfirm, next });
          if (sent.error) return accountError(sent.error);
          setV((s) => ({ ...s, code: "" }));
          setCodeStep(true);
          return setBusy(false);
        }
        const checked = await verifyOrderCode({ ...details, email, code: v.code });
        if (checked.error) return accountError(checked.error);
        signed.current = true;
        setCodeStep(false);
      }
      const to = address ?? (await findZip(lang, v.deliveryZip)).address;
      const { country, ...place } = to;
      const input: PlaceInput = {
        ...order,
        delivery: { ...place, iso: country, name: `${v.first.trim()} ${v.last.trim()}`, phone },
        pay: payOnPage ? "page" : "card",
      };
      // A declined card tries again on the same order; changing the product or the address makes another one.
      const key = JSON.stringify(input);
      if (placed.current?.key !== key) {
        const result = await placeOrder(input);
        if ("error" in result) {
          if (result.error === "signin") signed.current = false;
          return result.error === "postal" ? stop({ deliveryZip: t.errZip }) : stop({}, t.errOrder);
        }
        if (result.url) return leave(result.url);
        if (!result.secret) return stop({}, t.errOrder);
        placed.current = { key, orderId: result.orderId, secret: result.secret };
      }
      const { orderId, secret } = placed.current;
      const paid = await card.pay(secret, { name: v.nameOnCard.trim(), email, phone, address: { postal_code: v.billingZip.trim() } });
      if (!paid.ok) return stop({}, paid.message || t.errPay);
      await confirmDeposit(orderId).catch(() => undefined);
      leave(`/app/pedidos/${orderId}`);
    } catch {
      stop({}, t.errOrder);
    }
  };

  const input = (name: "first" | "last" | "email" | "emailConfirm" | "nameOnCard" | "billingZip" | "code", label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <Row name={name} label={label} hint={hint} error={bad[name]}>
      {(a) => <input {...a} value={v[name]} onChange={(e) => set(name, e.target.value)} className={box} {...props} />}
    </Row>
  );
  const filled = [v.first, v.last, v.email, v.emailConfirm, v.phone, v.deliveryZip, ...(payOnPage ? [] : [v.nameOnCard, v.billingZip]), ...(codeStep ? [v.code] : [])].every(Boolean);

  return (
    <form ref={form} onSubmit={submit} noValidate lang={lang} dir={lang === "he" ? "rtl" : undefined} aria-label={t.account} className="grid gap-5 pb-2">
      <h2 className="pt-2 text-center text-[24px] leading-tight font-extrabold text-ink">{t.account}</h2>
      {signedIn && <p className="text-[14px] [overflow-wrap:anywhere] text-ink-soft">{t.signedIn.replace("{email}", signedIn.email)}</p>}
      {input("first", t.first, { autoComplete: "given-name", maxLength: 80 })}
      {input("last", t.last, { autoComplete: "family-name", maxLength: 80 })}
      {!signedIn && input("email", t.email, { type: "email", autoComplete: "email", maxLength: 254 }, t.emailHint)}
      {!signedIn && input("emailConfirm", t.emailConfirm, { type: "email", autoComplete: "off", maxLength: 254 })}
      <Row name="phone" label={t.phone} error={bad.phone}>
        {(a) => (
          <div className="relative" dir="ltr">
            <input {...a} type="tel" autoComplete="tel-national" maxLength={22} value={v.phone} onChange={(e) => set("phone", e.target.value)} placeholder={PHONE_HINT[dial]} className={box + " pl-[112px]"} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 flex items-center gap-1 text-[15px] font-semibold whitespace-nowrap text-ink">
              {dial} +{DIAL[dial]} <ChevronDown className="size-4" />
            </span>
            <select aria-label={t.phone} value={dial} onChange={(e) => setDial(e.target.value)} className="absolute inset-y-0 left-0 w-[106px] cursor-pointer opacity-0">
              {Object.entries(DIAL).map(([iso, code]) => (
                <option key={iso} value={iso}>
                  {iso} +{code}
                </option>
              ))}
            </select>
          </div>
        )}
      </Row>
      <p className="text-[14px] leading-[1.55] text-ink-soft">{t.contact}</p>

      {!payOnPage && (
        <>
          <h3 className="pt-2 text-[18px] font-extrabold text-ink">{t.card}</h3>
          {input("nameOnCard", t.nameOnCard, { autoComplete: "cc-name", maxLength: 120 })}
          <Row name="card" label={t.cardNumber} error={bad.card}>
            {() => <div ref={card.number} className={box + " py-[14px]"} />}
          </Row>
          <Row label={t.expiry}>{() => <div ref={card.expiry} className={box + " py-[14px]"} />}</Row>
          <Row label={t.cvc}>{() => <div ref={card.cvc} className={box + " py-[14px]"} />}</Row>
          {input("billingZip", t.billingZip, { autoComplete: "billing postal-code", maxLength: 12 })}
        </>
      )}
      <Row name="deliveryZip" label={t.deliveryZip} error={bad.deliveryZip} hint={zipPlace(address) || undefined}>
        {(a) => <input {...a} value={v.deliveryZip} onChange={(e) => setZip(e.target.value)} placeholder={t.enterZip} autoComplete="shipping postal-code" maxLength={10} className={box} />}
      </Row>

      <div className="pt-3">
        <p className="flex items-baseline justify-between gap-4 text-[20px] font-extrabold text-ink">
          {t.dueToday}
          <span className="tabular whitespace-nowrap">{fee}</span>
        </p>
        <p className="mt-1 text-[14px] leading-[20px] text-ink-soft">{t.deposit}</p>
      </div>
      <div className="grid gap-3 text-[14px] leading-[1.55] text-ink-soft">
        {/* Ordering is the acceptance: the sentence sits right above the button. Website pages, outside the portal basePath. */}
        <p>
          {t.agree[0]}
          <a className={link} href="/termos-de-uso" target="_blank" rel="noreferrer">
            {t.agree[1]}
          </a>
          {t.agree[2]}
          <a className={link} href="/politicas-privacidade" target="_blank" rel="noreferrer">
            {t.agree[3]}
          </a>
          {t.agree[4]}
        </p>
        <details>
          <summary className={link + " w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden"}>{t.more}</summary>
          <p className="mt-2">
            {order.kind === "lease" ? t.aboutLease : t.aboutPurchase} {payOnPage && t.securePage}
          </p>
        </details>
      </div>
      {codeStep && (
        <div className="grid gap-3" aria-live="polite">
          <p className="text-[14px] leading-[1.55] [overflow-wrap:anywhere] text-ink">{t.codeSent.replace("{email}", v.email.trim())}</p>
          {input("code", t.codeLabel, { inputMode: "numeric", autoComplete: "one-time-code", maxLength: 7, autoFocus: true })}
        </div>
      )}
      {failure && (
        <p role="alert" className="text-[14px] leading-[20px] font-semibold text-[#b42318]">
          {failure}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy || undefined}
        className={`flex h-12 w-full items-center justify-center gap-2 rounded-[10px] text-[16px] font-bold text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${gpay ? "bg-black" : "bg-brand"} ${filled ? "hover:opacity-90" : "opacity-45"}`}
      >
        {busy ? (
          <>
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> {t.processing}
          </>
        ) : codeStep ? (
          t.codeConfirm
        ) : gpay ? (
          <>
            {t.orderWith}
            <span className="flex items-center gap-1">
              <GoogleG /> Pay
            </span>
          </>
        ) : (
          t.order
        )}
      </button>
    </form>
  );
}

type Attributes = { id?: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** Label above a full-width field, with its hint or error below. */
function Row({ name, label, hint, error, children }: { name?: Field; label: string; hint?: string; error?: string; children: (a: Attributes) => ReactNode }) {
  const id = name && `pedido-${name}`;
  const note = error || hint;
  const text = "text-[14px] font-bold text-ink";
  return (
    <div data-field={name} className="grid gap-2">
      {name && name !== "card" ? (
        <label htmlFor={id} className={text}>
          {label}
        </label>
      ) : (
        <span className={text}>{label}</span>
      )}
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": note && id ? `${id}-nota` : undefined })}
      {note && (
        <p id={id && `${id}-nota`} className={`text-[14px] leading-[20px] ${error ? "text-[#b42318]" : "text-ink-soft"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

/** logos:google-icon (Iconify). */
function GoogleG() {
  return (
    <svg viewBox="0 0 256 262" className="size-[18px]" aria-label="Google" role="img">
      <path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" />
      <path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" />
      <path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z" />
      <path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" />
    </svg>
  );
}
