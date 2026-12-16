import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { serverClient } from "@/lib/live/data";
import { getI18n, titled } from "@/lib/i18n-server";
import { isLang } from "@/lib/i18n";
import { PageHeader } from "@/components/live/PageHeader";
import { Notice } from "@/components/live/Notice";
import { Card } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/KpiCard";
import { PurifierIcon } from "@/components/ui/PurifierIcon";
import { FlowShell, FlowStage } from "@/components/flow/FlowShell";
import { OrderEmbed } from "@/components/flow/OrderEmbed";
import { OrderForm } from "@/components/sections/OrderForm";
import { orderImage } from "@/config/order-images";
import { OrderSummary } from "@/components/sections/OrderSummary";
import { buyNow, requireFeature } from "@/lib/flags";
import { publishableKey } from "@/lib/orders/checkout";
import { orderLang } from "@/lib/orders/form-copy";
import { availabilityFor, availabilityLabel, type StockRow } from "@/lib/orders/stock";
import { formatMinor, linesFromQuery, orderCurrency, previewOrder, type CatalogProduct, type OrderSettings } from "@/lib/orders/pricing";

export const generateMetadata = titled("Seu pedido");

type Query = { product?: string; mode?: string; color?: string; items?: string; quantity?: string; currency?: string; image?: string; embed?: string; pay?: string; lang?: string };

/** The order page (Tesla-style): summary at the catalog price, account details, card, delivery ZIP and the order deposit. */
export default async function Order({ searchParams }: { searchParams: Promise<Query> }) {
  await requireFeature(buyNow);
  const q = await searchParams;
  const embed = q.embed === "1"; // inside the website's product page (components/flow/OrderEmbed.tsx)
  const kind = q.mode === "lease" ? "lease" : "purchase";
  const currency = orderCurrency(q.currency);
  // Language chosen on the website: sent by the check-in, or its cookie.
  const { T, ...i18n } = await getI18n();
  const lang = orderLang(isLang(q.lang) ? q.lang : i18n.lang);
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
    "/order?" + new URLSearchParams({ mode: kind, currency, items: JSON.stringify(items), ...(image ? { image } : {}), ...extra, ...(q.pay === "gpay" ? { pay: "gpay" } : {}), ...(q.lang ? { lang } : {}), ...(embed ? { embed: "1" } : {}) }).toString();
  const single = items.length === 1;
  const quantityHref = single
    ? (n: number) => href({ items: JSON.stringify([{ ...items[0], quantity: Math.min(Math.max(n, 1), 20) }]) })
    : undefined;
  const verified = !!user?.email_confirmed_at;
  // Typed when the account was created: fills the order, and the customer can still change it.
  const saved = (k: string) => (typeof user?.user_metadata?.[k] === "string" ? (user.user_metadata[k] as string) : "");
  const account = { first_name: saved("first_name"), last_name: saved("last_name"), phone: saved("phone") };
  // Purchases of one product show whether it ships from stock; leases use investor units, confirmed by staff.
  // Availability says nothing about unit counts, so the stock promise is made for one unit only; for more,
  // Acquafy confirms the date (the database reserves a line only when the whole quantity is on hand).
  const availability =
    kind === "purchase" && single
      ? items[0].quantity === 1
        ? availabilityLabel(availabilityFor(stock.data as StockRow[], items[0].product, items[0].color, settings.data.made_to_order_weeks), T)
        : T("A Acquafy confirma o prazo de entrega de {0} unidades depois do pedido", items[0].quantity)
      : undefined;

  const body =
    order.lines.length === 0 && embed ? (
      // Inside the check-in the product is already chosen there: never a product list, only the notice.
      <Notice tone="warn">{T("Novos pedidos não estão disponíveis no momento.")}</Notice>
    ) : order.lines.length === 0 ? (
      <Card title={T("Escolha um produto para continuar")}>
        <ul className="grid gap-2">
          {products.map((p) => (
            <li key={p.id}>
              <Link
                href={"/order?" + new URLSearchParams({ product: p.id, mode: kind, currency })}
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
        {/* The product page already shows the product and the prices (Tesla): no summary inside it. */}
        {!embed && (
          <OrderSummary
            T={T}
            kind={kind}
            currency={currency}
            lines={order.lines}
            total={order.total}
            fee={order.fee}
            balance={order.balance}
            quantityHref={quantityHref}
            availability={availability}
          />
        )}

        <OrderForm
          lang={lang}
          order={{ kind, currency, items }}
          fee={formatMinor(order.fee, currency)}
          next={href({})}
          account={verified ? { email: user.email ?? "", ...account } : null}
          publishableKey={publishableKey()}
          gpay={q.pay === "gpay"}
        />
      </>
    );

  if (embed) return <OrderEmbed quantity={first?.quantity ?? 1}>{body}</OrderEmbed>;

  return (
    <FlowShell
      T={T}
      languages
      account={user?.email ? { email: user.email } : null}
      stage={
        first ? (
          <FlowStage
            image={image}
            title={order.lines.length === 1 ? first.title : T("{0} produtos", order.lines.length)}
            detail={[first.color && T(first.color), kind === "lease" ? T("Locação") : T("Compra")].filter(Boolean).join(" · ")}
          />
        ) : undefined
      }
    >
      <PageHeader
        title={kind === "lease" ? T("Sua locação") : T("Seu pedido")}
        subtitle={T("Preço fixo de catálogo. O depósito do pedido reserva seu produto; você acompanha entrega e instalação na sua Acquafy Account.")}
      />

      {body}
    </FlowShell>
  );
}
