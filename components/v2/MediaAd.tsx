"use client";

import Icon from "./Icon";
import { useT } from "./LangProvider";

// Anúncio da tela do Neo Media montado pelo site: foto sem texto + título, destaques e rodapé escritos por cima,
// traduzidos com o idioma do site (os textos são os mesmos já usados nas páginas). Tudo em cqw (largura do anúncio),
// então fica nítido em qualquer tamanho. Nas listas de anúncios, "ad:<id>" vira este componente.
type Ad = { dark: boolean; photo: string; name: string; title: string; sub?: string; feats: [string, string][]; line: string };

export const MEDIA_ADS: Record<string, Ad> = {
  "neo-max": {
    dark: false, photo: "/site/media-ads/foto-neo-max.webp", name: "Neo MAX · SPARK · SPARK H₂",
    title: "Desempenho profissional para ambientes que exigem mais.",
    feats: [["co2", "Água com gás"], ["h2", "Água hidrogenada"], ["phone", "App + AI + IoT"]],
    line: "Linha Neo Professional",
  },
  "neo-prestige": {
    dark: true, photo: "/site/media-ads/foto-neo-prestige.webp", name: "Neo PRESTIGE",
    title: "Tecnologia integrada à arquitetura.",
    feats: [["screen", "LCD IPS Touch"], ["drop", "Osmose reversa"], ["medal", "Aço inox"], ["phone", "App + AI + IoT"]],
    line: "Linha Neo Platinum",
  },
  "neo-infinity": {
    dark: true, photo: "/site/media-ads/foto-neo-infinity.webp", name: "Neo INFINITY",
    title: "Sofisticação sem limites.",
    sub: "Versatilidade, alto desempenho e design vertical.",
    feats: [["screen", "LCD IPS Touch"], ["drop", "Osmose reversa"], ["medal", "Aço inox"], ["phone", "App + AI + IoT"]],
    line: "Linha Neo Platinum",
  },
};

export const isAd = (s: string) => s.startsWith("ad:");

/** Anúncio principal do Neo Media (o "azul"): fundo sem texto (SITE NEW V2\MEDIA\TELA\ANUNCIO AZUL - fundo sem texto.png)
 *  com o mesmo layout do anúncio original, mas com os textos traduzidos. O QR é gerado (leva a https://acquafy.com). */
/** Título do anúncio azul o maior possível (como na arte original), sem a palavra mais longa passar da largura. */
function titleSize(t: string) {
  if (/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(t)) return 12; // CJK: quebra em qualquer caractere
  const longest = Math.max(...t.split(/\s+/).map((w) => w.length));
  const em = /[\u0590-\u05ff]/.test(t) ? 0.62 : /[\u0400-\u04ff]/.test(t) ? 0.53 : 0.37; // largura média medida: Bebas Neue 0,37; cirílico cai na Oswald 0,53; hebraico sem condensada
  return Math.min(21, 87 / (longest * em));
}

function BlueAd({ className }: { className: string }) {
  const T = useT();
  const title = T("Hidratação pura, sustentável.");
  const shade = "linear-gradient(to bottom, rgba(0,40,80,.28), transparent 38%)";
  return (
    <div className={`overflow-hidden text-left text-white [container-type:inline-size] ${className}`} style={{ background: "#13a6d6" }}>
      <img alt="" src="/site/media-ads/fundo-neo-media.webp" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0" style={{ background: shade }} />
      <div className="relative px-[6.5cqw] pt-[6cqw]">
        <p className="flex items-center gap-[2.6cqw] whitespace-nowrap font-condensed text-[6.4cqw] uppercase leading-none">
          <span className="font-semibold">Neo Media</span>
          <span className="h-[6.4cqw] w-[0.4cqw] bg-white/80" />
          <span className="font-normal">{T("Purificador de água")}</span>
        </p>
        <p className={`mt-[27cqw] font-display uppercase leading-[0.98] [text-shadow:0_0.4cqw_2cqw_rgba(0,40,80,.25)] ${/[\u0400-\u04ff]/.test(title) ? "font-semibold" : /[\u0590-\u05ff\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(title) ? "font-bold" : ""}`} style={{ fontSize: `${titleSize(title)}cqw` }}>{title}</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-[4cqw] px-[6.5cqw] py-[5cqw]" style={{ background: "rgba(8,58,104,.72)" }}>
        <div className="flex-1 space-y-[3.5cqw]">
          <div className="flex items-center gap-[2.6cqw]">
            <span className="grid size-[9cqw] shrink-0 place-items-center text-[#7fe0ff] [&>svg]:size-full"><Icon name="filter" size={24} /></span>
            <p className="text-[4.5cqw] leading-[1.2]">{T("Status do filtro:")}<br /><b className="font-heavy text-[5.6cqw] text-[#7fe0ff]">{T("98% limpo")}</b></p>
          </div>
          <div className="flex items-center gap-[2.6cqw]">
            <span className="grid size-[9cqw] shrink-0 place-items-center text-[#7fe0ff] [&>svg]:size-full"><Icon name="thermo" size={24} /></span>
            <p className="text-[4.5cqw] leading-[1.2]">{T("Temperatura da água:")}<br /><b className="font-heavy text-[5.6cqw] text-[#7fe0ff]">6°C</b></p>
          </div>
        </div>
        <div className="flex w-[24cqw] flex-col items-center gap-[1.6cqw]">
          <p className="font-heavy text-[3.4cqw] leading-none">{T("App Acquafy")}</p>
          <img alt="" src="/site/media-ads/qr-acquafy.svg" className="w-full" />
        </div>
      </div>
    </div>
  );
}

export default function MediaAd({ id, className = "" }: { id: string; className?: string }) {
  const T = useT();
  if (id.replace(/^ad:/, "") === "neo-media") return <BlueAd className={className} />;
  const ad = MEDIA_ADS[id.replace(/^ad:/, "")];
  if (!ad) return null;
  const bg = ad.dark ? "#0d1830" : "#f2f0ed";
  const fade = "linear-gradient(to bottom, transparent 0%, #000 16%, #000 80%, transparent 100%)";
  return (
    <div className={`flex flex-col overflow-hidden text-center [container-type:inline-size] ${ad.dark ? "text-white" : "text-v-ink"} ${className}`} style={{ background: bg }}>
      <div className="relative z-10 px-[6cqw] pt-[6.5cqw]">
        <img alt="" src="/site/logo-acquafy.svg" className="mx-auto block h-[4.4cqw] w-[26.8cqw]" style={ad.dark ? { filter: "brightness(0) invert(1)" } : undefined} />
        <p className="mt-[4.5cqw] text-[4.2cqw] leading-[1.2] opacity-90">{ad.name}</p>
        <p className="mt-[1.6cqw] text-balance font-heavy text-[6.8cqw] leading-[1.08]">{T(ad.title)}</p>
        {ad.sub && <p className="mt-[2.4cqw] text-balance text-[3.4cqw] leading-[1.3] opacity-80">{T(ad.sub)}</p>}
      </div>
      <div className="relative -my-[4cqw] min-h-0 flex-1">
        <img alt="" src={ad.photo} className="absolute inset-0 size-full object-cover" style={{ maskImage: fade, WebkitMaskImage: fade }} />
      </div>
      <div className="relative z-10 px-[4cqw] pb-[7cqw]">
        <ul className="flex justify-center">
          {ad.feats.map(([icon, label], k) => (
            <li key={label} className={`flex flex-1 flex-col items-center gap-[2cqw] px-[1.5cqw] ${k ? (ad.dark ? "border-l border-white/20" : "border-l border-v-ink/15") : ""}`}>
              <span className="grid size-[9cqw] place-items-center [&>svg]:size-full"><Icon name={icon} size={24} /></span>
              <span className="text-balance font-heavy text-[3.5cqw] leading-[1.2]">{T(label)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-[6cqw] font-heavy text-[4.2cqw]">Pure Water. Full Life.</p>
        <p className="mt-[1cqw] text-[3.2cqw] opacity-75">{T(ad.line)}{/Acquafy/.test(ad.line) ? "" : " · Acquafy"}</p>
      </div>
    </div>
  );
}
