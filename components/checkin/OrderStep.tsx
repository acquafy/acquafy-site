"use client";

import type { ZipAddress } from "./zip";
import { useEffect, useRef, useState } from "react";

// Etapa 2 (Pedido) dentro do check-in, logo abaixo da configuração, como na Tesla. O formulário é o da Acquafy Account
// (/app/pedido, mesma origem), sem cabeçalho nem foto (embed=1): dados da conta, cartão e CEP de entrega estão lá.
// A página avisa a altura dela; trocar modelo, cor ou tipo de compra atualiza o pedido sem apagar o que foi digitado.
// `onSize`: o formulário abriu ou mudou de altura.
export default function OrderStep({ search, address, title, failed, open, onSize }: { search: string; address: ZipAddress | null; title: string; failed: string; open: string; onSize: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src] = useState(() => `/app/pedido?${search}&embed=1`);
  const sent = useRef(search);
  const [height, setHeight] = useState(0);
  const [error, setError] = useState(false);
  const size = useRef(onSize);
  useEffect(() => { size.current = onSize; });

  // address found by the postal code above the prices: sent when it changes and whenever the form (re)opens and asks for it
  const sendAddress = useRef(() => {});
  useEffect(() => {
    sendAddress.current = () => { if (address) frame.current?.contentWindow?.postMessage({ type: "acquafy-order-address", address }, location.origin); };
    sendAddress.current();
  }, [address]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "acquafy-order-address-request") return sendAddress.current();
      if (e.data?.type !== "acquafy-order-height") return;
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

  useEffect(() => { if (height) size.current(); }, [height]);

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
