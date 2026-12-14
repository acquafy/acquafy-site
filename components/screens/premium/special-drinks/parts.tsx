import type { CSSProperties, ReactNode } from "react";
import { A, AZUL, BORDA, RADIAL, trim } from "../parts";

// Peças das telas Special Drinks e Sparkling (painéis de seleção, botões de opção e botões de navegação).
// Medidas em px do Figma. A borda é desenhada por dentro (sombra interna) para não mudar o tamanho das caixas, como o traço do Figma.
// Os assets ficam em public/screens/premium com o prefixo da tela (`slug`).
export const GLOW = ", 0 0 20px rgba(0,132,255,0.8), 0 0 40px #0084ff";
/** Selecionado: no Figma o brilho aparece por baixo do preenchimento semitransparente, então o fundo é o degradê sobre o azul do brilho. */
export const SELECTED_BG = `${RADIAL}, #0084ff`;
export const edge = (w: number, glow = false): CSSProperties => ({ boxShadow: `inset 0 0 0 ${w}px ${BORDA}${glow ? GLOW : ""}` });

/** Imagem/ícone numa caixa quadrada; `inset` = sobra do desenho no Figma. */
export function Pic({ src, size, inset = "0" }: { src: string; size: number; inset?: string }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute" style={{ inset }}>
        <img alt="" src={`${A}/${src}`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Título da tela (64 branco + 40 azul). `end` = conteúdo à direita (vazio ou selo). */
export function TitleRow({ title, sub, end }: { title: string; sub: string; end?: ReactNode }) {
  return (
    <div className="flex w-full shrink-0 items-center gap-[40px]">
      <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
        <p className="w-full text-[64px]" style={trim}>{title}</p>
        <p className="w-full text-[40px]" style={{ ...trim, color: AZUL }}>{sub}</p>
      </div>
      {end}
    </div>
  );
}

/** Painel com título (ícone 60 + texto 48) e uma faixa de opções. */
export function Panel({ icon, iconInset, title, gap = 60, children }: { icon: string; iconInset: string; title: string; gap?: number; children: ReactNode }) {
  return (
    <div className="relative flex w-full shrink-0 flex-col items-start rounded-[32px] px-[60px] py-[40px]" style={{ background: RADIAL, gap, ...edge(2) }}>
      <div className="flex w-full shrink-0 items-center gap-[30px]">
        <Pic src={icon} size={60} inset={iconInset} />
        <p className="min-w-px flex-[1_0_0] text-pretty text-[48px]" style={trim}>{title}</p>
      </div>
      <div className="flex w-full shrink-0 flex-col items-center">
        <div className="flex w-full shrink-0 items-center gap-[40px]">{children}</div>
      </div>
    </div>
  );
}

/** Botão de opção: ícone, valor (56 branco) e legenda (40 azul). `on` = selecionado (borda 4 e brilho). */
export function OptionTile({ icon, value, label, gap = 40, on = false }: { icon: ReactNode; value: string; label: string; gap?: number; on?: boolean }) {
  return (
    <div className="relative flex min-w-px flex-[1_0_0] flex-col items-center rounded-[32px] px-[30px] py-[40px]" style={{ background: on ? SELECTED_BG : RADIAL, gap, ...edge(on ? 4 : 2, on) }}>
      {icon}
      <p className="shrink-0 whitespace-nowrap text-pretty text-center text-[56px]" style={trim}>{value}</p>
      <p className="w-full text-pretty text-center text-[40px]" style={{ ...trim, color: AZUL }}>{label}</p>
    </div>
  );
}

/** Ícone de copo (63 × 100, foto com sombra leve) dos botões de volume. */
export function Cup({ src }: { src: string }) {
  return (
    <div className="relative flex size-[100px] shrink-0 flex-col items-center justify-center drop-shadow-[0_0_2px_rgba(0,0,0,0.25)]">
      <div className="relative aspect-[19/30] min-h-px flex-[1_0_0]">
        <img alt="" src={`${A}/${src}`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
      </div>
    </div>
  );
}

/** Botão de navegação (Back / Confirm): pílula com ícone 80 e texto 64. */
function NavButton({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="relative flex min-w-[400px] max-w-[500px] shrink-0 items-center justify-center gap-[40px] rounded-full px-[80px] py-[30px]" style={{ background: RADIAL, ...edge(2) }}>
      <Pic src={icon} size={80} inset="0 -7.5%" />
      <p className="shrink-0 whitespace-nowrap text-pretty text-[64px]" style={trim}>{label}</p>
    </div>
  );
}

/** Rodapé: Back à esquerda e Confirm à direita. */
export function NavFooter({ slug }: { slug: string }) {
  return (
    <div className="flex h-[140px] w-full shrink-0 items-center justify-center gap-[100px]">
      <div className="flex min-w-px flex-[1_0_0] items-center justify-between">
        <NavButton icon={`${slug}-ico-arrow-left.svg`} label="Back" />
        <NavButton icon={`${slug}-ico-btn-check.svg`} label="Confirm" />
      </div>
    </div>
  );
}
