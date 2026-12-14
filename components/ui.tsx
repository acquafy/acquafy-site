import type { ReactNode } from "react";

/** Botões do Figma: "BT PUR" (azul cheio) e "BT AZUL BASE" (contorno roxo). 220 de largura no desktop. */
type BtnProps = { href?: string; children: ReactNode; className?: string; wide?: boolean };

const base =
  "inline-flex min-h-[30px] items-center justify-center overflow-clip rounded-[8px] px-[20px] py-[10px] text-center font-montserrat text-[16px] font-bold leading-[normal] whitespace-nowrap transition-colors";

export function BtnSolid({ href = "#", children, className = "", wide = true }: BtnProps) {
  return (
    <a href={href} className={`${base} ${wide ? "min-w-[220px]" : ""} bg-azul-base-escuro text-off-white hover:bg-[#1b4f72] ${className}`}>
      {children}
    </a>
  );
}

export function BtnOutline({ href = "#", children, className = "", wide = true }: BtnProps) {
  return (
    <a href={href} className={`${base} ${wide ? "min-w-[220px]" : ""} border border-roxo bg-off-white !py-[9px] text-roxo hover:bg-[#eeeefb] ${className}`}>
      {children}
    </a>
  );
}

/** Seção com a margem lateral e a largura máxima do Figma. */
export function Section({ id, children, className = "", inner = "" }: { id?: string; children: ReactNode; className?: string; inner?: string }) {
  return (
    <section id={id} className={`site-gutter w-full ${className}`}>
      <div className={`site-container ${inner}`}>{children}</div>
    </section>
  );
}
