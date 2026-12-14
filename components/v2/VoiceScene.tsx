"use client";

import Product3D from "@/components/site/Product3D";
import { model3d } from "@/lib/models3d";
import Icon from "./Icon";

// Cena do banner do Voice + AI: Neo TOUCH em 3D (girar arrastando), o celular com o app encostado à frente, no canto
// inferior direito (aparelhos sempre juntos), e o balão de fala com o microfone. Medida na largura da cena (cqw).
const BARS = [4, 8, 14, 22, 12, 28, 16, 10, 20, 8];

export default function VoiceScene({ product, phone, quote, className = "" }: { product: string; phone: string; quote: string; className?: string }) {
  const m = model3d(product);
  return (
    <div className={`relative [container-type:size] ${className}`}>
      <div className="absolute left-1/2 top-1/2 aspect-[1/1] w-[min(100cqw,100cqh)] -translate-x-1/2 -translate-y-1/2 [container-type:inline-size]">
        {m ? (
          <Product3D model={m} fallback={product} alt="Acquafy Neo TOUCH" label="TOUCH" drag zoomable={false} align="bottom" className="!absolute bottom-[4%] left-[18%] h-[80%] w-[52%]" imgClassName="object-contain object-bottom" />
        ) : (
          <img alt="Acquafy Neo TOUCH" src={product} className="absolute bottom-[4%] left-[18%] h-[80%] w-[52%] object-contain object-bottom" />
        )}
        <img alt="App Acquafy no celular" src={phone} className="pointer-events-none absolute bottom-[3%] left-[58%] h-[48%] w-auto object-contain drop-shadow-[0_2cqw_3cqw_rgba(11,29,74,.22)]" />
        {/* balão de fala com o microfone e as ondas de voz */}
        <div className="absolute left-[2%] top-[6%] flex max-w-[56%] flex-col items-start gap-[2cqw] [animation:voice-float_6s_ease-in-out_infinite] motion-reduce:animate-none">
          <p className="rounded-[2.4cqw] rounded-bl-[0.6cqw] bg-white/85 px-[3cqw] py-[2cqw] font-heavy text-[max(14px,2.6cqw)] leading-[1.3] text-v-ink shadow-[0_1.6cqw_4cqw_rgba(2,51,195,.14)] backdrop-blur-md">{quote}</p>
          <div className="flex items-center gap-[1.6cqw] pl-[1cqw]">
            <span className="grid size-[max(44px,8cqw)] place-items-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#5b8cff,#0233c3)] text-white shadow-[0_0_0_1.4cqw_rgba(2,51,195,.12),0_1.6cqw_4cqw_rgba(2,51,195,.35)]">
              <Icon name="mic" size={28} className="size-[55%]" />
            </span>
            <span aria-hidden className="flex items-center gap-[0.5cqw] text-azul/70">
              {BARS.map((h, k) => (
                <span key={k} className="w-[0.5cqw] min-w-[2px] rounded-full bg-current [animation:voice-bar_1.2s_ease-in-out_infinite] motion-reduce:animate-none" style={{ height: `${h * 0.14}cqw`, animationDelay: `${-k * 0.13}s` }} />
              ))}
            </span>
          </div>
        </div>
      </div>
      <style>{`@keyframes voice-float{0%,100%{translate:0 0}50%{translate:0 -1cqw}}@keyframes voice-bar{0%,100%{scale:1 .55}50%{scale:1 1}}`}</style>
    </div>
  );
}
