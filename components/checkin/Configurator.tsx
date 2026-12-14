"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Product3D from "../site/Product3D";
import { model3d, panelFor } from "@/lib/models3d";
import { HEX } from "@/lib/demo";
import { alignTop } from "@/lib/align-top";
import { useT } from "@/components/v2/LangProvider";
import {
  HAS_COMPRESSOR, MEDIA_EXTRA, ORDER_FEE_BRL, SPECS, STOCK_URL, TXT, cm, filterSet, formatBRL, leaseBRL, lineOf, orderHref, priceBRL, versionName, type Family,
} from "@/lib/checkin";

// Check-in (configurador) na linguagem do site NEW. Mesma função do check-in atual (components/CheckinProduct.tsx):
// versão, Lease ou Compra, cor, ficha técnica, filtros, garantias, disponibilidade, link para compartilhar
// e o pedido, que segue para a Acquafy Account. A URL guarda modelo, cor e pagamento.

type Pay = "lease" | "compra";
type Stock = { madeToOrderWeeks: number; rows: { product_id: string; color: string; available: boolean; ship_days: number }[] };

const Chevron = ({ open = false, className = "" }: { open?: boolean; className?: string }) => (
  <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden className={`shrink-0 transition-transform ${open ? "rotate-180" : ""} ${className}`}>
    <path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
// Sim / Não da ficha técnica, como no site atual: círculo com ✓ (azul-marinho) ou ✕ (vermelho)
const Yes = ({ on }: { on: boolean }) => {
  const T = useT();
  return on ? (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-label={T("Sim")} className="text-v-ink"><circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M6.5 10.3l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-label={T("Não")} className="text-[#d64545]"><circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M7.2 7.2l5.6 5.6M12.8 7.2l-5.6 5.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
  );
};

// Paleta do site novo (V2): azul-marinho nos textos e destaques, fundos azul bem claro, linhas claras; o azul da marca
// só no botão de pedido (Encomendar)
const card = "rounded-[16px] border border-v-line bg-white";
const h2 = "text-center font-heavy text-[18px] leading-[24px] text-v-ink";
const small = "text-[14px] leading-[20px] text-v-muted";

export default function Configurator({ family: start }: { family: Family }) {
  const T = useT();
  // textos fixos traduzidos (as funções de TXT continuam as mesmas; os textos delas vão pelo T no uso)
  const X = T(TXT);
  // todos os produtos da linha do produto pedido (o botão de pedido de cada linha cai aqui)
  const line = lineOf(start.slug);
  const [fi, setFi] = useState(() => Math.max(0, line.families.findIndex((f) => f.slug === start.slug)));
  const family = line.families[fi] ?? start;
  const colors = family.colors ?? [];
  const [vi, setVi] = useState(0);
  const [ci, setCi] = useState(0); // como no site atual: a primeira cor da família
  const [pay, setPay] = useState<Pay>("lease");
  const [slide, setSlide] = useState(0);
  const [ficha, setFicha] = useState(false);
  const [beneficios, setBeneficios] = useState(false);
  const [section, setSection] = useState("produto");
  const [summaryOn, setSummaryOn] = useState(false);
  const [stock, setStock] = useState<Stock | null>(null);
  const [copied, setCopied] = useState(false);
  const [urlRead, setUrlRead] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});

  const v = family.variants[vi] ?? family.variants[0];
  const pick = (f: number, k: number) => {
    setFi(f);
    setVi(k);
    setCi((c) => Math.min(c, Math.max(0, (line.families[f].colors?.length ?? 1) - 1)));
  };
  const spec = SPECS[v.id] ?? SPECS["neo-fit"];
  const specT = T(spec);
  const colour = colors[ci];
  const slides = v.slides?.[ci] ?? [];
  const images = slides.length ? slides : [v.img];
  const lease = pay === "lease";
  const price = (id: string) => (lease ? `${formatBRL(leaseBRL(id))}${X.perMonth}` : formatBRL(priceBRL(id)));
  const fs = T(filterSet(spec.filtragem.includes("RO")));
  // 3D do corpo da família (mesmo da página da linha); a tela muda com a versão (Standard, SPARK, SPARK H₂)
  const base3d = family.variants[0].id;
  const m0 = model3d(family.slug === "acquafy-media" ? "/site/acquafy-media-totem.webp" : `/img/p/${base3d}.webp`);
  const suf3d = v.id.slice(base3d.length);
  const m3 = m0 && { ...m0, screen: m0.screen?.includes("/panel-") ? panelFor(m0.screen, suf3d) : m0.screen && suf3d ? m0.screen.replace(".webp", `${suf3d}.webp`) : m0.screen };
  const href = orderHref({ product: v.id, lease, image: images[0], color: colour?.name });

  // Link compartilhável: ?modelo, ?cor e ?pagamento são lidos na chegada e depois mantidos em dia
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let fam = family;
    line.families.forEach((f, k) => {
      const m = f.variants.findIndex((x) => x.id === q.get("modelo"));
      if (m >= 0) { setFi(k); setVi(m); fam = f; }
    });
    const c = (fam.colors ?? []).findIndex((x) => x.slug === q.get("cor"));
    if (c >= 0) setCi(c);
    if (q.get("pagamento") === "compra") setPay("compra");
    else if (q.get("pagamento") === "locacao") setPay("lease");
    setUrlRead(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lido uma vez, na chegada
  }, []);
  useEffect(() => {
    if (!urlRead) return;
    const q = new URLSearchParams(location.search);
    q.set("modelo", v.id);
    if (colour && colors.length > 1) q.set("cor", colour.slug);
    else q.delete("cor");
    q.set("pagamento", lease ? "locacao" : "compra");
    history.replaceState(history.state, "", `/buy/checkin-${family.slug}?${q}`);
  }, [urlRead, family.slug, v.id, colour, colors.length, lease]);

  // Disponibilidade (estoque do portal). Sem resposta, a linha simplesmente não aparece. Só para compra.
  useEffect(() => {
    let live = true;
    fetch(STOCK_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && d?.rows && setStock(d))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  const stockRow = stock?.rows.find((r) => r.product_id === v.id && r.color === (colour?.name ?? "") && r.available) ?? stock?.rows.find((r) => r.product_id === v.id && r.color === "" && r.available);
  const availability = stock && !lease ? (stockRow ? T("Disponível agora · entrega em até {d} dias").replace("{d}", String(stockRow.ship_days)) : T("Sob encomenda · entrega em cerca de {w} semanas").replace("{w}", String(stock.madeToOrderWeeks))) : null;

  // A barra fixa de baixo some quando o resumo do pedido está na tela
  useEffect(() => {
    const el = summary.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSummaryOn(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Seção do painel na tela: filtros e garantias trocam a foto pelo banner dos filtros
  const spy = useCallback(() => {
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    const h = panel.current?.clientHeight ?? innerHeight;
    let best = "produto", bestTop = Infinity, past = "produto", pastTop = -Infinity;
    for (const [k, el] of Object.entries(refs.current)) {
      if (!el) continue;
      const t = el.getBoundingClientRect().top - top;
      if (t >= 0 && t < h * 0.6 && t < bestTop) { best = k; bestTop = t; }
      if (t < 0 && t > pastTop) { past = k; pastTop = t; }
    }
    // no fim da rolagem vale a última seção (o resumo nunca chega ao alto do painel)
    const el = panel.current && matchMedia("(min-width: 900px)").matches ? panel.current : document.documentElement;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) return setSection("resumo");
    setSection(bestTop < Infinity ? best : past);
  }, []);
  useEffect(() => {
    const p = panel.current;
    const desktop = matchMedia("(min-width: 900px)");
    const target: HTMLElement | Window = desktop.matches && p ? p : window;
    target.addEventListener("scroll", spy, { passive: true });
    return () => target.removeEventListener("scroll", spy);
  }, [spy]);
  const banner = section === "filtros" || section === "garantias";

  useEffect(() => setSlide(0), [fi, vi]);

  async function share() {
    try {
      if (navigator.share) return await navigator.share({ title: `Acquafy ${v.name}`, url: location.href });
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelado ou sem permissão */
    }
  }

  const swatches = (size: "sm" | "lg") =>
    colors.map((c, k) => (
      <li key={c.slug}>
        <button
          type="button"
          aria-pressed={k === ci}
          aria-label={T(c.name)}
          title={T(c.name)}
          onClick={() => setCi(k)}
          className={`grid place-items-center rounded-full border-2 transition-colors ${size === "lg" ? "size-[52px]" : "size-[32px]"} ${k === ci ? "border-v-ink" : "border-transparent hover:border-v-line"}`}
        >
          <span className={`rounded-full border border-black/10 ${size === "lg" ? "size-[42px]" : "size-[24px]"}`} style={{ backgroundImage: c.gradient }} />
        </button>
      </li>
    ));

  return (
    <div className="min-[900px]:flex min-[900px]:h-[calc(100svh-56px-76px)]">
      {/* ── Foto (esquerda) ─────────────────────────────────────────── */}
      <div className="relative h-[clamp(300px,52svh,520px)] overflow-hidden bg-white min-[900px]:h-auto min-[900px]:flex-1">
        <Gallery lead={m3 && <Product3D swap drag colour={colors.length ? HEX[colour?.slug ?? ""] ?? null : null} model={m3} co2={/spark/i.test(v.id)} label={v.name.replace(/^Neo /, "")} fallback={images[0]} alt={v.name} active={!banner} className="h-full w-full" />} images={m3 ? [] : images} name={v.name} slide={slide} setSlide={setSlide} tall={family.slug === "neo-max" || family.slug === "acquafy-media"} hidden={banner} />
        <img
          alt={X.filtros}
          src={fs.banner}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${banner ? "opacity-100" : "pointer-events-none opacity-0"}`}
        />
      </div>

      {/* ── Painel (direita) ────────────────────────────────────────── */}
      <div ref={panel} className="bg-v-mist min-[900px]:w-[440px] min-[900px]:shrink-0 min-[900px]:overflow-y-auto min-[900px]:border-l min-[900px]:border-v-line">
        <div className="flex flex-col gap-[20px] px-[clamp(16px,2.2vw,32px)] pb-[120px] pt-[28px] min-[900px]:pb-[32px]">
          <h1 className="font-heavy text-[clamp(26px,2.2vw,32px)] leading-[1.15] tracking-[-0.02em] text-v-ink">{v.name}</h1>

          {/* Leasing · Encomendar · Financiar (em breve): abas com linha, como no site atual */}
          <div role="tablist" aria-label={T("Forma de pagamento")} className="-mt-[4px] grid grid-cols-3 border-b border-v-line">
            {(
              [
                ["lease", X.lease],
                ["compra", X.compra],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={pay === k}
                onClick={() => setPay(k)}
                className={`-mb-px border-b-2 py-[10px] font-heavy text-[14px] leading-[20px] transition-colors ${pay === k ? "border-v-ink text-v-ink" : "border-transparent text-v-muted hover:text-v-ink"}`}
              >
                {label}
              </button>
            ))}
            <span aria-disabled="true" title={X.emBreve} className="cursor-default py-[10px] text-center font-heavy text-[14px] leading-[20px] text-v-muted/50">
              {X.financiar}
            </span>
          </div>

          {/* Produtos da linha. Essentials: lista única. Professional e Platinum: o modelo e, embaixo, a versão. */}
          <section ref={(el) => { refs.current.produto = el; }} aria-label={T("Produto")} className="flex flex-col gap-[8px]">
            {!line.flat && line.families.length > 1 && (
              <div role="radiogroup" aria-label={T("Modelo")} className="mb-[8px] grid gap-[8px]" style={{ gridTemplateColumns: `repeat(${line.families.length}, minmax(0, 1fr))` }}>
                {line.families.map((f, k) => (
                  <button
                    key={f.slug}
                    type="button"
                    role="radio"
                    aria-checked={k === fi}
                    onClick={() => pick(k, Math.min(vi, f.variants.length - 1))}
                    className={`press whitespace-nowrap rounded-[12px] border px-[4px] py-[12px] text-center font-heavy text-[13px] leading-[20px] text-v-ink transition-colors ${k === fi ? "border-v-ink bg-v-sky shadow-[inset_0_0_0_1px_#0b1d4a]" : "border-v-line bg-white hover:border-v-ink/40"}`}
                  >
                    {T(f.title)}
                  </button>
                ))}
              </div>
            )}
            <div role="radiogroup" aria-label={line.flat ? T("Modelo") : T("Versão")} className="flex flex-col gap-[8px]">
              {(line.flat ? line.families.map((f, k) => ({ f, k })) : [{ f: family, k: fi }]).flatMap(({ f, k: fk }) =>
                f.variants.map((x, k) => {
                  const on = fk === fi && k === vi;
                  const many = line.flat ? line.families.reduce((n, g) => n + g.variants.length, 0) > 1 : f.variants.length > 1;
                  return (
                    <button
                      key={x.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => pick(fk, k)}
                      className={`press flex items-center justify-between gap-[16px] rounded-[12px] border px-[16px] py-[12px] text-left transition-colors ${on ? "border-v-ink bg-v-sky shadow-[inset_0_0_0_1px_#0b1d4a]" : "border-v-line bg-white hover:border-v-ink/40"}`}
                    >
                      <span>
                        <span className="block font-heavy text-[15px] leading-[20px] text-v-ink">{line.flat ? x.name : T(versionName(f, x))}</span>
                        {many && x.desc && <span className={`block ${small}`}>{T(x.desc)}</span>}
                      </span>
                      <span className="shrink-0 text-right font-heavy text-[15px] leading-[20px] text-v-ink">{price(x.id)}</span>
                    </button>
                  );
                }),
              )}
            </div>
            {lease && <p className={small}>{X.finNote}</p>}
          </section>

          {/* Ficha técnica: quadro com faixa de título e "Demais funcionalidades" no pé */}
          <section aria-labelledby="ck-ficha" className={`${card} overflow-hidden`}>
            <h2 id="ck-ficha" className="bg-v-sky py-[10px] text-center font-heavy text-[13px] text-v-ink">{X.ficha}</h2>
            <dl className="divide-y divide-v-line border-t border-v-line text-[14px] leading-[20px]">
              <Row k={T("Formato")} v={specT.formato} />
              <Row k={T("Dimensões (A×L×P)")} v={`${cm(spec.dim[0])} × ${cm(spec.dim[1])} × ${cm(spec.dim[2])}cm`} />
              <Row k={T("Tanque")} v={spec.tanque === "—" ? <Yes on={false} /> : specT.tanque} />
              <Row k={T("Sistema de Filtragem")} v={specT.filtragem} />
              <Row k={T("Temperaturas")} v={specT.temperaturas} />
              <Row k={T("Água com Gás")} v={<Yes on={spec.gas} />} />
              <Row k={T("Água Hidrogenada")} v={<Yes on={spec.h2} />} />
              {ficha && (
                <>
                  {spec.moldura && <Row k={T("Moldura (A×L)")} v={`${cm(spec.moldura[0])} × ${cm(spec.moldura[1])}cm`} />}
                  <Row k={T("Painel")} v={specT.painel} />
                  <Row k={T("App")} v={<Yes on={spec.app} />} />
                  <Row k="AI + IoT" v={<Yes on={spec.iot} />} />
                  <Row k="Wi-Fi + Bluetooth 5.3" v={<Yes on={spec.wifi} />} />
                  <Row k="UV LED" v={<Yes on={spec.uv} />} />
                  <Row k={T("Compressor Inverter")} v={<Yes on={HAS_COMPRESSOR(v.id)} />} />
                  <Row k={T("Material")} v={specT.material} />
                  {v.id === "acquafy-media" && T(MEDIA_EXTRA).map(([a, b]) => <Row key={a} k={a} v={b} />)}
                </>
              )}
            </dl>
            <button type="button" aria-expanded={ficha} onClick={(e) => { setFicha((o) => !o); alignTop(e.currentTarget.closest("section")); }} className="flex w-full items-center justify-between border-t border-v-line bg-v-mist px-[16px] py-[12px] font-heavy text-[14px] text-v-ink hover:bg-v-sky">
              {ficha ? X.menos : X.mais}
              <Chevron open={ficha} />
            </button>
          </section>

          {/* Cores (só quando há mais de uma) */}
          {colors.length > 1 && (
            <section ref={(el) => { refs.current.cores = el; }} aria-labelledby="ck-cores" className="border-t border-v-line pt-[20px] text-center">
              <h2 id="ck-cores" className="font-heavy text-[12px] text-v-muted">{X.cores}</h2>
              <p className="mt-[2px] font-heavy text-[18px] leading-[24px] text-v-ink" aria-live="polite">{colour && T(colour.name)}</p>
              <ul className="mt-[12px] flex flex-wrap justify-center gap-[10px]" aria-label={X.cores}>{swatches("lg")}</ul>
            </section>
          )}

          {/* Filtros */}
          <section ref={(el) => { refs.current.filtros = el; }} aria-labelledby="ck-filtros" className={`${card} p-[20px]`}>
            <h2 id="ck-filtros" className={h2}>{X.filtros}</h2>
            <p className="mt-[8px] text-center text-[14px] leading-[20px] text-v-text">{fs.description}</p>
            <ul className="mt-[12px] flex flex-col gap-[8px]">
              {fs.bullets.map((b) => (
                <li key={b.bold} className="flex gap-[8px] text-[14px] leading-[20px] text-v-text">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="mt-[2px] shrink-0 text-v-ink"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span><span className="font-heavy text-v-ink">{b.bold}</span>{b.text}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-[16px] grid grid-cols-4 gap-[8px]" aria-label={T("Filtros incluídos")}>
              {fs.filters.map((f) => (
                <li key={f.code} className="flex flex-col items-center rounded-[12px] bg-v-sky px-[4px] pb-[8px] pt-[10px] text-center">
                  <img alt="" src={f.img} loading="lazy" className="h-[56px] w-full object-contain" />
                  <span className="mt-[6px] font-heavy text-[12px] leading-[16px] text-v-ink">{f.code}</span>
                </li>
              ))}
            </ul>
            <div className="mt-[16px] overflow-hidden rounded-[12px] border border-v-line">
              <button type="button" aria-expanded={beneficios} onClick={(e) => { setBeneficios((o) => !o); alignTop(e.currentTarget.parentElement); }} className="flex w-full items-center justify-between bg-v-mist px-[16px] py-[12px] font-heavy text-[14px] text-v-ink hover:bg-v-sky">
                {X.beneficios}
                <Chevron open={beneficios} />
              </button>
              {beneficios && (
                <ul className="flex flex-col gap-[12px] p-[16px]">
                  {fs.filters.map((f) => (
                    <li key={f.code}>
                      <p className="font-heavy text-[14px] leading-[20px] text-v-ink">{f.title}</p>
                      <p className="text-[14px] leading-[20px] text-v-text">{f.desc}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Garantias */}
          <section ref={(el) => { refs.current.garantias = el; }} aria-labelledby="ck-garantias" className={`${card} p-[20px]`}>
            <h2 id="ck-garantias" className={h2}>{X.garantias}</h2>
            <ul className="mt-[12px] flex flex-col gap-[8px]">
              {[
                [X.garantiaTitulo, X.garantiaDesc, "M9 1L1 4.5V9.5C1 14.1 4.5 18.3 9 19.5C13.5 18.3 17 14.1 17 9.5V4.5L9 1Z"],
                [X.vidaTitulo, X.vidaDesc, "M9 1C9 1 2 5 2 10.5C2 14 5.1 17 9 17C12.9 17 16 14 16 10.5C16 5 9 1 9 1Z"],
              ].map(([t, d, path]) => (
                <li key={t} className="flex gap-[12px] rounded-[12px] border border-v-line p-[14px]">
                  <span className="grid size-[36px] shrink-0 place-items-center rounded-[10px] bg-v-sky text-v-ink">
                    <svg width="18" height="20" viewBox="-1 -1 20 22" aria-hidden><path d={path} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                  </span>
                  <span>
                    <span className="block font-heavy text-[14px] leading-[20px] text-v-ink">{t}</span>
                    <span className="block text-[14px] leading-[20px] text-v-text">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Resumo do pedido */}
          <section ref={(el) => { refs.current.resumo = el; summary.current = el as HTMLDivElement | null; }} aria-labelledby="ck-resumo" className={`${card} flex flex-col gap-[12px] p-[20px]`}>
            <div className="flex items-center justify-between gap-[12px]">
              <h2 id="ck-resumo" className="font-heavy text-[18px] leading-[24px] text-v-ink">{X.resumo}</h2>
              <button type="button" onClick={share} className="rounded-[10px] border border-v-line px-[12px] py-[4px] font-heavy text-[14px] text-v-ink hover:border-v-ink">
                <span aria-live="polite">{copied ? X.copied : X.share}</span>
              </button>
            </div>
            <div className="flex items-start justify-between gap-[12px] rounded-[12px] border border-v-line p-[14px]">
              <span className="min-w-0">
                <span className="block font-heavy text-[15px] leading-[20px] text-v-ink">{v.name}</span>
                <span className={`block ${small}`}>{[colour && T(colour.name), lease ? X.lease : X.compra].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-heavy text-[17px] leading-[24px] text-v-ink">{price(v.id)}</span>
                {lease && <span className={`block ${small}`}>{X.parcelaDesc}</span>}
              </span>
            </div>
            {availability && <p className={`font-heavy text-[14px] ${stockRow ? "text-[#2a7a46]" : "text-v-muted"}`}>{availability}</p>}
            <div className="flex items-center justify-between gap-[12px] rounded-[12px] bg-v-sky px-[14px] py-[12px]">
              <span className="font-heavy text-[14px] text-v-ink">{X.taxa}</span>
              <span className="font-heavy text-[15px] text-v-ink">{formatBRL(ORDER_FEE_BRL)}</span>
            </div>
            <p className={small}>{lease ? X.leaseNote : X.purchase}</p>
            <a href={href} className="press flex w-full items-center justify-center rounded-[10px] bg-azul px-[20px] py-[13px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover">{X.encomendar}</a>
          </section>
        </div>
      </div>

      {/* ── Barra fixa: nome, cores, preço e Encomendar (como no site atual) ── */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-v-line bg-white/95 backdrop-blur-md">
        <div className="flex h-[76px] items-center gap-[16px] px-[clamp(16px,2.2vw,40px)]">
          <div className="hidden min-w-0 flex-1 min-[900px]:block">
            <p className="truncate font-heavy text-[18px] leading-[24px] text-v-ink">{v.name}</p>
            <p className={`truncate ${small}`}>
              {[colour && colors.length > 1 ? T(colour.name) : null, spec.filtragem.includes("RO") ? T("Filtro RO") : T("Filtro UF")].filter(Boolean).join(" · ")}
            </p>
          </div>
          {colors.length > 1 && <ul className="hidden items-center gap-[4px] min-[1100px]:flex" aria-label={X.cores}>{swatches("sm")}</ul>}
          <div className="min-w-0 flex-1 min-[900px]:ml-[24px] min-[900px]:flex-none min-[900px]:text-right">
            <p className="font-heavy text-[18px] leading-[24px] text-v-ink">{price(v.id)}</p>
            {lease && <p className={small}>{X.parcelaDesc}</p>}
          </div>
          <a href={href} className="press flex w-[160px] shrink-0 items-center justify-center rounded-[10px] bg-azul px-[16px] py-[12px] font-heavy text-[15px] text-white transition-colors hover:bg-azul-hover">{X.encomendar}</a>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center divide-x divide-v-line">
      <dt className="px-[16px] py-[10px] font-heavy text-v-ink">{k}</dt>
      <dd className="px-[16px] py-[10px] text-v-text">{v}</dd>
    </div>
  );
}

/** Fotos da versão/cor: setas, bolinhas e zoom (clique amplia; o mouse ou o dedo escolhe a parte; novo clique volta). */
function Gallery({ lead, images, name, slide, setSlide, tall, hidden }: { lead?: React.ReactNode; images: string[]; name: string; slide: number; setSlide: (n: number) => void; tall: boolean; hidden: boolean }) {
  const T = useT();
  const X = T(TXT);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const off = lead ? 1 : 0; // com 3D, a primeira vista (0) é o produto girando e as fotos vêm depois
  const n = images.length + off;
  const move = (e: React.PointerEvent) => {
    if (!zoom || slide < off) return;
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  useEffect(() => setZoom(false), [slide]);
  return (
    <div className={`absolute inset-0 transition-opacity duration-500 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}>
      <div
        className={`absolute inset-0 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        style={{ touchAction: zoom ? "none" : "pan-y" }}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={(e) => e.pointerType === "mouse" && setZoom(false)}
        onClick={(e) => {
          if (slide < off) return;
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
          setZoom((z) => !z);
        }}
      >
        {images.map((src, k) => (
          <img
            key={src}
            alt={k + off === slide ? T("{nome} · {k} de {n}").replace("{nome}", name).replace("{k}", String(k + off + 1)).replace("{n}", String(n)) : ""}
            aria-hidden={k + off !== slide}
            src={src}
            loading={k === 0 ? "eager" : "lazy"}
            style={{ transformOrigin: origin }}
            className={`absolute inset-0 m-auto size-full object-contain p-[clamp(16px,4vw,48px)] transition-[opacity,transform] duration-500 ${tall ? "" : "min-[900px]:max-h-[640px]"} ${k + off === slide ? "opacity-100" : "opacity-0"} ${k + off === slide && zoom ? (tall ? "scale-[4]" : "scale-[2.5]") : "scale-100"}`}
          />
        ))}
      </div>
      {lead && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${slide === 0 ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-hidden={slide !== 0}>
          <div className="absolute inset-0 p-[clamp(8px,2vw,24px)]">{lead}</div>
        </div>
      )}
      {n > 1 && (
        <>
          <button type="button" aria-label={X.imgPrev} onClick={() => setSlide((slide - 1 + n) % n)} className="left-[16px] absolute top-1/2 grid size-[40px] -translate-y-1/2 place-items-center rounded-full border border-v-line bg-white text-v-ink shadow-[0_4px_14px_rgba(11,29,74,.08)] hover:border-v-ink">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <button type="button" aria-label={X.imgNext} onClick={() => setSlide((slide + 1) % n)} className="right-[16px] absolute top-1/2 grid size-[40px] -translate-y-1/2 place-items-center rounded-full border border-v-line bg-white text-v-ink shadow-[0_4px_14px_rgba(11,29,74,.08)] hover:border-v-ink">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5" /></svg>
          </button>
          <div role="tablist" aria-label={T("Fotos")} className="absolute inset-x-0 bottom-[16px] flex justify-center">
            {Array.from({ length: n }, (_, k) => (
              <button key={k} type="button" role="tab" aria-selected={k === slide} aria-label={lead && k === 0 ? T("Produto em 3D") : T("Foto {n}").replace("{n}", String(k - off + 1))} onClick={() => setSlide(k)} className="-my-[8px] grid h-[24px] w-[18px] place-items-center rounded-full">
                <span aria-hidden className={`size-[8px] rounded-full transition-colors ${k === slide ? "bg-v-ink" : "bg-v-ink/20"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
