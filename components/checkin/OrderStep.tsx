"use client";

import { useEffect, useRef, useState } from "react";

// Etapa 2 (Pedido) dentro do check-in, logo abaixo da configuração, como na Tesla. O formulário é o da Acquafy Account
// (/app/pedido, mesma origem), sem cabeçalho nem foto (embed=1): conta por código, endereço e taxa continuam lá.
// A página avisa a altura dela; trocar modelo, cor ou tipo de compra atualiza o pedido sem apagar o que foi digitado.
// `onSize`: distância do fechamento (Devido hoje e botões) até o topo do formulário, para a barra de baixo sair quando ele aparece.
export default function OrderStep({ search, title, failed, open, onSize }: { search: string; title: string; failed: string; open: string; onSize: (payTop: number) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => `/app/pedido?${search}&embed=1`);
  const sent = useRef(search);
  const [height, setHeight] = useState(0);
  const [error, setError] = useState(false);
  const size = useRef(onSize);
  useEffect(() => { size.current = onSize; });
  const pay = useRef(0);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== "acquafy-order-height") return;
      pay.current = Number(e.data.pay) || 0;
      setHeight(Math.ceil(Number(e.data.height) || 0));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!height || sent.current === search) return;
    sent.current = search;
    frame.current?.contentWindow?.postMessage({ type: "acquafy-order-config", search }, location.origin);
  }, [search, height]);

  useEffect(() => { if (height) size.current(pay.current); }, [height]);

  // página do pedido fora do ar (ou desligada): mostra o link em vez de um quadro vazio
  const onLoad = () => {
    try {
      setError(!frame.current?.contentDocument?.querySelector("[data-order-embed], [role=status]"));
    } catch {
      setError(true);
    }
  };

  if (error)
    return (
      <p className="rounded-[12px] bg-white p-[16px] text-[14px] leading-[20px] text-[#46506a]">
        {failed} <a href={`/app/pedido?${search}`} className="font-heavy text-[#0233c3] hover:underline">{open}</a>
      </p>
    );
  return (
    <div className="relative">
      {!height && <div role="status" aria-label={title} className="flex h-[280px] items-center justify-center rounded-[16px] bg-white"><span className="size-[24px] animate-spin rounded-full border-2 border-[#dfe7f3] border-t-[#0233c3]" /></div>}
      <iframe ref={frame} src={src} title={title} onLoad={onLoad} scrolling="no" className={`block w-full border-0 ${height ? "" : "pointer-events-none absolute inset-0 h-[280px] opacity-0"}`} style={height ? { height } : undefined} />
    </div>
  );
}
