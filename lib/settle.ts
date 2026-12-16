// Bloco que fica parado enquanto o dedo rola (WheelRow, ProblemSolution, FilterStages, MediaScenes).
// Regra do celular: um arraste = uma mudança, seja qual for a força ou o tamanho do arraste.
//  1. Chegada: a rolagem (inclusive o embalo) para no primeiro ponto do bloco; vindo de baixo, no último.
//  2. Dentro do bloco: o arraste não rola a página; ele passa para o ponto seguinte (ou anterior), uma vez só.
//  3. No último ponto para baixo, ou no primeiro para cima, a página volta a rolar normalmente.
// `stops` = pontos de rolagem de cada mudança, em ordem (vazio = desligado).
import { holdSnap } from "./align-top";

const MOVE = 24; // px de arraste para valer a mudança
const NEAR = 6;

export function settle(stops: () => number[]) {
  const html = document.documentElement;
  let x0 = 0, y0 = 0, goal = 0, mode: "" | "free" | "step" | "side" = "", to: number | null = null, fired = false;
  let down = false, moved = false, freeUntil = 0, prev = window.scrollY, locked = false, timer = 0, busy = 0, leaving = false;
  let aim = -1; // ponto para onde a página está indo: um novo arraste conta a partir dele, sem esperar a animação

  const unlock = () => { locked = false; delete html.dataset.locked; html.style.overflow = ""; prev = window.scrollY; };
  const lock = (y: number) => {
    locked = true;
    html.dataset.locked = "1"; // a rolagem (e o embalo) do navegador para na hora
    html.style.overflow = "hidden";
    window.scrollTo({ top: y, behavior: "instant" });
    prev = y;
    clearTimeout(timer);
    if (!down) timer = window.setTimeout(unlock, 260);
  };

  const onScroll = () => {
    const y = window.scrollY;
    if (locked || performance.now() < busy) { prev = y; return; }
    const byTouch = moved && (down || performance.now() < freeUntil);
    if (byTouch) {
      const s = stops();
      if (s.length > 1) {
        const a = s[0], b = s[s.length - 1];
        // `leaving`: este arraste começou dentro do bloco e está saindo dele
        if (!leaving && prev < a - 1 && y >= a) return lock(a);
        if (!leaving && prev > b + 1 && y <= b) return lock(b);
      }
    }
    prev = y;
  };

  const start = (e: TouchEvent) => {
    down = true; moved = false; fired = false; mode = ""; to = null; leaving = false;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    prev = window.scrollY;
    if (e.touches.length > 1) mode = "free";
  };
  const move = (e: TouchEvent) => {
    const dx = e.touches[0].clientX - x0, dy = y0 - e.touches[0].clientY;
    if (Math.hypot(dx, dy) > 8) moved = true;
    if (!mode) {
      if (Math.hypot(dx, dy) < 4) return;
      const s = stops(), y = window.scrollY;
      if (Math.abs(dx) > Math.abs(dy)) mode = "side";
      else if (s.length < 2 || y < s[0] - NEAR || y > s[s.length - 1] + NEAR || (!locked && (html.style.overflow === "hidden" || document.body.style.overflow === "hidden")) || (e.target as Element).closest?.("[role=dialog]")) mode = "free";
      else {
        let i = 0;
        if (performance.now() < busy && s[aim] !== undefined) i = aim;
        else s.forEach((v, k) => { if (Math.abs(v - y) < Math.abs(s[i] - y)) i = k; });
        goal = i + (dy > 0 ? 1 : -1);
        if (s[goal] === undefined) {
          mode = "free"; leaving = true; aim = -1; busy = 0;
          if (locked) { clearTimeout(timer); unlock(); }
        } else { mode = "step"; to = s[goal]; }
      }
    }
    if (mode !== "step") return;
    if (e.cancelable) e.preventDefault();
    if (fired || to === null || Math.abs(dy) < MOVE) return;
    fired = true;
    aim = goal;
    busy = performance.now() + 900;
    window.scrollTo({ top: to, behavior: "smooth" });
  };
  const end = (e: TouchEvent) => {
    if (e.touches.length) return;
    down = false;
    freeUntil = performance.now() + 3000; // embalo
    // tocou sem arrastar no meio da animação: o toque pode tê-la parado, então ela continua até o ponto
    if (!fired && mode !== "free" && performance.now() < busy) { const y = stops()[aim]; if (y !== undefined) window.scrollTo({ top: y, behavior: "smooth" }); }
    if (locked) { clearTimeout(timer); timer = window.setTimeout(unlock, 260); }
  };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("touchstart", start, { passive: true });
  addEventListener("touchmove", move, { passive: false }); // na janela: vale também quando o dedo começa no menu ou na tarja
  addEventListener("touchend", end, { passive: true });
  addEventListener("touchcancel", end, { passive: true });
  return () => {
    clearTimeout(timer);
    if (locked) unlock();
    removeEventListener("scroll", onScroll);
    removeEventListener("touchstart", start);
    removeEventListener("touchmove", move);
    removeEventListener("touchend", end);
    removeEventListener("touchcancel", end);
  };
}

/** Ímã: quando a rolagem do dedo termina perto da posição ideal, a página desliza até ela. `delta` = quantos px faltam
 *  (positivo = para baixo; null = nada a fazer) e `range` = alcance. Quem está se afastando não é puxado de volta. */
export function magnet(delta: () => { d: number; range: number } | null) {
  let down = false, touched = 0, timer = 0, last = window.scrollY, dir = 1;
  const done = () => {
    if (down || document.documentElement.dataset.locked) return;
    const m = delta();
    if (!m || Math.abs(m.d) < 2) return;
    const toward = Math.sign(m.d) === dir;
    if (Math.abs(m.d) > m.range * (toward ? 0.6 : 0.18)) return;
    touched = 0; // uma vez por gesto
    holdSnap();
    window.scrollTo({ top: window.scrollY + m.d, behavior: "smooth" });
  };
  const wait = () => { clearTimeout(timer); if (touched && performance.now() - touched < 4000) timer = window.setTimeout(done, 130); };
  const onScroll = () => { const y = window.scrollY; if (y !== last) dir = y > last ? 1 : -1; last = y; wait(); };
  const a = () => { down = true; clearTimeout(timer); };
  const b = (e: TouchEvent) => { if (!e.touches.length) { down = false; touched = performance.now(); const m = delta(); if (m && Math.abs(m.d) < m.range) holdSnap(); wait(); } };
  const o = { passive: true };
  addEventListener("scroll", onScroll, o);
  addEventListener("touchstart", a, o);
  addEventListener("touchend", b, o);
  addEventListener("touchcancel", b, o);
  return () => {
    clearTimeout(timer);
    removeEventListener("scroll", onScroll);
    removeEventListener("touchstart", a);
    removeEventListener("touchend", b);
    removeEventListener("touchcancel", b);
  };
}
