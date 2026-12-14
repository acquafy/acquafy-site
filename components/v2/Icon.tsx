import { ICONS } from "./icon-set";

// Ícones da V2: só dos bancos livres do site (components/v2/icon-set.ts, gerado de Hugeicons/Tabler — ver tools/icons
// do site atual). Nada é desenhado à mão. Traço pela regra do sistema de ícones: 1,5px em 30px e 1,2px em 20px
// (0,6 + 0,03 × tamanho), na cor do texto em volta (currentColor).
export default function Icon({ name, size = 24, className = "" }: { name: string; size?: number; className?: string; stroke?: number }) {
  const sw = (0.6 + 0.03 * size) * (24 / size); // a espessura vem em unidades do desenho (24), convertida do tamanho na tela
  const body = (ICONS[name] ?? "").replace(/stroke-width="[^"]*"/g, `stroke-width="${sw.toFixed(2)}"`);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      className={`shrink-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

/** Bandeira do Brasil (a mesma do seletor de idioma do site atual). */
export function FlagBR({ size = 16 }: { size?: number }) {
  return <img alt="" src="/site/flag-br.svg" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
}
