"use client";

import { useEffect, useRef, useState } from "react";

// iPad e iPhone em 3D (modelos reais em public/site/devices, script em public/site/devices3d.js) com as telas do
// sistema Acquafy. A camada ocupa a caixa que o Hero dá (computador: coluna direita do 1440, com a margem lateral;
// celular/tablet: área da cena) e a câmera enquadra o conjunto inteiro nela, em qualquer proporção de tela: nada corta.
// Os dois são UM conjunto: o iPhone à frente, sobre o canto inferior direito do iPad (nunca espalhar). x/y/h são
// relativos ao iPad (h 1; x para a direita, y para baixo, a partir do centro da base); ry = giro (negativo = tela
// virada para o texto). Só monta a versão da tela atual (computador ou celular/tablet).
// Modelos: "Silver Apple iPad 13 Pro M4" e "Apple iPhone 17 Pro Max" (Sketchfab, licença Free Standard: sem crédito).
// up = eixo do modelo que aponta para o alto da tela (o iPad vem em pé: a câmera frontal fica no lado +X).

const ITEMS = [
  { model: "/site/devices/ipad.glb", screenMat: "HlUmGTGdgbnvPsa", up: [1, 0, 0], screen: "/site/sistema/tablet-dashboard.webp", inset: 0.03, lift: 0.002, x: 0, y: 0, h: 1, ry: -0.42, rx: 0.14, shadow: 1.25 },
  { model: "/site/devices/iphone.glb", screenMat: "BsXHDwLKqtDOfrW", screen: "/site/devices/screen-phone.webp", x: 0.56, y: 0.14, z: 0.4, h: 0.85, ry: -0.3, rx: 0.14, shadow: 0.55 },
];

// anéis de luz no chão, sob o conjunto (feitos na cena 3D; o fundo do banner não tem anéis): centro entre os dois
// aparelhos, r = raio em altura do iPad, tilt = inclinação do chão vista pela câmera
const FLOOR = { x: 0.32, y: 0.05, z: 0.15, r: 1.0, tilt: 0.24 };

type API = { mount: (el: HTMLElement, o: unknown) => () => void; preload: (u: string[]) => void };
const api = () => (window as unknown as { AcquafyDevices?: API }).AcquafyDevices;

export default function DeviceMockups({ desk }: { desk: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const f = () => setOn(mq.matches === desk);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [desk]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    let stop: (() => void) | undefined;
    let dead = false;
    const onReady = () => setReady(true);
    el.addEventListener("devices-ready", onReady);
    const go = () => {
      const a = api();
      if (!a || dead || stop) return;
      a.preload(ITEMS.flatMap((i) => [i.model, i.screen]));
      stop = a.mount(el, { fit: true, items: ITEMS, floor: FLOOR });
    };
    if (api()) go();
    else {
      window.addEventListener("acquafy-devices-ready", go, { once: true });
      if (!document.querySelector("script[data-devices3d]")) {
        const s = document.createElement("script");
        s.type = "module";
        s.src = "/site/devices3d.js";
        s.dataset.devices3d = "";
        document.head.appendChild(s);
      }
    }
    return () => {
      dead = true;
      window.removeEventListener("acquafy-devices-ready", go);
      el.removeEventListener("devices-ready", onReady);
      stop?.();
      setReady(false);
    };
  }, [on]);
  return (
    <div
      ref={ref}
      aria-hidden
      className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
