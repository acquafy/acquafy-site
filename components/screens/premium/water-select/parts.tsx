import type { ReactNode } from "react";
import { A, AZUL, BORDA, RADIAL, trim } from "../parts";

// Peças comuns às telas de seleção de água (Hydrogen Water, Natural). Medidas em px do Figma; ver ../Screen.tsx.
// Os arquivos de cada tela ficam em public/screens/premium com o prefixo da tela (`hydrogen-water-…`, `natural-…`).

/** Degradê radial dos cartões em destaque (centro azul-escuro → azul-marinho). */
export const RADIAL_SOLID = "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, #001c45 0%, rgba(1,44,106,0.9) 100%)";
const GLOW = "0 0 20px rgba(0,132,255,0.8), 0 0 40px #0084ff";

/** Imagem de um arquivo da tela dentro de uma caixa quadrada; `inset` = sobra do desenho do Figma. */
export function Pic({ src, size, inset = "0" }: { src: string; size: number; inset?: string }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute" style={{ inset }}>
        <img alt="" src={`${A}/${src}`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Cartão de leitura (ORP, temperatura…): ícone + legenda azul + valor. */
export function ReadoutCard({ icon, inset, label, children }: { icon: string; inset: string; label: string; children: ReactNode }) {
  return (
    <div
      className="relative flex w-[667px] min-w-[384px] shrink-0 items-center gap-[40px] rounded-[32px] border-2 border-solid px-[20px] py-[30px]"
      style={{ borderColor: BORDA, background: RADIAL }}
    >
      <Pic src={icon} size={90} inset={inset} />
      <div className="flex min-h-[85px] shrink-0 flex-col items-start justify-center gap-[25px] whitespace-nowrap">
        <p className="text-[40px]" style={{ ...trim, color: AZUL }}>{label}</p>
        <div className="flex items-start gap-[10px] text-center">{children}</div>
      </div>
    </div>
  );
}

/** Informação com ícone de 70 px e texto em duas linhas (rótulo 32 branco + valor 48). */
export function InfoPlus({ icon, label, value, valueColor = AZUL }: { icon: string; label: ReactNode; value: string; valueColor?: string }) {
  return (
    <div className="flex shrink-0 items-center gap-[40px]">
      <Pic src={icon} size={70} inset="-9.29%" />
      <div className="flex shrink-0 flex-col items-start justify-center gap-[25px] whitespace-nowrap">
        <p className="text-pretty text-[32px]" style={trim}>{label}</p>
        <p className="text-pretty text-[48px]" style={{ ...trim, color: valueColor }}>{value}</p>
      </div>
    </div>
  );
}

/** Opção de volume / concentração: ícone + valor + legenda azul. `selected` = borda 4 px com brilho. */
export function OptionTile({ icon, label, sub, selected, gap }: { icon: ReactNode; label: string; sub: string; selected?: boolean; gap: number }) {
  return (
    <div
      className={`relative flex min-w-px flex-[1_0_0] flex-col items-center self-stretch rounded-[32px] border-solid px-[30px] py-[40px] ${selected ? "border-4" : "border-2"}`}
      style={{ gap, borderColor: BORDA, background: RADIAL, boxShadow: selected ? GLOW : undefined }}
    >
      {icon}
      <p className="shrink-0 whitespace-nowrap text-center text-[56px]" style={trim}>{label}</p>
      <p className="w-full shrink-0 text-pretty text-center text-[40px]" style={{ ...trim, color: AZUL }}>{sub}</p>
    </div>
  );
}

/** Ícone de copo de volume (PNG pequeno, proporção 19:30, sombra leve). */
export function CupIcon({ src }: { src: string }) {
  return (
    <div className="relative flex size-[100px] shrink-0 flex-col items-center justify-center" style={{ filter: "drop-shadow(0 0 2px rgba(0,0,0,0.25))" }}>
      <div className="relative min-h-px flex-[1_0_0] aspect-[19/30]">
        <img alt="" src={`${A}/${src}`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
      </div>
    </div>
  );
}

/** Quadro com ícone e título e uma linha de opções embaixo. */
export function OptionPanel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div
      className="relative flex w-full shrink-0 items-center rounded-[32px] border-2 border-solid"
      style={{ borderColor: BORDA, background: RADIAL }}
    >
      <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[60px] px-[60px] py-[40px]">
        <div className="flex w-full shrink-0 items-center gap-[30px]">
          {icon}
          <p className="min-w-px flex-[1_0_0] text-pretty text-[48px]" style={trim}>{title}</p>
        </div>
        <div className="flex w-full shrink-0 flex-col items-center">
          <div className="flex w-full shrink-0 items-stretch gap-[40px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

function NavButton({ icon, label }: { icon: string; label: string }) {
  return (
    <div
      className="relative flex min-w-[400px] max-w-[500px] shrink-0 items-center justify-center gap-[40px] rounded-full border-2 border-solid px-[80px] py-[30px]"
      style={{ borderColor: BORDA, background: RADIAL }}
    >
      <Pic src={icon} size={80} inset="0 -7.5%" />
      <p className="shrink-0 whitespace-nowrap text-left text-[64px]" style={trim}>{label}</p>
    </div>
  );
}

/** Linha de baixo: Voltar à esquerda, Confirmar à direita. */
export function NavRow({ back, confirm }: { back: string; confirm: string }) {
  return (
    <div className="relative flex w-full shrink-0 items-center justify-center gap-[100px]">
      <div className="flex min-w-px flex-[1_0_0] items-center justify-between">
        <NavButton icon={back} label="Back" />
        <NavButton icon={confirm} label="Confirm" />
      </div>
    </div>
  );
}

/** Foto grande da tela (quadrada) com o conteúdo alinhado embaixo. */
export function PhotoBlock({ src, className = "", children }: { src: string; className?: string; children: ReactNode }) {
  return (
    <div className={`relative flex aspect-square flex-col items-start justify-end px-[30px] py-[40px] ${className}`}>
      <img alt="" src={`${A}/${src}`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
      {children}
    </div>
  );
}
