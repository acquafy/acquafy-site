"use client";

import type React from "react";
import type { NavItem } from "@/lib/home-v2";
import { isLive } from "./A";

// Link e regras dos itens do menu, usados pelo cabeçalho (computador) e pelo menu do celular.
export const hasLive = (n: NavItem) => isLive(n.href) || !!n.links?.some((l) => isLive(l.href)) || !!n.more?.some((l) => isLive(l.href)) || !!n.products?.some((p) => isLive(p.more) || isLive(p.buy));
export const bare = (n: NavItem) => !n.links?.length && !n.products?.length && !n.more?.length; // item sem painel

/** Link do cabeçalho: com página, link normal; sem página ainda, mesmo visual dos outros, sem clique e sem hover. */
export function L({ href, className = "", children, target, rel, onPick }: { href?: string; className?: string; children: React.ReactNode; target?: string; rel?: string; onPick?: () => void }) {
  // produto do menu na própria página da linha (?modelo=…): troca o modelo sem recarregar e vai até o Explore
  const samePage = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!href || !href.includes("?modelo=") || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const u = new URL(href, location.href);
    if (u.pathname !== location.pathname) return;
    e.preventDefault();
    history.replaceState(null, "", u.pathname + u.search + u.hash);
    dispatchEvent(new Event("acquafy-modelo"));
    onPick?.();
    document.getElementById(u.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  };
  if (isLive(href))
    return (
      <a href={href} className={className} target={target} rel={rel} onClick={samePage}>
        {children}
      </a>
    );
  return (
    <span aria-disabled="true" className={`${className.replace(/\S*hover:\S+/g, "")} cursor-default select-none`}>
      {children}
    </span>
  );
}
