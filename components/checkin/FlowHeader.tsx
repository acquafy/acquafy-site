import { getT } from "@/lib/i18n-server";
import FlowLang from "./FlowLang";

// Cabeçalho do check-in na identidade V2: barra branca de 56, logo à esquerda e idiomas à direita.
export default async function FlowHeader() {
  const T = await getT();
  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[56px] border-b border-v-line bg-white">
      <div className="flex h-full items-center justify-between gap-[16px] px-[clamp(16px,3.333vw,48px)]">
        <a href="/" aria-label={T("Acquafy · voltar ao site")} className="shrink-0">
          <img alt="Acquafy" src="/site/logo-acquafy.svg" width={158} height={26} className="block h-[26px] w-[158px]" />
        </a>
        <FlowLang />
      </div>
    </header>
  );
}
