"use client";

import { useEffect, useState } from "react";
import { tx } from "@/lib/i18n";
import { useT } from "@/components/v2/LangProvider";

// Etapas da compra no cabeçalho. O check-in avisa quando a etapa 2 (Pedido) está na tela: evento "checkin-step".
const STEPS = [tx("Configurar"), tx("Pedido"), tx("Pagamento"), tx("Acompanhar")] as const;

// Configurar e Pedido rolam dentro do próprio check-in (evento "checkin-go"). Pagamento e Acompanhar dependem de um pedido
// feito: só no ambiente local abrem pedidos de exemplo, para revisar as telas.
const EXAMPLE = process.env.NODE_ENV === "development"
  ? ["/app/pedidos/22222222-2222-4222-8222-222222222222", "/app/pedidos/55555555-2222-4222-8222-222222222222"]
  : [];

export default function FlowSteps({ step: initial }: { step: number }) {
  const T = useT();
  const [step, setStep] = useState(initial);
  useEffect(() => {
    const on = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener("checkin-step", on);
    return () => window.removeEventListener("checkin-step", on);
  }, []);
  return (
    <>
      <ol aria-label={T("Etapas da compra")} className="mx-auto hidden items-center gap-[8px] min-[1100px]:flex">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const on = n === step;
          return (
            <li key={label} className="flex items-center gap-[8px]">
              {i > 0 && <span aria-hidden className="h-px w-[24px] bg-v-line" />}
              <Item n={n} aria-current={on ? "step" : undefined} className={`flex items-center gap-[6px] rounded-[4px] font-heavy text-[14px] ${on || n < step ? "text-v-ink" : "text-v-muted"}`}>
                <span aria-hidden className={`grid size-[22px] place-items-center rounded-full text-[12px] ${on ? "bg-v-ink text-white" : "bg-v-sky text-v-ink"}`}>{n < step ? "✓" : n}</span>
                {T(label)}
              </Item>
            </li>
          );
        })}
      </ol>
      <p className="mx-auto hidden whitespace-nowrap font-heavy text-[14px] text-v-ink sm:block min-[1100px]:hidden">
        {T("Etapa {n} de 4").replace("{n}", String(step))} · {T(STEPS[step - 1])}
      </p>
    </>
  );
}

/** Etapa clicável: botão nas duas primeiras, link nas que têm tela de exemplo, texto nas demais. */
function Item({ n, className, ...rest }: { n: number; className: string; "aria-current"?: "step"; children: React.ReactNode }) {
  const press = `${className} transition-colors hover:text-azul`;
  if (n <= 2) return <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("checkin-go", { detail: n }))} className={press} {...rest} />;
  const href = EXAMPLE[n - 3];
  return href ? <a href={href} className={press} {...rest} /> : <span className={className} {...rest} />;
}
