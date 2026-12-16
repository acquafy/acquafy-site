"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/**
 * The order form inside the website's product page (an iframe of /app/pedido?embed=1, same origin): no header and no
 * product picture. It tells the page its height and follows the model, colour and payment type chosen there with a soft
 * navigation, so what the customer already typed stays. Website side: components/checkin/OrderStep.tsx.
 */
export function OrderEmbed({ quantity, children }: { quantity: number; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();

  useEffect(() => {
    const el = root.current;
    if (!el || window.parent === window) return;
    const payTop = () => {
      const pay = document.getElementById("pagar");
      return pay ? pay.getBoundingClientRect().top - el.getBoundingClientRect().top : el.offsetHeight;
    };
    const tell = () => window.parent.postMessage({ type: "acquafy-order-height", height: el.offsetHeight, pay: payTop() }, window.location.origin);
    const observer = new ResizeObserver(tell);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== "acquafy-order-config") return;
      const params = new URLSearchParams(String(e.data.search));
      params.set("quantity", String(quantity));
      params.set("embed", "1");
      router.replace("/pedido?" + params.toString(), { scroll: false });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [quantity, router]);

  return (
    <main id="conteudo" ref={root} data-order-embed className="flow flow-embed @container flex flex-col gap-4 [&>*]:shrink-0">
      {children}
    </main>
  );
}
