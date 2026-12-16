"use client";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, TextField } from "@/components/ui/Field";
import { Notice } from "@/components/live/Notice";
import { OrderPhone } from "@/components/sections/OrderAddress";
import type { CountryCode } from "@/lib/orders/address-formats";
import { sendOrderCode, verifyOrderCode, type OrderCodeState } from "@/lib/orders/account";

/**
 * Order page, account step: account details (Tesla), then the 6-digit code sent to the e-mail, on the same page.
 * A new e-mail becomes an Acquafy Account; an existing one signs in. `next` brings the customer back to this order.
 */
export function OrderAccount({ next, defaultCountry }: { next: string; defaultCountry: CountryCode }) {
  const [sent, send, sending] = useActionState<OrderCodeState, FormData>(sendOrderCode, {});
  const [checked, verify, verifying] = useActionState<OrderCodeState, FormData>(verifyOrderCode, {});
  const email = checked.email ?? sent.email;
  const details = checked.details ?? sent.details;
  const codeStep = Boolean(sent.sent && email);
  // React clears the fields after each submit: they are controlled so an error never makes the customer type again.
  const [typed, setTyped] = useState({ first_name: "", last_name: "", email: "", email_confirm: "" });
  const field = (name: keyof typeof typed) => ({ name, value: typed[name], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setTyped((t) => ({ ...t, [name]: e.target.value })) });
  const mismatch = typed.email_confirm !== "" && typed.email_confirm.length >= typed.email.length && typed.email_confirm.trim().toLowerCase() !== typed.email.trim().toLowerCase();

  return (
    <Card id="conta" title="1 · Dados da conta">
      {!codeStep ? (
        <form action={send} aria-label="Dados da conta" className="grid gap-3.5">
          <input type="hidden" name="next" value={next} />
          <div className="grid gap-3.5 @md:grid-cols-2">
            <TextField {...field("first_name")} label="Nome" required maxLength={80} autoComplete="given-name" />
            <TextField {...field("last_name")} label="Sobrenome" required maxLength={80} autoComplete="family-name" />
          </div>
          <TextField {...field("email")} label="E-mail" hint="Usado para criar, acessar e gerenciar sua Acquafy Account." type="email" required maxLength={254} autoComplete="email" />
          <TextField {...field("email_confirm")} label="Confirmar e-mail" error={mismatch ? "Os dois e-mails não são iguais." : undefined} type="email" required maxLength={254} autoComplete="off" />
          <OrderPhone label="Celular" defaultCountry={defaultCountry} />
          <p className="text-[14px] leading-[1.55] text-ink-soft">
            Ao continuar, autorizo a Acquafy a falar comigo sobre este pedido pelos contatos informados. Enviamos um código de 6 números ao seu e-mail para criar a conta ou entrar nela, se você já tiver uma.
          </p>
          <Checkbox
            name="consent"
            value="yes"
            required
            className="items-start [&>input]:mt-0.5 [&>input]:shrink-0"
            label={
              <span>
                Li e aceito a{" "}
                <a className="font-semibold text-brand hover:underline" href="/politicas-privacidade" target="_blank" rel="noreferrer">
                  Política de Privacidade
                </a>
                .
              </span>
            }
          />
          <Checkbox name="news" value="yes" className="items-start [&>input]:mt-0.5 [&>input]:shrink-0" label="Quero receber novidades sobre produtos e serviços da Acquafy. Opcional, não é exigido para o pedido." />
          {sent.error && <Notice tone="danger">{sent.error}</Notice>}
          <Button type="submit" loading={sending} size="lg" className="w-full">
            {sending ? "Enviando…" : "Continuar"}
          </Button>
        </form>
      ) : (
        <form action={verify} aria-label="Confirmar código" className="grid gap-3.5">
          <p className="text-[14.5px] text-ink-soft">
            Enviamos um e-mail para <strong className="text-ink [overflow-wrap:anywhere]">{email}</strong>. Digite o código abaixo ou toque no link do e-mail neste aparelho. Ele vale por 1 hora.
          </p>
          <input type="hidden" name="email" value={email} />
          {details && Object.entries(details).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          <input type="hidden" name="next" value={next} />
          <TextField
            name="code"
            label="Código de 6 números"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            placeholder="000000"
          />
          {checked.error && <Notice tone="danger">{checked.error}</Notice>}
          <Button type="submit" loading={verifying} size="lg" className="w-full">
            {verifying ? "Confirmando…" : "Confirmar e continuar"}
          </Button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="justify-self-start text-[14px] font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
          >
            Usar outro e-mail
          </button>
        </form>
      )}
    </Card>
  );
}
