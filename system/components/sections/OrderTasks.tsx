import { Check, Clock, Circle } from "lucide-react";
import { ActionDialog } from "@/components/enrollment/ActionDialog";
import { ActionForm } from "@/components/enrollment/ActionForm";
import { Field } from "@/components/live/Fields";
import { OrderAddress, OrderPhone } from "@/components/sections/OrderAddress";
import { OrderPaymentMethod } from "@/components/sections/OrderPaymentMethod";
import { parceladoAvailable } from "@/lib/orders/checkout";
import { addressMissing } from "@/lib/orders/delivery";
import { storedCountry } from "@/lib/orders/address-formats";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { orderAction } from "@/lib/orders/actions";
import { installationAction, tradeInAction, updateDelivery } from "@/lib/orders/followup";
import { formatMinor, type OrderCurrency } from "@/lib/orders/pricing";
import type { T as Translate } from "@/lib/i18n";
import { windowLabel, type OrderTask } from "@/lib/orders/tasks";

type Payment = { id: string; kind: "fee" | "balance"; status: string; amount_minor: number };
type Window = { id: string; starts_at: string; ends_at: string; free: number };

const ICON = { done: Check, todo: Circle, waiting: Clock, later: Circle } as const;
const STATE_LABEL = { done: "Feito", todo: "A fazer", waiting: "Com a Acquafy", later: "Depois" } as const;

/**
 * Order page, "Próximos passos": every task of the order with its state, and the action of the task to do now
 * (pay the fee or the balance, correct the address, open the lease, book or move the installation, set up the app).
 */
export function OrderTasks({
  T,
  locale,
  orderId,
  tasks,
  currency,
  payments,
  delivery,
  owner,
  windows,
  canRebook,
  tradeIn,
}: {
  T: Translate;
  locale: string;
  orderId: string;
  tasks: OrderTask[];
  currency: OrderCurrency;
  payments: Payment[];
  delivery: Record<string, string>;
  owner: boolean;
  windows: Window[];
  canRebook: boolean;
  /** The trade-in can be added or removed until Acquafy confirms the order. */
  tradeIn: { editable: boolean; declared: boolean };
}) {
  const fee = payments.find((p) => p.kind === "fee");
  const balance = payments.find((p) => p.kind === "balance");
  const action = (task: OrderTask) => {
    if (!owner) return null;
    switch (task.key) {
      case "fee":
        return task.state === "todo" && fee ? <PayForm T={T} paymentId={fee.id} label={T("Pagar depósito de {0}", formatMinor(fee.amount_minor, currency))} /> : null;
      case "balance":
        return task.state === "todo" && balance && ["open", "failed"].includes(balance.status) ? (
          <PayForm T={T} paymentId={balance.id} label={T("Pagar saldo de {0}", formatMinor(balance.amount_minor, currency))} installments={parceladoAvailable({ kind: "balance", currency })} />
        ) : null;
      case "address":
        return task.state === "todo" ? (
          <ActionDialog action={updateDelivery} title={T("Endereço e contato")} trigger={addressMissing(delivery) ? T("Completar endereço") : T("Corrigir endereço")} submit={T("Salvar")} triggerVariant="outline" triggerSize="sm" size="lg">
            <input type="hidden" name="order_id" value={orderId} />
            <Field name="name" label={T("Nome completo")} autoComplete="name" defaultValue={delivery.name} />
            <Field name="company" label={T("Empresa (opcional)")} required={false} maxLength={120} autoComplete="organization" defaultValue={delivery.company} />
            <OrderPhone defaultCountry={storedCountry(delivery) ?? (currency === "brl" ? "BR" : "US")} initial={delivery.phone} />
            <OrderAddress defaultCountry={currency === "brl" ? "BR" : "US"} initial={delivery} />
          </ActionDialog>
        ) : null;
      case "lease":
        return task.state === "todo" ? (
          <ButtonLink href="/leases" size="sm">
            {T("Abrir acordo de locação")}
          </ButtonLink>
        ) : null;
      case "installation":
        return (task.state === "todo" || canRebook) && windows.length > 0 ? (
          <InstallationPicker T={T} locale={locale} orderId={orderId} windows={windows} rebook={task.state === "done"} />
        ) : task.state === "todo" ? (
          <p className="text-[13.5px] text-ink-soft">{T("Ainda não há datas abertas para a sua região. Avisamos por e-mail quando abrirmos.")}</p>
        ) : null;
      case "trade_in":
        if (!tradeIn.editable) return null;
        return tradeIn.declared ? (
          <ActionDialog action={tradeInAction} title={T("Remover o purificador antigo?")} trigger={T("Remover")} submit={T("Remover")} triggerVariant="ghost" triggerSize="sm" size="sm" description={T("O desconto sai do pedido.")}>
            <input type="hidden" name="action" value="remove" />
            <input type="hidden" name="order_id" value={orderId} />
          </ActionDialog>
        ) : (
          <ActionDialog action={tradeInAction} title={T("Purificador antigo")} trigger={T("Adicionar purificador antigo")} submit={T("Adicionar")} triggerVariant="outline" triggerSize="sm" size="md" description={T("Entregue o purificador antigo ao técnico na instalação. O desconto entra no saldo.")}>
            <input type="hidden" name="action" value="declare" />
            <input type="hidden" name="order_id" value={orderId} />
            <Field name="brand" label={T("Marca")} maxLength={80} placeholder={T("Ex.: Electrolux")} />
            <Field name="model" label={T("Modelo (se souber)")} required={false} maxLength={80} />
            <Field name="years" label={T("Anos de uso (aprox.)")} type="number" required={false} />
          </ActionDialog>
        );
      case "app":
        return task.state === "todo" ? (
          <a href="/smart-platform" className="text-[14px] font-semibold text-brand hover:underline">
            {T("Como configurar o app")}
          </a>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <Card title={T("Próximos passos")}>
      <ol className="grid gap-0">
        {tasks.map((task, n) => {
          const Icon = ICON[task.state];
          const last = n === tasks.length - 1;
          const body = action(task);
          return (
            <li key={task.key} className="relative flex gap-3 pb-4 last:pb-0">
              {!last && <span aria-hidden="true" className="absolute top-7 bottom-0 start-[0.8125rem] w-px bg-line" />}
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full",
                  task.state === "done" ? "bg-ok-soft text-ok" : task.state === "todo" ? "bg-brand-gradient text-white" : task.state === "waiting" ? "bg-warn-soft text-warn" : "bg-canvas text-ink-mute",
                )}
              >
                <Icon className="size-3.5" strokeWidth={2.5} />
              </span>
              <div className="grid min-w-0 flex-1 gap-1.5 pt-0.5">
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className={cn("text-[15px] font-bold", task.state === "later" ? "text-ink-mute" : "text-ink")}>{task.title}</span>
                  <span className="text-[12.5px] font-semibold text-ink-soft">{T(STATE_LABEL[task.state])}</span>
                </p>
                {task.detail && <p className="text-[13.5px] text-ink-soft">{task.detail}</p>}
                {body}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function PayForm({ T, paymentId, label, installments = false }: { T: Translate; paymentId: string; label: string; installments?: boolean }) {
  return installments ? (
    <ActionDialog action={orderAction} title={T("Pagamento seguro")} trigger={label} submit={T("Continuar para o pagamento")} triggerVariant="primary" triggerSize="sm" size="sm" description={T("Escolha como pagar. Você será levado à página segura da forma escolhida.")}>
      <input type="hidden" name="action" value="pay" />
      <input type="hidden" name="payment_id" value={paymentId} />
      <OrderPaymentMethod T={T} />
    </ActionDialog>
  ) : (
    <ActionDialog action={orderAction} title={T("Pagamento seguro")} trigger={label} submit={T("Abrir pagamento seguro Stripe")} triggerVariant="primary" triggerSize="sm" size="sm" description={T("Você será levado ao Stripe para pagar com cartão. Tem um cupom? Informe o código na página do Stripe.")}>
      <input type="hidden" name="action" value="pay" />
      <input type="hidden" name="payment_id" value={paymentId} />
    </ActionDialog>
  );
}

function InstallationPicker({ T, locale, orderId, windows, rebook }: { T: Translate; locale: string; orderId: string; windows: Window[]; rebook: boolean }) {
  return (
    <ActionForm bare action={installationAction} title={rebook ? T("Remarcar a instalação") : T("Escolha a data da instalação")} submit={rebook ? T("Remarcar") : T("Agendar instalação")}>
      <input type="hidden" name="action" value="book" />
      <input type="hidden" name="order_id" value={orderId} />
      <fieldset className="grid gap-2">
        <legend className="sr-only">{T("Janelas de instalação")}</legend>
        {windows.map((w, i) => (
          <label
            key={w.id}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2.5 text-[14px] has-checked:ring-2 has-checked:ring-brand",
              w.free <= 0 && "cursor-not-allowed opacity-50",
            )}
          >
            <span className="flex items-center gap-2.5">
              <input type="radio" name="window_id" value={w.id} required defaultChecked={i === 0 && w.free > 0} disabled={w.free <= 0} className="accent-brand" />
              <span className="font-semibold text-ink">{windowLabel(w.starts_at, w.ends_at, locale)}</span>
            </span>
            <span className="text-[12.5px] text-ink-soft">{w.free > 0 ? `${w.free} ${w.free === 1 ? T("vaga") : T("vagas")}` : T("Lotada")}</span>
          </label>
        ))}
      </fieldset>
      <p className="text-[12.5px] text-ink-soft">{T("Horário de Brasília. Você pode remarcar até 48 horas antes.")}</p>
    </ActionForm>
  );
}
