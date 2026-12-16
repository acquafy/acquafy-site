import { Plus, ShoppingBag } from "lucide-react";
import { context, money, date } from "@/lib/live/data";
import { accountI18n, titled } from "@/lib/i18n-server";
import { orderStageCounts, userEmails } from "@/lib/live/admin";
import { orderStages, pageNumber, stageFor } from "@/lib/live/admin-view";
import { ActionDialog } from "@/components/enrollment/ActionDialog";
import { Area, Consent, Field, Select } from "@/components/live/Fields";
import { FilterTabs } from "@/components/live/FilterTabs";
import { Notice } from "@/components/live/Notice";
import { PageHeader } from "@/components/live/PageHeader";
import { Pager } from "@/components/live/PortalPage";
import { StatusPill, statusLabel } from "@/components/live/StatusPill";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DefinitionList, type DefinitionRow } from "@/components/ui/DefinitionList";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/cn";
import { orderImage } from "@/config/order-images";
import { buyNow } from "@/lib/flags";
import { orderAction } from "@/lib/orders/actions";
import { formatMinor, type OrderCurrency } from "@/lib/orders/pricing";
import { formatPhone } from "@/lib/orders/address-formats";
import { canCancel, cancelNote } from "@/lib/orders/tasks";
import { parceladoAvailable } from "@/lib/orders/checkout";
import { OrderPaymentMethod } from "@/components/sections/OrderPaymentMethod";

type Payment = { id: string; order_id: string; kind: "fee" | "balance"; status: string; amount_minor: number; paid_minor: number | null; discount_minor: number };
const PAYMENT_STATUS: Record<string, string> = {
  open: "a pagar",
  failed: "recusado · tente de novo",
  paid: "pago",
  refunding: "reembolso solicitado",
  refunded: "reembolsado",
  void: "cancelado",
  review: "em análise",
};

/** Product lines of the website (app/page.tsx at the repository root), where a new order starts. */
const CHOOSE_PRODUCT = "/#t03";

export const generateMetadata = titled("Pedidos");

export default async function Orders({ searchParams }: { searchParams: Promise<{ etapa?: string; page?: string; order?: string }> }) {
  const ctx = await context();
  const { T, locale } = await accountI18n();
  const query = await searchParams;
  const admin = ctx.staff === "admin";
  // Only administrators see other people's orders, so only they have enough volume to filter and page.
  const stage = admin ? stageFor(orderStages, query.etapa) : undefined;
  const page = admin ? pageNumber(query.page) : 0;
  const size = admin ? 50 : 100;
  let list = ctx.db.from("product_orders").select("*", { count: "exact" });
  if (stage) list = list.in("status", stage.statuses);
  const result = await list.order("created_at", { ascending: false }).order("id").range(page * size, page * size + size - 1);
  if (result.error) throw Error("Pedidos indisponíveis.");
  const history = await ctx.db.from("order_events").select("*").in("order_id", result.data.map((o) => o.id)).order("created_at", { ascending: true }).limit(2000);
  if (history.error) throw Error("Histórico indisponível.");
  const [paymentRows, settings] = await Promise.all([
    ctx.db.from("order_payments").select("*").in("order_id", result.data.map((o) => o.id)),
    ctx.db.from("order_settings").select("withdrawal_days").single(),
  ]);
  if (paymentRows.error || settings.error) throw Error("Pagamentos indisponíveis.");
  const payments = paymentRows.data as Payment[];
  const withdrawalDays: number = settings.data.withdrawal_days;
  // Rendering happens per request; the withdrawal window is measured from now.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const returned = result.data.find((o) => o.id === query.order);
  const canOrder = await buyNow();
  const [counts, emails] = admin ? await Promise.all([orderStageCounts(), userEmails(result.data.map((o) => o.user_id))]) : [{}, new Map<string, string>()];
  const stageCounts = counts as Record<string, number>;

  return (
    <>
      <PageHeader
        title={admin ? T("Gestão de pedidos") : T("Meus pedidos")}
        subtitle={admin ? T("Acompanhe propostas, pagamento, entrega e instalação de cada pedido.") : T("Acompanhe o pagamento, a entrega e a instalação de cada pedido.")}
        action={
          canOrder &&
          (admin ? (
            <ButtonLink href="/order">
              <Plus className="size-5" aria-hidden="true" />
              {T("Novo pedido")}
            </ButtonLink>
          ) : (
            /* Customers order on the website's product page: steps 1 (configuration) and 2 (order) are there, one below the other. */
            // eslint-disable-next-line @next/next/no-html-link-for-pages -- website page, outside the portal basePath
            <a href={CHOOSE_PRODUCT} className={buttonClass()}>
              <Plus className="size-5" aria-hidden="true" />
              {T("Novo pedido")}
            </a>
          ))
        }
      />
      {admin && (
        <FilterTabs
          label={T("Filtrar por etapa")}
          tabs={[
            { href: "/orders", label: T("Todos"), active: !stage },
            ...orderStages.map((s) => ({ href: "/orders?etapa=" + s.key, label: s.label, count: stageCounts[s.key], active: s.key === stage?.key })),
          ]}
        />
      )}
      {returned && (
        <Notice tone="success" title={T("Pedido {0}", returned.id.slice(0, 8).toUpperCase())}>
          {T("Se você concluiu o pagamento, a confirmação aparece aqui em instantes. Atualize a página se o status não mudar.")}
        </Notice>
      )}
      {!result.data.length && (
        <Card>
          <EmptyState
            icon={ShoppingBag}
            title={stage ? T("Nenhum pedido nesta etapa") : admin ? T("Nenhum pedido recebido") : T("Você ainda não tem pedidos")}
            description={admin ? T("Pedidos de todas as contas aparecem aqui com cada etapa.") : T("Quando você encomendar ou alugar um produto, ele aparece aqui com cada etapa.")}
            action={canOrder && !admin ? <a href={CHOOSE_PRODUCT} className={buttonClass()}>{T("Escolher um produto")}</a> : undefined}
          />
        </Card>
      )}
      {result.data.map((o) => {
        const events = history.data.filter((e) => e.order_id === o.id);
        const mine = o.user_id === ctx.user.id;
        const fixed = o.flow === "fixed";
        const currency = o.currency as OrderCurrency;
        const fee = payments.find((p) => p.order_id === o.id && p.kind === "fee");
        const balance = payments.find((p) => p.order_id === o.id && p.kind === "balance");
        // Same rule as order_command 'cancel' (lib/orders/tasks.ts).
        const customerCancel = mine && canCancel(o, { owner: true, admin: false }, withdrawalDays, now);
        const adminCancel = admin && canCancel(o, { owner: mine, admin: true }, withdrawalDays, now);
        const details: DefinitionRow[] = [
          ...(admin
            ? [
                { label: T("Conta"), value: ctx.accounts.find((a) => a.id === o.account_id)?.name ?? o.account_id },
                { label: T("Cliente"), value: emails.get(o.user_id) ?? T("E-mail indisponível") },
              ]
            : []),
          { label: T("Tipo"), value: o.kind === "lease" ? T("Locação") : T("Compra") },
          { label: T("Pedido feito em"), value: date(o.created_at, locale) },
          { label: T("Destinatário"), value: o.delivery.name },
          { label: T("Endereço de entrega"), value: o.delivery.address },
          { label: T("Telefone"), value: formatPhone(o.delivery.phone) },
          ...(o.delivery_estimate ? [{ label: T("Entrega prevista"), value: o.delivery_estimate }] : []),
          ...(o.tracking_reference ? [{ label: T("Transportadora / rastreamento"), value: o.tracking_reference }] : []),
        ];
        return (
          <Card key={o.id} title={T("Pedido {0}", o.id.slice(0, 8).toUpperCase())} action={<StatusPill status={o.status} label={T(statusLabel(o.status, o.kind))} />}>
            <ul className="mb-3 grid gap-2">
              {(o.items as { product?: string; title: string; quantity: number; color?: string }[]).map((i, n) => (
                <li key={n} className="flex items-center gap-3 rounded-xl bg-canvas/60 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- website product image outside the portal basePath */}
                  <img src={orderImage(i.product, undefined, i.color)} alt="" loading="lazy" className="h-16 w-14 shrink-0 object-contain" />
                  <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">
                    {i.title}
                    {i.color && <span className="font-medium text-ink-soft"> · {T(i.color)}</span>}
                  </span>
                  <Badge>× {i.quantity}</Badge>
                </li>
              ))}
            </ul>
            <DefinitionList rows={details} />

            {fixed && (
              <section aria-label={T("Preço do pedido")} className="mt-4 rounded-xl bg-brand-soft p-4">
                <p className="text-[13.5px] font-semibold text-brand">{o.kind === "lease" ? T("Mensalidade") : T("Preço do pedido")}</p>
                <p className="tabular text-[26px] leading-tight font-extrabold tracking-tight text-ink">
                  {formatMinor(o.total_minor, currency)}
                  {o.kind === "lease" && <span className="text-[15px] whitespace-nowrap font-semibold text-ink-soft">{"\u00a0" + T("/mês")}</span>}
                </p>
                <dl className="mt-2 grid gap-1 text-[14.5px]">
                  {[
                    { label: T("Depósito do pedido"), payment: fee },
                    ...(o.kind === "purchase" ? [{ label: T("Saldo"), payment: balance }] : []),
                  ].map(({ label, payment }) => (
                    <div key={label} className="flex flex-wrap justify-between gap-x-4">
                      <dt className="text-ink-soft">{label}</dt>
                      <dd className="tabular font-semibold text-ink">
                        {payment
                          ? `${formatMinor(payment.amount_minor, currency)} · ${T(PAYMENT_STATUS[payment.status] ?? payment.status)}${payment.discount_minor > 0 && payment.paid_minor !== null ? T(" (pago {0} com cupom)", formatMinor(payment.paid_minor, currency)) : ""}`
                          : T("{0} · após a confirmação", formatMinor(o.total_minor - (o.fee_minor ?? fee?.amount_minor ?? 0) - (o.trade_in_minor ?? 0), currency))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {o.quote_text && (
              <section aria-label={T("Proposta final")} className="mt-4 rounded-xl bg-violet-soft p-4">
                <p className="text-[13.5px] font-semibold text-violet">{T("Proposta final")}</p>
                <p className="tabular text-[26px] leading-tight font-extrabold tracking-tight text-ink">
                  {money(o.total_minor / 100)}
                  {o.kind === "lease" && <span className="text-[15px] whitespace-nowrap font-semibold text-ink-soft">{"\u00a0" + T("/mês")}</span>}
                </p>
                {o.discount_minor > 0 && o.paid_minor !== null && (
                  <p className="mt-1 text-[14.5px] font-semibold text-ink">
                    {T("Pago com cupom: {0} (desconto de {1})", money(o.paid_minor / 100), money(o.discount_minor / 100))}
                  </p>
                )}
                <p className="mt-2 text-[14.5px] whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{o.quote_text}</p>
              </section>
            )}

            {events.length > 0 && (
              <section aria-label={T("Acompanhamento")} className="mt-4">
                <h3 className="mb-2 text-[15.5px] font-extrabold tracking-tight text-ink">{T("Acompanhamento")}</h3>
                <ol className="grid gap-0">
                  {events.map((e, n) => {
                    const last = n === events.length - 1;
                    return (
                      <li key={e.id} className="relative flex gap-3 pb-3 last:pb-0">
                        {!last && <span aria-hidden="true" className="absolute top-4 bottom-0 start-[0.4375rem] w-px bg-line" />}
                        <span aria-hidden="true" className={cn("mt-1 size-3.5 shrink-0 rounded-full", last ? "bg-brand ring-4 ring-brand-soft" : "bg-ink-mute/40")} />
                        <span className="min-w-0 text-[14.5px]">
                          <span className={cn("block", last ? "font-bold text-ink" : "text-ink-soft")}>{T(statusLabel(e.status, o.kind))}</span>
                          <span className="block text-[13px] text-ink-mute">{date(e.created_at, locale)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {o.accepted_at && (
              <Notice tone="success" className="mt-4" title={fixed ? T("Termos do pedido aceitos") : T("Proposta aceita")}>
                {T("Aceita por {0} em {1}.", o.signer, date(o.accepted_at, locale))}
                <span className="mt-1 block text-[12.5px] text-ink-soft">{T("Código de registro: {0}", o.evidence_hash)}</span>
              </Notice>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {fixed && (
                <ButtonLink href={`/orders/${o.id}`} variant={mine ? "primary" : "outline"} size="md">
                  {mine ? T("Ver próximos passos") : T("Abrir pedido")}
                </ButtonLink>
              )}
              {admin && o.status === "requested" && (
                <ActionDialog action={orderAction} title={T("Publicar proposta aprovada")} trigger={T("Publicar proposta")} submit={T("Publicar proposta")} triggerVariant="primary" triggerSize="md" size="lg" description={T("O cliente recebe o valor e as condições abaixo para aceitar.")}>
                  <input type="hidden" name="action" value="quote" />
                  <input type="hidden" name="order_id" value={o.id} />
                  <Field
                    name="price"
                    label={o.kind === "lease" ? T("Mensalidade total final (USD)") : T("Total final com frete e tributos (USD)")}
                    type="number"
                  />
                  {o.kind === "lease" && <Field name="share_bps" label={T("Participação dos investidores (5000 = 50%)")} type="number" />}
                  <Area
                    name="quote_text"
                    label={T("Condições aprovadas: disponibilidade, frete, tributos, entrega, instalação, cancelamento e devolução")}
                    rows={8}
                    minLength={100}
                    maxLength={100000}
                  />
                  <Consent name="approved">{T("Confirmo aprovação dos preços e das condições.")}</Consent>
                </ActionDialog>
              )}
              {mine && o.kind === "purchase" && o.status === "quoted" && (
                <ActionDialog action={orderAction} title={T("Aceitar proposta")} trigger={T("Aceitar proposta")} triggerVariant="primary" triggerSize="md" description={T("Confira o preço final e as condições da proposta antes de aceitar.")}>
                  <input type="hidden" name="action" value="accept" />
                  <input type="hidden" name="order_id" value={o.id} />
                  <Field name="signer" label={T("Nome completo do signatário")} autoComplete="name" />
                  <Consent name="consent">{T("Li e aceito o pedido, o preço final e as condições acima.")}</Consent>
                </ActionDialog>
              )}
              {mine && o.kind === "purchase" && o.status === "accepted" && (
                <ActionDialog action={orderAction} title={T("Pagar pedido")} trigger={T("Pagar pedido")} submit={T("Abrir pagamento seguro Stripe")} triggerVariant="primary" triggerSize="md" size="sm" description={T("Você será levado à página segura do Stripe para concluir o pagamento.")}>
                  <input type="hidden" name="action" value="checkout" />
                  <input type="hidden" name="order_id" value={o.id} />
                  <p className="text-[14px] text-ink-soft">{T("Tem um cupom? Informe o código promocional na página de pagamento do Stripe.")}</p>
                </ActionDialog>
              )}
              {mine && fixed && fee && o.status === "awaiting_fee" && (
                <ActionDialog action={orderAction} title={T("Pagar depósito do pedido")} trigger={T("Pagar depósito do pedido")} submit={T("Abrir pagamento seguro Stripe")} triggerVariant="primary" triggerSize="md" size="sm" description={T("A taxa confirma seu pedido. Você será levado ao Stripe para pagar com cartão.")}>
                  <input type="hidden" name="action" value="pay" />
                  <input type="hidden" name="payment_id" value={fee.id} />
                  <p className="text-[14px] text-ink-soft">{T("Depósito de {0}, abatido do total.", formatMinor(fee.amount_minor, currency))}</p>
                </ActionDialog>
              )}
              {mine && fixed && balance && o.status === "confirmed" && ["open", "failed"].includes(balance.status) && (
                <ActionDialog action={orderAction} title={T("Pagar saldo")} trigger={T("Pagar saldo de {0}", formatMinor(balance.amount_minor, currency))} submit={parceladoAvailable({ kind: "balance", currency }) ? T("Continuar para o pagamento") : T("Abrir pagamento seguro Stripe")} triggerVariant="primary" triggerSize="md" size="sm" description={T("Pagamento do saldo do pedido antes da entrega.")}>
                  <input type="hidden" name="action" value="pay" />
                  <input type="hidden" name="payment_id" value={balance.id} />
                  {parceladoAvailable({ kind: "balance", currency }) ? <OrderPaymentMethod T={T} /> : <p className="text-[14px] text-ink-soft">{T("Tem um cupom? Informe o código promocional na página de pagamento do Stripe.")}</p>}
                </ActionDialog>
              )}
              {admin && fixed && o.status === "placed" && (
                <ActionDialog action={orderAction} title={T("Confirmar pedido")} trigger={T("Confirmar pedido")} submit={T("Confirmar pedido")} triggerVariant="primary" triggerSize="md" size="lg" description={o.kind === "lease" ? T("Confirme disponibilidade e prazo. A locação é criada com a mensalidade de catálogo; depois atribua as unidades em Locações.") : T("Confirme disponibilidade e prazo. O cliente passa a poder pagar o saldo.")}>
                  <input type="hidden" name="action" value="confirm" />
                  <input type="hidden" name="order_id" value={o.id} />
                  <Field name="delivery_estimate" label={T("Entrega prevista (ex.: até 20/12/2026)")} minLength={3} maxLength={200} />
                  {o.kind === "lease" && (
                    <>
                      <Field name="share_bps" label={T("Participação dos investidores (5000 = 50%)")} type="number" />
                      <Area name="agreement_text" label={T("Termos do acordo de locação")} rows={8} minLength={100} maxLength={100000} />
                    </>
                  )}
                </ActionDialog>
              )}
              {(customerCancel || adminCancel) && (
                <ActionDialog action={orderAction} title={T("Cancelar este pedido?")} trigger={T("Cancelar pedido")} submit={T("Cancelar pedido")} danger triggerSize="md" size="sm" description={cancelNote(o.status, T)}>
                  <input type="hidden" name="action" value="cancel" />
                  <input type="hidden" name="order_id" value={o.id} />
                </ActionDialog>
              )}
              {o.lease_id && (
                <ButtonLink href="/leases" variant="outline">
                  {T("Ver acordo de locação, pagamento e instalação")}
                </ButtonLink>
              )}
              {admin && ["paid", "processing", "shipped", "installed"].includes(o.status) && (
                <ActionDialog action={orderAction} title={T("Atualizar entrega")} trigger={T("Atualizar entrega")} triggerSize="md" size="sm">
                  <input type="hidden" name="action" value="fulfill" />
                  <input type="hidden" name="order_id" value={o.id} />
                  <Select
                    name="status"
                    label={T("Etapa")}
                    options={["processing", "shipped", "installed", "completed"].map((value) => ({ value, label: statusLabel(value) }))}
                  />
                  <Field name="tracking_reference" label={T("Transportadora e referência de rastreamento")} required={false} maxLength={300} />
                </ActionDialog>
              )}
              {mine && ["requested", "quoted", "accepted"].includes(o.status) && !o.checkout_id && !o.lease_id && (
                <ActionDialog action={orderAction} title={T("Cancelar esta solicitação?")} trigger={T("Cancelar solicitação")} submit={T("Cancelar solicitação")} danger triggerSize="md" size="sm" description={T("O pedido será encerrado e não poderá ser retomado. Você pode fazer um novo pedido depois.")}>
                  <input type="hidden" name="action" value="cancel" />
                  <input type="hidden" name="order_id" value={o.id} />
                </ActionDialog>
              )}
            </div>
          </Card>
        );
      })}
      {admin && <Pager page={page} count={result.count ?? 0} path={stage ? "/orders?etapa=" + stage.key : "/orders"} />}
    </>
  );
}
