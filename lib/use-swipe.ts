import { useEffect, useRef, type RefObject } from "react";
import { dragX } from "./drag-x";

/** Blocos que trocam de conteúdo: arrastar para o lado com o dedo passa para o próximo (1) ou volta (-1). O mouse fica
 *  como está, e a rolagem vertical e a pinça continuam do navegador. `off` = bloco que só existe em certos momentos. */
export function useSwipe(ref: RefObject<HTMLElement | null>, step: (d: 1 | -1) => void, off = false) {
  const fn = useRef(step);
  useEffect(() => { fn.current = step; });
  useEffect(() => {
    const el = ref.current;
    if (!el || off) return;
    el.style.touchAction = "pan-y pinch-zoom";
    const stop = dragX(el, {
      accept: (e) => e.pointerType !== "mouse",
      end: (dx, v) => { if (Math.abs(dx) > 40 || Math.abs(v) > 0.3) fn.current(dx < 0 ? 1 : -1); },
    });
    return () => { stop(); el.style.touchAction = ""; };
  }, [ref, off]);
}

/** Abas em fila única: a escolhida (ou a da vez, quando troca sozinha) fica à vista, sem mexer na rolagem da página. */
export function useTabInView(ref: RefObject<HTMLElement | null>, k: number) {
  useEffect(() => {
    const el = ref.current, tab = el?.children[k] as HTMLElement | undefined;
    if (!el || !tab || el.scrollWidth <= el.clientWidth + 1) return;
    const a = el.getBoundingClientRect(), b = tab.getBoundingClientRect();
    el.scrollTo({ left: el.scrollLeft + b.left - a.left - (a.width - b.width) / 2, behavior: "smooth" });
  }, [ref, k]);
}

/** Área fixa ao lado de um painel que rola por dentro (foto do check-in): o dedo sobre ela também rola o painel. */
export function usePanTo(ref: RefObject<HTMLElement | null>, target: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let x = 0, y = 0, t = 0, v = 0, raf = 0, mode: "" | "y" | "no" = "";
    const start = (e: TouchEvent) => {
      cancelAnimationFrame(raf);
      ({ clientX: x, clientY: y } = e.touches[0]);
      t = e.timeStamp; v = 0;
      // dois dedos (pinça) ou foto ampliada (o dedo move a ampliação): não rola
      mode = e.touches.length > 1 || getComputedStyle(e.target as Element).touchAction === "none" ? "no" : "";
    };
    const move = (e: TouchEvent) => {
      const p = e.touches[0], dy = p.clientY - y;
      if (!mode) {
        const dx = p.clientX - x;
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        mode = Math.abs(dy) > Math.abs(dx) ? "y" : "no";
      }
      if (mode !== "y" || !target.current) return;
      target.current.scrollTop -= dy;
      v = 0.6 * (dy / Math.max(1, e.timeStamp - t)) + 0.4 * v;
      y = p.clientY; t = e.timeStamp;
    };
    const end = (e: TouchEvent) => {
      if (mode !== "y" || e.timeStamp - t > 80) return;
      mode = "no";
      let last = performance.now();
      const glide = (now: number) => {
        const dt = Math.max(0, now - last); last = now;
        if (target.current) target.current.scrollTop -= v * dt;
        v *= 0.997 ** dt;
        if (Math.abs(v) > 0.03) raf = requestAnimationFrame(glide);
      };
      raf = requestAnimationFrame(glide);
    };
    const o = { passive: true };
    el.addEventListener("touchstart", start, o);
    el.addEventListener("touchmove", move, o);
    el.addEventListener("touchend", end, o);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); };
  }, [ref, target]);
}
