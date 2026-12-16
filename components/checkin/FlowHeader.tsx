import { FLOW_LINKS } from "@/lib/checkin";
import { getT } from "@/lib/i18n-server";
import FlowSteps from "./FlowSteps";

// Cabeçalho do fluxo de compra (etapa 1 · Configurar), como no site atual, na identidade V2: barra branca de 56,
// etapa atual em azul-marinho.
// A etapa 2 (Pedido) abre no próprio check-in, abaixo da configuração; Pagamento e Acompanhar seguem na Acquafy Account.

export default async function FlowHeader({ step = 1 }: { step?: 1 | 2 | 3 | 4 }) {
  const T = await getT();
  const link = "rounded-[4px] px-[12px] py-[4px] font-heavy text-[14px] leading-[24px] text-v-ink transition-colors hover:bg-v-sky";
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[56px] border-b border-v-line bg-white">
      <div className="flex h-full items-center gap-[16px] px-[clamp(16px,3.333vw,48px)]">
        <a href="/" aria-label={T("Acquafy · voltar ao site")} className="shrink-0">
          <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
        </a>
        <FlowSteps step={step} />
        <nav aria-label={T("Conta")} className="ml-auto flex shrink-0 items-center gap-[4px]">
          {/* "Escolher outro" fora por enquanto: no check-in já aparecem todos os produtos da linha */}
          <a href={FLOW_LINKS.pedidos} className={link}>{T("Meus pedidos")}</a>
          <a href={FLOW_LINKS.ajuda} className={`${link} hidden sm:inline-block`}>{T("Ajuda")}</a>
        </nav>
      </div>
    </header>
  );
}
