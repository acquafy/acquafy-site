import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { serverClient } from "@/lib/live/data";
import { ActionForm } from "@/components/enrollment/ActionForm";
import { Consent, Field } from "@/components/live/Fields";
import { PageHeader } from "@/components/live/PageHeader";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/KpiCard";
import { PurifierIcon } from "@/components/ui/PurifierIcon";
import { FlowShell, FlowStage } from "@/components/flow/FlowShell";
import { OrderEmbed } from "@/components/flow/OrderEmbed";
import { OrderAccount } from "@/components/sections/OrderAccount";
import { orderImage } from "@/config/order-images";
import { OrderAddress, OrderPhone } from "@/components/sections/OrderAddress";
import { OrderPay } from "@/components/sections/OrderPay";
import { OrderSummary } from "@/components/sections/OrderSummary";
import { buyNow, requireFeature } from "@/lib/flags";
import { orderAction } from "@/lib/orders/actions";
import { availabilityFor, availabilityLabel, type StockRow } from "@/lib/orders/stock";
import { formatMinor, linesFromQuery, orderCurrency, previewOrder, type CatalogProduct, type OrderSettings } from "@/lib/orders/pricing";

export const metadata = { title: "Seu pedido" };

type Query = { product?: string; mode?: string; color?: string; items?: string; quantity?: string; currency?: string; image?: string; embed?: string; pay?: string };

/** The order page (Tesla-style): summary at the catalog price, account details and e-mail code, delivery address, order deposit. */
export default async function Order({ searchParams }: { searchParams: Promise<Query> }) {
  await requireFeature(buyNow);
  const q = await searchParams;
  const embed = q.embed === "1"; // inside the website's product page (components/flow/OrderEmbed.tsx)
  const kind = q.mode === "lease" ? "lease" : "purchase";
  const currency = orderCurrency(q.currency);
  const db = await serverClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  const [catalog, settings, stock] = await Promise.all([
    db.from("order_products").select("id,title,unit_minor,lease_minor").eq("enabled", true).order("unit_minor"),
    db.from("order_settings").select("*").single(),
    db.rpc("stock_availability"),
  ]);
  if (catalog.error || settings.error || stock.error) throw Error("Catálogo indisponível.");
  const products = catalog.data as CatalogProduct[];
  const order = previewOrder(linesFromQuery(q), products, kind, currency, settings.data as OrderSettings);
  // The picture the customer configured on the product page (colour and angle); the catalog image otherwise.
  const first = order.lines[0];
  const image = orderImage(first?.product, q.image, first?.color);
  const items = order.lines.map(({ product, quantity, color }) => ({ product, quantity, ...(color ? { color } : {}) }));
  const href = (extra: Record<string, string>) =>
    "/pedido?" + new URLSearchParams({ mode: kind, currency, items: JSON.stringify(items), ...(image ? { image } : {}), ...extra, ...(q.pay === "gpay" ? { pay: "gpay" } : {}), ...(embed ? { embed: "1" } : {}) }).toString();
  const single = items.length === 1;
  const quantityHref = single
    ? (n: number) => href({ items: JSON.stringify([{ ...items[0], quantity: Math.min(Math.max(n, 1), 20) }]) })
    : undefined;
  const verified = !!user?.email_confirmed_at;
  // Typed when the account was created: fills the order, and the customer can still change it.
  const account = Object.fromEntries(["first_name", "last_name", "phone"].map((k) => [k, typeof user?.user_metadata?.[k] === "string" ? (user.user_metadata[k] as string) : ""]));
  // Trade-in ("Seu purificador antigo vale um UP"): offered on purchases that include an eligible product.
  const tradeInCredit =
    kind === "purchase" && items.some((i) => (settings.data.trade_in_products as string[]).includes(i.product))
      ? formatMinor(currency === "brl" ? settings.data.trade_in_brl_minor : settings.data.trade_in_usd_minor, currency)
      : null;
  // Purchases of one product show whether it ships from stock; leases use investor units, confirmed by staff.
  // Availability says nothing about unit counts, so the stock promise is made for one unit only; for more,
  // Acquafy confirms the date (the database reserves a line only when the whole quantity is on hand).
  const availability =
    kind === "purchase" && single
      ? items[0].quantity === 1
        ? availabilityLabel(availabilityFor(stock.data as StockRow[], items[0].product, items[0].color, settings.data.made_to_order_weeks))
        : `A Acquafy confirma o prazo de entrega de ${items[0].quantity} unidades depois do pedido`
      : undefined;

  const backHref = first?.product ? `/buy/checkin-${first.product}` : "/";

  const details = [
    kind === "lease" ? `Mensalidade de ${formatMinor(order.total, currency)} por 36 meses. Começa só depois do acordo de locação.` : `Preço total de ${formatMinor(order.total, currency)}. O depósito reserva seu produto e é abatido do total.`,
    kind === "lease" ? "O depósito do pedido reserva sua locação." : `O saldo de ${formatMinor(order.balance, currency)} só é cobrado quando a Acquafy confirmar a data de entrega.`,
    "Frete grátis. Entrega e instalação são acompanhadas na sua Acquafy Account.",
    "O pagamento é feito na página segura do Stripe.",
  ];

  const body =
    order.lines.length === 0 ? (
      <Card title="Escolha um produto para continuar">
        <ul className="grid gap-2">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={"/pedido?" + new URLSearchParams({ product: p.id, mode: kind, currency, ...(embed ? { embed: "1" } : {}) })}
                className="flex items-center gap-3 rounded-xl bg-canvas/60 p-3 transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
              >
                <IconTile icon={PurifierIcon} tone="blue" className="size-12" />
                <span className="min-w-0 flex-1 text-[15.5px] font-bold text-ink">{p.title}</span>
                <ChevronRight className="size-5 shrink-0 text-brand" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    ) : (
      <>
        <OrderSummary
          kind={kind}
          currency={currency}
          lines={order.lines}
          total={order.total}
          fee={order.fee}
          balance={order.balance}
          quantityHref={quantityHref}
          availability={availability}
          compact={embed}
        />

        {/* The whole form is on the page from the start (Tesla); the e-mail must be confirmed before ordering. */}
        {!verified && <OrderAccount next={href({})} defaultCountry={currency === "brl" ? "BR" : "US"} />}
        <ActionForm action={orderAction} title={verified ? "Entrega e pagamento" : "2 · Entrega e pagamento"} footer={<OrderPay fee={formatMinor(order.fee, currency)} details={details} verified={verified} gpay={q.pay === "gpay"} />}>
            <input type="hidden" name="action" value="place" />
            {embed && <input type="hidden" name="embed" value="1" />}
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="currency" value={currency} />
            <input type="hidden" name="items" value={JSON.stringify(items)} />
            {verified && (
              <p className="text-[14px] text-ink-soft">
                Conectado como <strong className="text-ink [overflow-wrap:anywhere]">{user.email}</strong>.
              </p>
            )}
            {verified && (
              <div className="grid gap-3.5">
                <div className="grid gap-3.5 @md:grid-cols-2">
                  <Field name="first_name" label="Nome" maxLength={80} autoComplete="given-name" defaultValue={account.first_name} />
                  <Field name="last_name" label="Sobrenome" maxLength={80} autoComplete="family-name" defaultValue={account.last_name} />
                </div>
                <OrderPhone label="Celular" defaultCountry={currency === "brl" ? "BR" : "US"} initial={account.phone} />
              </div>
            )}
            <Field name="company" label="Empresa (opcional)" required={false} maxLength={120} autoComplete="organization" />
            {/* The address follows where the customer lives, not the currency: BRL orders default to Brazil, USD to the US. */}
            <OrderAddress defaultCountry={currency === "brl" ? "BR" : "US"} />
            {tradeInCredit && (
              <fieldset className="grid gap-3 rounded-xl bg-canvas p-4">
                <legend className="sr-only">Purificador antigo</legend>
                <Consent name="trade_in" required={false}>
                  Tenho um purificador antigo para entregar na instalação: <strong>{tradeInCredit} de desconto no saldo</strong>.
                </Consent>
                <div className="grid gap-3.5 @sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
                  <Field name="trade_in_brand" label="Marca" required={false} maxLength={80} placeholder="Ex.: Electrolux" />
                  <Field name="trade_in_model" label="Modelo (se souber)" required={false} maxLength={80} />
                  <Field name="trade_in_years" label="Anos de uso" type="number" required={false} />
                </div>
              </fieldset>
            )}
          </ActionForm>
      </>
    );

  if (embed) return <OrderEmbed quantity={first?.quantity ?? 1}>{body}</OrderEmbed>;

  return (
    <FlowShell
      step={2}
      account={user?.email ? { email: user.email } : null}
      stepHrefs={[backHref]}
      stage={
        first ? (
          <FlowStage
            image={image}
            title={order.lines.length === 1 ? first.title : `${order.lines.length} produtos`}
            detail={[first.color, kind === "lease" ? "Locação" : "Compra"].filter(Boolean).join(" · ")}
          />
        ) : undefined
      }
    >
      <PageHeader
        title={kind === "lease" ? "Sua locação" : "Seu pedido"}
        subtitle="Preço fixo de catálogo. O depósito do pedido reserva seu produto; você acompanha entrega e instalação na sua Acquafy Account."
      />

      {body}
    </FlowShell>
  );
}
