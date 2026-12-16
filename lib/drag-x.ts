// Arrastar para o lado com o dedo ou o mouse (fileiras e blocos que trocam). Só começa quando o movimento é mais
// horizontal que vertical, então rolar a página e clicar nos botões continuam iguais. Para o dedo, o elemento precisa de
// touch-action: pan-y (o navegador cuida da rolagem vertical e entrega o arraste lateral aqui). O 3D que gira com o dedo (canvas com touch-action próprio) fica de fora.
type Drag = {
  /** false = este toque não é meu (ex.: o dedo já arrasta a lista pelo próprio navegador). */
  accept?: (e: PointerEvent) => boolean;
  start?: () => void;
  move?: (dx: number) => void;
  /** dx = quanto andou; v = velocidade no fim (px/ms). */
  end: (dx: number, v: number) => void;
};

export function dragX(el: HTMLElement, { accept, start, move, end }: Drag) {
  let id = -1, x0 = 0, y0 = 0, on = false, lastX = 0, lastT = 0, v = 0, dragged = false;

  const down = (e: PointerEvent) => {
    dragged = false;
    if (!e.isPrimary || e.button || (e.target as Element).closest("canvas[style*=touch-action], input, select, textarea") || (accept && !accept(e))) return;
    id = e.pointerId;
    x0 = lastX = e.clientX;
    y0 = e.clientY;
    lastT = e.timeStamp;
    v = 0;
    on = false;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) { id = -1; return; }
      on = dragged = true;
      el.setPointerCapture(id);
      el.style.cursor = "grabbing";
      start?.();
    }
    const dt = e.timeStamp - lastT;
    if (dt > 0) v = 0.6 * ((e.clientX - lastX) / dt) + 0.4 * v;
    lastX = e.clientX;
    lastT = e.timeStamp;
    move?.(dx);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1;
    if (!on) return;
    on = false;
    el.style.cursor = "";
    end(lastX - x0, e.timeStamp - lastT > 80 ? 0 : v);
  };
  // soltar em cima de um botão depois de arrastar não é um clique; foto e link não saem "pendurados" no mouse
  const click = (e: MouseEvent) => {
    if (!dragged) return;
    dragged = false;
    e.preventDefault();
    e.stopPropagation();
  };
  const noGhost = (e: DragEvent) => e.preventDefault();

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("click", click, true);
  el.addEventListener("dragstart", noGhost);
  return () => {
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
    el.removeEventListener("dragstart", noGhost);
  };
}
