"use client";

import { useEffect, useState } from "react";
import { tx } from "@/lib/i18n";
import { useT } from "@/components/v2/LangProvider";

// Etapas da compra no cabeçalho. O check-in avisa quando a etapa 2 (Pedido) está na tela: evento "checkin-step".
const STEPS = [tx("Configurar"), tx("Pedido"), tx("Pagamento"), tx("Acompanhar")] as const;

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
              <span aria-current={on ? "step" : undefined} className={`flex items-center gap-[6px] font-heavy text-[14px] ${on || n < step ? "text-v-ink" : "text-v-muted"}`}>
                <span aria-hidden className={`grid size-[22px] place-items-center rounded-full text-[12px] ${on ? "bg-v-ink text-white" : "bg-v-sky text-v-ink"}`}>{n < step ? "✓" : n}</span>
                {T(label)}
              </span>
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
