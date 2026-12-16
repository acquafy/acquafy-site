"use client";

import { useEffect } from "react";

// Encaixe da rolagem em todas as seções das páginas V2 (o mesmo do "Explore a Linha"): ao parar perto de uma seção,
// a página puxa e encaixa ("proximity": no meio de uma seção longa a rolagem fica livre).
// - A seção cabe na tela (abaixo do cabeçalho e, nas páginas de linha, da tarja) → fica centralizada.
// - Não cabe → alinha pelo topo da seção, com o respiro (padding) dela: o conteúdo nunca cola no cabeçalho.
// Para saber se cabe e para centralizar, o padding não conta; sobra pelo menos GAP em cima e embaixo.
// Seções = filhos diretos do <main>.

const HEADER = 56;
const GAP = 12; // folga mínima entre a seção centralizada e as bordas da tela
const BAR = 48; // tarja das páginas de linha (Bar), quando existe

export default function SnapSections() {
  useEffect(() => {
    const html = document.documentElement;
    const main = document.querySelector("main");
    if (!main) return;
    const before = { type: html.style.scrollSnapType, pad: html.style.scrollPaddingTop };
    const top = () => HEADER + (document.querySelector("[data-line-bar]") ? BAR : 0);

    const measure = () => {
      const t = top();
      // toggle aberto no celular (lib/align-top): o encaixe fica pausado até a pessoa rolar de novo
      html.style.scrollSnapType = html.dataset.snapHold ? "none" : "y proximity";
      html.style.scrollPaddingTop = `${t}px`;
      const avail = window.innerHeight - t;
      for (const el of Array.from(main.children) as HTMLElement[]) {
        const cs = getComputedStyle(el);
        if (cs.position === "fixed" || cs.display === "none") continue;
        const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
        const h = el.offsetHeight - pt - pb;
        if (h < 120) continue;
        // seção com bloco que fica parado enquanto o dedo rola (WheelRow, ProblemSolution): o encaixe da seção puxaria a
        // página de volta; lá quem encaixa são os pontos do próprio bloco
        if (el.querySelector("[data-pinned]")) { el.style.scrollSnapAlign = "none"; continue; }
        const fits = h + GAP * 2 <= avail;
        el.style.scrollSnapAlign = fits ? "center" : "start";
        // cabe: a área de encaixe é só o conteúdo (margens negativas tiram o respiro). Não cabe: começa na borda da seção
        el.style.scrollMarginTop = fits ? `${-pt}px` : "0px";
        // seção maior que a tela: a área de encaixe é só o topo (uma tela de altura), senão o navegador deixa rolar
        // livre dentro dela e o topo nunca encaixa
        el.style.scrollMarginBottom = `${-pb - (fits ? 0 : Math.max(0, pt + h - avail))}px`;
      }
    };

    // dedo: o rodapé também é ponto de encaixe; sem ele, a última seção puxava a página de volta e o fim não aparecia
    const foot = matchMedia("(pointer: coarse)").matches ? document.querySelector<HTMLElement>("footer") : null;
    if (foot) foot.style.scrollSnapAlign = "end";

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      html.style.scrollSnapType = before.type;
      html.style.scrollPaddingTop = before.pad;
    };
  }, []);
  return null;
}
