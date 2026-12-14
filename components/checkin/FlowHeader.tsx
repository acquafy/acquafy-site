import { FLOW_LINKS } from "@/lib/checkin";
import { tx } from "@/lib/i18n";
import { getT } from "@/lib/i18n-server";

// Cabeçalho do fluxo de compra (etapa 1 · Configurar), como no site atual, na identidade V2: barra branca de 56,
// etapa atual em azul-marinho.
// As etapas seguintes (Pedido, Pagamento, Acompanhar) continuam na Acquafy Account do site atual.
const STEPS = [tx("Configurar"), tx("Pedido"), tx("Pagamento"), tx("Acompanhar")] as const;

export default async function FlowHeader({ step = 1 }: { step?: 1 | 2 | 3 | 4 }) {
  const T = await getT();
  const link = "rounded-[4px] px-[12px] py-[4px] font-heavy text-[14px] leading-[24px] text-v-ink transition-colors hover:bg-v-sky";
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[56px] border-b border-v-line bg-white">
      <div className="flex h-full items-center gap-[16px] px-[clamp(16px,3.333vw,48px)]">
        <a href="/" aria-label={T("Acquafy · voltar ao site")} className="shrink-0">
          <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
        </a>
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
        <nav aria-label={T("Conta")} className="ml-auto flex shrink-0 items-center gap-[4px]">
          {/* "Escolher outro" fora por enquanto: no check-in já aparecem todos os produtos da linha */}
          <a href={FLOW_LINKS.pedidos} className={link}>{T("Meus pedidos")}</a>
          <a href={FLOW_LINKS.ajuda} className={`${link} hidden sm:inline-block`}>{T("Ajuda")}</a>
        </nav>
      </div>
    </header>
  );
}
