"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { Notice } from "@/components/live/Notice";

const link = "font-semibold text-ink underline underline-offset-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const button = "flex h-12 w-full rounded-[10px] items-center justify-center gap-2 text-[16px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/**
 * Close of the order form (Tesla-style): what is due now, the terms accepted by ordering, and "place order".
 * The button opens the secure Stripe page, which offers Google Pay on devices that have it (`gpay`: chosen on the product page).
 * Until the e-mail is confirmed it takes the customer back to the account step instead of submitting.
 */
export function OrderPay({ fee, details, verified, gpay }: { fee: string; details: string[]; verified: boolean; gpay: boolean }) {
  const { pending } = useFormStatus();
  const [missing, setMissing] = useState(false);
  const guard = (e: React.MouseEvent) => {
    if (verified) return;
    e.preventDefault();
    setMissing(true);
    const account = document.getElementById("conta");
    account?.scrollIntoView({ behavior: "smooth", block: "center" });
    account?.querySelector<HTMLInputElement>("input:not([type=hidden])")?.focus({ preventScroll: true });
  };
  return (
    <div id="pagar" className="mt-2 grid gap-4 border-t border-line pt-5">
      {/* Ordering is the acceptance: the sentence below sits right above the buttons. */}
      <input type="hidden" name="terms" value="yes" />
      <div className="flex items-baseline justify-between gap-4 text-[20px] font-extrabold text-ink">
        <span>
          Devido hoje
          <span className="block text-[14px] font-normal text-ink-soft">Taxa de pedido, não reembolsável</span>
        </span>
        <span className="tabular whitespace-nowrap">{fee}</span>
      </div>
      <div className="grid gap-3 text-[14px] leading-[1.55] text-ink-soft">
        {/* eslint-disable @next/next/no-html-link-for-pages -- website pages, outside the portal basePath */}
        <p>
          Ao fazer este pedido, aceito os{" "}
          <a className={link} href="/termos-de-uso" target="_blank" rel="noreferrer">Termos de Uso</a>, a{" "}
          <a className={link} href="/politicas-privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a> e as condições do pedido nas informações adicionais.
        </p>
        {/* eslint-enable @next/next/no-html-link-for-pages */}
        <details>
          <summary className={link + " w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden"}>Ver informações adicionais</summary>
          <ul className="mt-3 grid list-disc gap-2 ps-5">
            {details.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </details>
      </div>
      {missing && !verified && <Notice tone="danger">Confirme seu e-mail em “Sua Acquafy Account” para fazer o pedido.</Notice>}
      <button type="submit" disabled={pending} aria-busy={pending || undefined} onClick={guard} aria-label={gpay ? "Fazer pedido com Google Pay" : undefined} className={button + (gpay ? " bg-black" : " bg-brand")}>
        {pending ? (
          <>
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> Processando…
          </>
        ) : gpay ? (
          <>
            Fazer pedido com
            <span className="flex items-center gap-1">
              <GoogleG /> Pay
            </span>
          </>
        ) : (
          "Fazer pedido"
        )}
      </button>
    </div>
  );
}

/** logos:google-icon (Iconify). */
function GoogleG() {
  return (
    <svg viewBox="0 0 256 262" className="size-[18px]" aria-hidden="true">
      <path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" />
      <path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" />
      <path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z" />
      <path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" />
    </svg>
  );
}
