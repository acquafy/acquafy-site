"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Icon from "./Icon";
import { alignTop } from "@/lib/align-top";
import { magnet } from "@/lib/settle";
import { useT } from "./LangProvider";

// Tela 07: cada funcionalidade da lista tem a sua tela, no celular com o sistema Acquafy (versões do sistema baseado no
// Interfy, capturadas em public/site/sistema), e blocos com as informações daquela funcionalidade ao lado. Trocam
// sozinhos; ao escolher um item, fica nele. No celular, cada item da lista é um toggle que abre os blocos e a tela dele.
const STEP_MS = 5000;
// tela do sistema para cada funcionalidade: Pedidos, Voz, Consumo, Filtros, Assinatura
const SHOTS = ["solicitar", "home", "financeiro", "purificadores", "contrato"].map((p) => `/site/sistema/phone-${p}.webp`);

type Block = { icon: string; value: string; label: string };
type Module = { title: string; text: string; blocks: Block[] };

const CARD = "rounded-[14px] bg-white shadow-[0_6px_18px_rgba(11,29,74,.06)]";

function Blocks({ mo, stack }: { mo: Module; stack?: boolean }) {
  const [a, ...rest] = mo.blocks;
  // celular (dentro do toggle): ícone ao lado do texto, para o bloco ficar mais baixo
  if (stack)
    return (
      <>
        {mo.blocks.map((b) => (
          <div key={b.value} className={`flex shrink-0 items-center gap-[12px] px-[14px] py-[10px] ${CARD}`}>
            <span className="flex size-[40px] shrink-0 items-center justify-center rounded-full bg-[#eef3fd] text-azul"><Icon name={b.icon} size={22} /></span>
            <div>
              <p className="font-heavy text-[16px] leading-[22px] text-v-ink">{b.value}</p>
              <p className="text-[14px] leading-[20px] text-v-muted">{b.label}</p>
            </div>
          </div>
        ))}
      </>
    );
  return (
    <>
      <div className={`flex flex-col justify-between gap-[10px] p-[clamp(14px,1.6vw,24px)] ${CARD} row-span-2`}>
        <p className="text-[14px] font-heavy leading-[20px] text-azul">{mo.title}</p>
        <div>
          <span className={`flex items-center justify-center rounded-full bg-[#eef3fd] text-azul size-[52px]`}><Icon name={a.icon} size={28} /></span>
          <p className={`font-heavy leading-[1.15] text-v-ink mt-[14px] text-[clamp(20px,1.9vw,28px)]`}>{a.value}</p>
          <p className="mt-[6px] text-[14px] leading-[20px] text-v-muted">{a.label}</p>
        </div>
      </div>
      {rest.map((b) => (
        <div key={b.value} className={`flex flex-col justify-between p-[clamp(14px,1.3vw,18px)] ${CARD}`}>
          <span className="flex size-[40px] items-center justify-center rounded-full bg-[#eef3fd] text-azul"><Icon name={b.icon} size={22} /></span>
          <div className="mt-[10px]">
            <p className="font-heavy text-[16px] leading-[22px] text-v-ink">{b.value}</p>
            <p className="text-[14px] leading-[20px] text-v-muted">{b.label}</p>
          </div>
        </div>
      ))}
    </>
  );
}

// shots: telas próprias de cada item (a página Voice + AI usa outra ordem); sem elas, as da Home
export default function AppShowcase({ modules: modules0, head, actions, shots = SHOTS }: { phone?: string; modules: Module[]; head: ReactNode; actions: ReactNode; shots?: string[] }) {
  const T = useT();
  const modules = T(modules0);
  const [cur, setCur] = useState(0);
  const [hold, setHold] = useState(false); // depois de escolher um item, não troca mais sozinho
  useEffect(() => {
    // no celular os itens abrem e fecham na lista: trocar sozinho moveria a página
    if (hold || !matchMedia("(min-width: 1024px)").matches) return;
    const t = setInterval(() => setCur((k) => (k + 1) % modules.length), STEP_MS);
    return () => clearInterval(t);
  }, [hold, modules.length]);
  // celular: espaço livre entre o botão do item aberto (preso em cima) e o do próximo (preso embaixo); o aparelho cabe nele
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const fit = () => {
      const b = [...ul.querySelectorAll<HTMLElement>("[data-app-item]")];
      const i = b.findIndex((x) => x.getAttribute("aria-expanded") === "true");
      if (i < 0) return;
      const top = document.querySelector<HTMLElement>("[data-line-bar]")?.offsetHeight || 56; // menu ou tarja da linha
      ul.style.setProperty("--top", `${top}px`);
      ul.style.setProperty("--free", `${document.documentElement.clientHeight - top - b[i].offsetHeight - (b[i + 1]?.offsetHeight ?? 0)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(ul);
    addEventListener("resize", fit);
    // ímã: ao soltar o dedo perto do aparelho, a página para com ele centrado entre os dois botões
    const off = magnet(() => {
      const b = [...ul.querySelectorAll<HTMLElement>("[data-app-item]")];
      const i = b.findIndex((x) => x.getAttribute("aria-expanded") === "true");
      const ph = i < 0 ? null : b[i].closest("li")!.querySelector<HTMLElement>("[data-app-phone]");
      if (!ph?.offsetParent) return null;
      const top = parseFloat(ul.style.getPropertyValue("--top")) || 56, free = parseFloat(ul.style.getPropertyValue("--free")) || 0;
      const r = ph.getBoundingClientRect();
      return { d: Math.round((r.top + r.bottom) / 2 - (top + b[i].offsetHeight + free / 2)), range: free };
    });
    return () => { off(); ro.disconnect(); removeEventListener("resize", fit); };
  }, [cur]);

  return (
    <>
      <div className="relative hidden [container-type:inline-size] lg:block">
        {/* grade que ocupa o painel inteiro: blocos da funcionalidade ativa + bloco do celular à direita */}
        <div className="relative h-[max(400px,56.25cqw)] overflow-hidden rounded-[16px] bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)]">
          <div className="absolute inset-0 grid grid-cols-[minmax(0,2fr)_minmax(0,0.9fr)] gap-[clamp(10px,1vw,14px)] p-[clamp(14px,1.6vw,22px)]">
            <div className="grid">
              {modules.map((mo, k) => (
                <div key={mo.title} aria-hidden={k !== cur} className={`col-start-1 row-start-1 grid min-h-[320px] grid-cols-2 grid-rows-2 gap-[clamp(10px,1vw,14px)] transition-opacity duration-500 motion-reduce:transition-none ${k === cur ? "opacity-100" : "pointer-events-none opacity-0"}`}>
                  <Blocks mo={mo} />
                </div>
              ))}
            </div>
            {/* o celular (corpo do aparelho: de 2,1% a 92,5% da altura da imagem e 94% da largura) ocupa o bloco com 14 px de folga,
                centralizado pelo corpo; sombra e reflexo embaixo são complemento e podem passar para a folga (cortados na borda) */}
            <div className="relative overflow-hidden rounded-[14px] bg-white/60 [container-type:size]">
              <div className="absolute left-1/2 top-[calc(50%-0.473*var(--ph))] aspect-[1039/1920] h-[var(--ph)] -translate-x-1/2 drop-shadow-[0_16px_32px_rgba(11,29,74,.25)] [--ph:min(calc((100cqh-28px)/0.904),calc((100cqw-28px)*1920/1039/0.94))]">
                {/* celular com a tela do sistema Acquafy (versões do sistema baseado no Interfy), uma por funcionalidade */}
                {shots.map((src, k) => (
                  <img key={k} alt={k === cur ? T("App Acquafy no celular") : ""} src={T(src)} loading="lazy" className={`absolute inset-0 size-full transition-opacity duration-500 motion-reduce:transition-none ${k === (cur % shots.length) ? "opacity-100" : "opacity-0"}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        {head}
        <ul ref={list} className="mt-[18px] flex flex-col gap-[4px]">
          {modules.map((mo, k) => {
            const open = k === cur;
            return (
              // celular: o botão do item aberto fica preso em cima e o do próximo embaixo; o ímã (magnet) centra o aparelho entre eles
              <li key={mo.title} className={open ? "max-lg:scroll-mt-[8px]" : k === cur + 1 && cur >= 0 ? "max-lg:sticky max-lg:bottom-0 max-lg:z-[6] max-lg:bg-white" : undefined}>
                <button
                  type="button"
                  aria-pressed={open}
                  aria-expanded={open}
                  data-app-item
                  onClick={(e) => { const mob = !matchMedia("(min-width: 1024px)").matches; setCur(open && mob ? -1 : k); setHold(true); if (mob) { const li = e.currentTarget.closest("li")!; li.style.position = "static"; requestAnimationFrame(() => { li.style.position = ""; }); alignTop(li, cur >= 0 && cur < k ? (li.parentElement!.children[cur].lastElementChild as HTMLElement).offsetHeight : 0); } }}
                  className={`-mx-[10px] flex w-[calc(100%+20px)] gap-[10px] rounded-[10px] px-[10px] py-[5px] text-left text-[14px] leading-[20px] text-v-text transition-colors ${open ? "bg-[#eef3fd] max-lg:sticky max-lg:top-[var(--top,56px)] max-lg:z-[5]" : "hover:bg-[#f5f7fb]"}`}
                >
                  <span className="mt-[1px] text-azul"><Icon name="check2" size={18} /></span>
                  <span className="flex-1"><b className="font-heavy text-v-ink">{mo.title}</b> — {mo.text}</span>
                  <span className={`mt-[1px] text-v-muted transition-transform duration-300 lg:hidden ${open ? "rotate-180" : ""}`}><Icon name="chevron" size={18} /></span>
                </button>
                {/* celular: blocos e tela do app dentro do item, um em cima do outro. O aparelho tem prioridade: ocupa
                    a largura do bloco; em tela baixa o conteúdo passa da tela e os botões deste item e do próximo ficam presos em
                    cima e embaixo, sempre à vista */}
                <div className={`grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div inert={!open} className="min-h-0 overflow-hidden">
                    <div className="mt-[8px] mb-[6px] flex min-h-[min(calc(100svh-200px),680px)] flex-col gap-[8px] rounded-[16px] bg-[radial-gradient(120%_90%_at_80%_20%,#ffffff_0%,#eaf2fd_45%,#dce8f8_100%)] p-[10px]">
                      <Blocks mo={mo} stack />
                      {/* o tamanho do aparelho sai da largura do bloco (até 560 px de altura) e cabe inteiro entre os dois botões presos (--free), com folga de 8 + 14 px em cima e embaixo */}
                      <div className="grid flex-1 items-center overflow-hidden rounded-[14px] bg-white/60 [container-type:inline-size]">
                        <div data-app-phone className="relative h-[calc(var(--ph)*0.904+28px)] overflow-hidden" style={{ "--ph": "min(calc((100cqw - 12px) * 1.966), 560px, calc((max(var(--free, 100svh - 200px), 300px) - 44px) / 0.904))" } as CSSProperties}>
                          <img alt={open ? T("App Acquafy no celular") : ""} src={T(shots[k % shots.length])} loading="lazy" className="absolute left-1/2 top-[calc(50%-0.473*var(--ph))] aspect-[1039/1920] h-[var(--ph)] max-w-none -translate-x-1/2 drop-shadow-[0_16px_32px_rgba(11,29,74,.25)]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {actions}
      </div>
    </>
  );
}
