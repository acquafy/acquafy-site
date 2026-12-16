// Padrão do celular para toggles: ao tocar, a tela para com o bloco no topo (logo abaixo do cabeçalho fixo), mostrando
// o conteúdo de cima para baixo. `shrinkAbove` desconta o que fecha acima ao mesmo tempo (ex.: o item aberto antes).
// No celular quem rola é sempre a página (o painel do checkout só rola sozinho a partir de 900 px).
let anchorTimer = 0;
export function alignTop(el: HTMLElement | null, shrinkAbove = 0) {
  if (!el || matchMedia("(min-width: 1024px)").matches) return;
  // o que fica fixo no topo: nas páginas de linha, a tarja com os botões (que esconde o menu); nas outras, o menu
  // (os dois se revezam durante a rolagem, então conta o mais alto para nenhum cobrir o título)
  const bar = document.querySelector<HTMLElement>("[data-line-bar]");
  const hdr = [...document.querySelectorAll("header")].find((h) => /fixed|sticky/.test(getComputedStyle(h).position));
  const head = Math.max(bar?.offsetHeight ?? 0, bar ? hdr?.offsetHeight ?? 0 : hdr?.getBoundingClientRect().bottom ?? 0);
  const tabs = document.querySelector<HTMLElement>("[data-sticky-tabs]")?.offsetHeight ?? 0; // abas presas embaixo do menu (checkout)
  // a ancoragem do navegador compensaria de novo o que fecha acima (já descontado): desliga até a animação terminar.
  // O snap da página, se voltasse sozinho, puxaria a tela para o topo da seção: só volta quando a pessoa rolar de novo.
  const html = document.documentElement;
  html.style.overflowAnchor = "none";
  clearTimeout(anchorTimer);
  anchorTimer = window.setTimeout(() => { html.style.overflowAnchor = ""; }, 900);
  holdSnap();
  window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - head - tabs - shrinkAbove - 8, behavior: "smooth" });
}

/** Pausa o encaixe (snap) da página até a pessoa rolar de novo: o SnapSections respeita `html.dataset.snapHold`. */
export function holdSnap() {
  const html = document.documentElement;
  if (html.dataset.snapHold) return;
  const prev = html.style.scrollSnapType;
  html.dataset.snapHold = "1"; // SnapSections também respeita (ele refaz o encaixe quando a página muda de altura)
  html.style.scrollSnapType = "none";
  const evs = ["touchstart", "wheel", "keydown"];
  const back = () => { delete html.dataset.snapHold; html.style.scrollSnapType = prev; for (const t of evs) removeEventListener(t, back); };
  setTimeout(() => { for (const t of evs) addEventListener(t, back, { passive: true }); }, 0);
}

/** Centraliza o bloco pai na tela (abaixo do menu fixo) depois de um toque; se o bloco ficar maior que a tela,
 *  centraliza o item tocado (ex.: a pergunta aberta do FAQ), e se nem o item couber, ele fica logo abaixo do menu.
 *  `after` = como o bloco vai ficar quando a animação de abrir/fechar terminar (diferenças em px), para a rolagem
 *  andar junto com a animação até a posição final, sem esperar nem dar tranco. */
export function centerBlock(block: HTMLElement | null, item: HTMLElement | null, after = { block: 0, itemTop: 0, item: 0 }) {
  if (!block) return;
  const html = document.documentElement;
  html.style.overflowAnchor = "none";
  clearTimeout(anchorTimer);
  anchorTimer = window.setTimeout(() => { html.style.overflowAnchor = ""; }, 1200);
  holdSnap();
  const hdr = [...document.querySelectorAll("header")].find((h) => /fixed|sticky/.test(getComputedStyle(h).position));
  const head = Math.max(0, hdr?.getBoundingClientRect().bottom ?? 0);
  const avail = innerHeight - head;
  const fit = (top: number, h: number) => scrollY + top - head - (avail - h) / 2;
  // conta só o conteúdo do bloco (o espaçamento de cima e de baixo da seção é vazio)
  const cs = getComputedStyle(block), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
  const o = block.getBoundingClientRect();
  const bTop = o.top + pt, bH = o.height - pt - pb + after.block;
  let top: number;
  if (bH <= avail || !item) top = fit(bTop, bH);
  else {
    const r = item.getBoundingClientRect();
    const iTop = r.top + after.itemTop, iH = r.height + after.item;
    top = iH <= avail ? fit(iTop, iH) : scrollY + iTop - head - 8;
  }
  window.scrollTo({ top: Math.max(0, Math.min(top, html.scrollHeight + after.block - innerHeight)), behavior: "smooth" });
}
