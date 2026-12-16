"use client";

import { useT } from "@/components/v2/LangProvider";

// Link da V2 que só fica ativo para as páginas já feitas a partir das imagens de referência.
// O resto aparece em cinza claro e não é clicável, até a página existir. Para liberar uma página, acrescente o caminho em LIVE.
export const LIVE = new Set(["/", "/linha/essentials", "/linha/professional", "/linha/platinum", "/corporate-media", "/voice-ai", "/sobre", "/plataforma", "/sustentabilidade", "/expansao-global", "/parceiros", "/waas", "/filtragem", "/contact", "/central-de-suporte", "/termos-de-uso", "/politicas-privacidade"]);

/** O link leva a uma página pronta? Âncoras da própria página (#…) e redes sociais (https) também valem. */
export function isLive(href?: string) {
  if (!href) return false;
  if (href.startsWith("#") || href.startsWith("https://")) return true;
  const path = href.split(/[?#]/)[0];
  // check-in (compra) de cada família: /buy/checkin-<família>, página pronta (app/buy/[produto])
  if (/^\/buy\/checkin-[a-z0-9-]+$/.test(path)) return true;
  return LIVE.has(path);
}

export default function A({ href, className = "", children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  const T = useT();
  if (isLive(href))
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  return (
    <span aria-disabled="true" title={T("Em breve")} className={`${className} pointer-events-none cursor-default select-none opacity-35 grayscale`}>
      {children}
    </span>
  );
}
