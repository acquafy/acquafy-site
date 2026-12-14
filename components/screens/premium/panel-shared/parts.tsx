import type { CSSProperties, ReactNode } from "react";
import { A, ATIVO, AZUL, RADIAL, trim } from "../parts";

// Peças comuns às telas de painel com blocos grandes (Maintenance e Water Quality). Medidas em px do Figma.
// A borda de 2 px é desenhada por dentro (anel interno), como o traço "inside" do Figma: não altera as medidas do auto layout.
export const AMBAR = "#ffaa32";
export const VERMELHO = "#f62527";
const RING = "ring-2 ring-inset ring-[rgba(61,148,210,0.8)]";
const RADIAL_AMBAR = "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, rgba(0,0,0,0) 0%, rgba(64,43,13,0.15) 25%, rgba(128,85,25,0.3) 50%, rgba(191,128,38,0.45) 75%, rgba(255,170,50,0.6) 100%)";

/** Ícone SVG numa caixa quadrada; `inset` = sobra do desenho do Figma (ex.: "-11% -6.54%"). `src` = nome do arquivo em /screens/premium. */
export function Icon({ src, size, inset = "0" }: { src: string; size: number; inset?: string }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute" style={{ inset }}>
        <img alt="" src={`${A}/${src}`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Bloco grande (painel) com borda arredondada e degradê radial. */
export function Panel({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative flex w-full shrink-0 rounded-[32px] ${RING} ${className}`} style={{ background: RADIAL, ...style }}>
      {children}
    </div>
  );
}

/** Título do bloco: ícone 60 + texto 48 (e uma ação opcional à direita). */
export function PanelTitle({ icon, inset, children, action, grow = true }: { icon: string; inset: string; children: ReactNode; action?: ReactNode; grow?: boolean }) {
  return (
    <div className="flex w-full shrink-0 items-center gap-[30px]">
      <Icon src={icon} size={60} inset={inset} />
      <p className={`text-[48px] text-pretty ${grow ? "min-w-px flex-[1_0_0]" : "whitespace-nowrap"}`} style={trim}>{children}</p>
      {action}
    </div>
  );
}

/** Cartão pequeno (raio 16) com degradê radial; `tone="aviso"` = âmbar. */
export function Cell({ children, className = "", tone, style }: { children: ReactNode; className?: string; tone?: "aviso"; style?: CSSProperties }) {
  return (
    <div
      className={`relative flex rounded-[16px] ${tone === "aviso" ? "ring-2 ring-inset ring-[#ffaa32]" : RING} ${className}`}
      style={{ background: tone === "aviso" ? RADIAL_AMBAR : RADIAL, ...style }}
    >
      {children}
    </div>
  );
}

/** Barra de progresso (40 de altura): `pct` preenchido, `fill` = cor do preenchimento. */
export function Bar({ pct, fill = AZUL, border = "azul" }: { pct: number; fill?: string; border?: "none" | "azul" | "vermelho" }) {
  return (
    <div className="flex h-[40px] max-h-[40px] w-full shrink-0 flex-col items-start">
      <div className={`relative flex min-h-px w-full flex-[1_0_0] items-stretch rounded-full ${RING}`} style={{ background: RADIAL }}>
        <div
          className={`relative h-full shrink-0 rounded-full ${border === "azul" ? RING : border === "vermelho" ? "ring-2 ring-inset ring-[#f62527]" : ""}`}
          style={{ width: `${pct}%`, background: fill }}
        />
      </div>
    </div>
  );
}

/** Botão de navegação do rodapé (Back, Home, ...): ícone 80 + texto 56. */
export function NavButton({ icon, inset, label }: { icon: string; inset: string; label: string }) {
  return (
    <div className={`relative flex min-w-[400px] shrink-0 items-center justify-center gap-[40px] rounded-[32px] p-[60px] ${RING}`} style={{ background: RADIAL }}>
      <Icon src={icon} size={80} inset={inset} />
      <p className="shrink-0 whitespace-nowrap text-[56px] text-pretty" style={trim}>{label}</p>
    </div>
  );
}

/** Texto de valor verde (ativo). */
export const verde = { ...trim, color: ATIVO } as CSSProperties;
