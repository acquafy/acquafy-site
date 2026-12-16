// Bloco que fica parado enquanto o dedo rola (WheelRow, ProblemSolution): quando a rolagem termina entre dois pontos, a
// página desliza até o próximo na direção do gesto (basta 1/4 do caminho). Antes do primeiro e depois do último não mexe:
// sair do bloco é livre. (O encaixe do CSS não serve: puxa de volta quem já passou do último ponto.)
export function settle(stops: () => number[]) {
  let held = false, timer = 0, rest = window.scrollY;
  const done = () => {
    if (held) return;
    const y = window.scrollY, dir = y >= rest ? 1 : -1;
    rest = y;
    const s = stops();
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i], b = s[i + 1];
      if (y <= a + 1 || y >= b - 1) continue;
      const to = dir > 0 ? (y - a > (b - a) / 4 ? b : a) : b - y > (b - a) / 4 ? a : b;
      rest = to;
      window.scrollTo({ top: to, behavior: "smooth" });
      return;
    }
  };
  const wait = () => { clearTimeout(timer); timer = window.setTimeout(done, 140); };
  const down = () => { held = true; clearTimeout(timer); };
  const up = (e: TouchEvent) => { if (!e.touches.length) { held = false; wait(); } };
  const o = { passive: true };
  addEventListener("scroll", wait, o);
  addEventListener("touchstart", down, o);
  addEventListener("touchend", up, o);
  addEventListener("touchcancel", up, o);
  return () => {
    clearTimeout(timer);
    removeEventListener("scroll", wait);
    removeEventListener("touchstart", down);
    removeEventListener("touchend", up);
    removeEventListener("touchcancel", up);
  };
}
