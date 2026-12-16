import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FlowStep = 1 | 2 | 3 | 4;
/** Local environment only: every step opens its screen, with example orders, so the design can be reviewed. */
const EXAMPLE_STEPS: (string | undefined)[] | undefined =
  process.env.NODE_ENV === "development"
    ? ["/buy/checkin-neo-essentials?modelo=neo-fit", "/buy/checkin-neo-essentials?modelo=neo-fit#pedido", "/app/pedidos/22222222-2222-4222-8222-222222222222", "/app/pedidos/55555555-2222-4222-8222-222222222222"]
    : undefined;
export const FLOW_STEPS = ["Configurar", "Pedido", "Pagamento", "Acompanhar"] as const;
type NavItem = { href: string; label: string };
const NAV_LINK = "block rounded-[4px] px-3 py-1.5 text-[14px] leading-5 font-semibold text-ink transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand";
const MENU_LINK = "block rounded-[10px] px-3 py-3 text-[15px] leading-5 font-semibold text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand";

/**
 * Frame of every purchase-flow screen, shared with the website's product pages (components/checkin/FlowHeader.tsx at the
 * repository root): a 56px header with the logo, the four steps, Help and the account; then either the split
 * (product image on the left, a 400/440px panel on the right that scrolls on its own) or one centred column.
 * Everything inside takes the `.flow` theme (app/globals.css): Avenir and the website's colours, light only.
 */
export function FlowShell({
  step,
  account,
  nav,
  stage,
  stepHrefs,
  children,
}: {
  step: FlowStep;
  /** Signed-in e-mail, or null for a visitor (shows "Entrar"). */
  account: { email: string } | null;
  /** Customer menu (orders, leases, support, account) on the screens after the order. */
  nav?: NavItem[];
  /** Left side of the split: the product being ordered. Without it the content is one centred column. */
  stage?: ReactNode;
  /** Optional link for each step (index 0–3). When provided, the step label becomes a clickable link. */
  stepHrefs?: (string | undefined)[];
  children: ReactNode;
}) {
  return (
    <div className="flow min-h-dvh">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-line bg-white px-[clamp(16px,3.333vw,48px)]">
        {/* Cross-application links (website): Next Link would add the portal basePath. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="Acquafy · voltar ao site" className="shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          {/* eslint-disable-next-line @next/next/no-img-element -- website asset outside the portal basePath */}
          <img src="/site/logo-acquafy.svg" alt="Acquafy" width={158} height={26} className="block h-[26px] w-[158px]" />
        </a>
        <FlowSteps step={step} stepHrefs={stepHrefs} />
        <nav aria-label="Conta" className="ml-auto flex shrink-0 items-center gap-1">
          {nav ? (
            <>
              <ul className="hidden items-center gap-1 xl:flex">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={NAV_LINK}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="/central-de-suporte" className={NAV_LINK}>
                    Ajuda
                  </a>
                </li>
              </ul>
              <details className="relative xl:hidden">
                <summary className="cursor-pointer list-none rounded-[4px] bg-[#f0f1f3] px-4 py-1.5 text-[14px] leading-5 font-semibold text-ink hover:bg-[#e6e8ec] focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">Menu</summary>
                <ul className="absolute right-0 mt-3 grid w-56 gap-1 rounded-2xl bg-white p-2 shadow-[0_18px_40px_rgba(11,31,77,.18)]">
                  {[...nav.map((item) => ({ ...item, site: false })), { href: "/central-de-suporte", label: "Ajuda", site: true }].map((item) => (
                    <li key={item.href}>
                      {item.site ? (
                        <a href={item.href} className={MENU_LINK}>{item.label}</a>
                      ) : (
                        <Link href={item.href} className={MENU_LINK}>{item.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            </>
          ) : (
            <>
              <Link href={account ? "/pedidos" : "/login"} className={NAV_LINK}>
                {account ? "Meus pedidos" : "Entrar"}
              </Link>
              <a href="/central-de-suporte" className={NAV_LINK + " hidden sm:inline-block"}>
                Ajuda
              </a>
            </>
          )}
        </nav>
      </header>

      {stage ? (
        <div className="md:grid md:h-[calc(100dvh-3.5rem)] md:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_480px]">
          <aside aria-label="Produto" className="relative h-[38svh] min-h-56 bg-[#eef4fd] md:h-full">
            {stage}
          </aside>
          <main id="conteudo" className="@container flex min-w-0 flex-col gap-4 px-4 py-6 md:h-full md:overflow-y-auto md:px-6 [&>*]:shrink-0">
            {children}
          </main>
        </div>
      ) : (
        <main id="conteudo" className="@container mx-auto flex w-full max-w-[56rem] flex-col gap-4 px-4 py-8 md:px-8 [&>*]:shrink-0">
          {children}
        </main>
      )}
    </div>
  );
}

/** The four steps of the purchase; the current one is marked, the ones before it are done. */
export function FlowSteps({
  step,
  stepHrefs,
}: {
  step: FlowStep;
  /** Optional link for each step (index 0–3). When provided, the step label becomes a clickable link. */
  stepHrefs?: (string | undefined)[];
}) {
  return (
    <>
      <ol aria-label="Etapas da compra" className="mx-auto hidden items-center gap-2 text-[14px] min-[68.75rem]:flex">
        {FLOW_STEPS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? "done" : n === step ? "current" : "next";
          const href = stepHrefs?.[i] ?? EXAMPLE_STEPS?.[i];
          const inner = (
            <span
              aria-current={state === "current" ? "step" : undefined}
              className={cn(
                "flex items-center gap-1.5 font-semibold",
                state === "next" ? "text-ink-mute" : "text-ink",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-[22px] place-items-center rounded-full text-[12px]",
                  state === "current" ? "bg-ink text-white" : "bg-canvas text-ink",
                )}
              >
                {state === "done" ? "✓" : n}
              </span>
              {label}
            </span>
          );
          return (
            <li key={label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true" className="h-px w-6 bg-line" />}
              {href ? (
                /* Use <a> (not Link) so basePath is not prepended — step hrefs may point to the website. */
                <a href={href} className="rounded-md focus-visible:outline-2 focus-visible:outline-brand">
                  {inner}
                </a>
              ) : inner}
            </li>
          );
        })}
      </ol>
      <p className="mx-auto hidden text-[14px] font-semibold whitespace-nowrap text-ink sm:block min-[68.75rem]:hidden">
        Etapa {step} de 4 · {FLOW_STEPS[step - 1]}
      </p>
    </>
  );
}

/** Left side of the split: the product being ordered, as large as the stage allows, with its name and colour. */
export function FlowStage({ image, title, detail }: { image: string; title: string; detail?: string }) {
  return (
    <figure className="flex h-full flex-col items-center justify-center gap-[clamp(12px,2.4vh,28px)] p-[clamp(16px,4vh,48px)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- website product image outside the portal basePath */}
      <img src={image} alt={title} className="min-h-0 w-full max-w-[34rem] flex-1 max-h-[560px] object-contain drop-shadow-[0_18px_22px_rgba(11,29,74,.16)]" />
      <figcaption className="text-center">
        <span className="block text-[clamp(20px,1.8vw,26px)] leading-tight font-bold text-ink">{title}</span>
        {detail && <span className="mt-1 block text-[15px] text-ink-soft">{detail}</span>}
      </figcaption>
    </figure>
  );
}
