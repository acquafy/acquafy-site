import { BtnOutline, BtnSolid } from "@/components/ui";
import { ROUTES } from "@/lib/site";

// Estrutura visual: Figma 726:6990 (banner 1920 × 700 com título, botão e fileira de itens com ícone).
// Conteúdo: site atual — components/NeoMedia.tsx, bloco pt (descLine1, descLine2, btnInvest, btnBuy, bottomFeatures).
// Na foto o totem fica no centro, então o texto vai para a esquerda (como no banner principal) e não por cima dele.
const MEDIA = {
  id: "media",
  background: { src: "/site/frame-image-wide.webp", position: "center 40%" },
  title: "Acquafy Media",
  subtitle: "Plataforma Inteligente de Água + Media Digital + Receita Recorrente.",
  text: "Transforme locais públicos em pontos de hidratação, mídia e negócios. Ganhe com anúncios e venda dos produtos Acquafy Neo.",
  invest: { label: "QUERO INVESTIR NO MEDIA NETWORK", href: ROUTES.media },
  buy: { label: "COMPRAR ACQUAFY MEDIA", href: ROUTES.comprarModelo("acquafy-media", "acquafy-media") },
  features: [
    { label: "Conectividade Avançada", icon: "/site/icon-wifi-30px-a.svg" },
    { label: "Suporte 24h", icon: "/site/icon-time-30px.svg" },
    { label: "Monitoramento Inteligente", icon: "/site/icon-batimentos.svg" },
    { label: "Segurança de Dados", icon: "/site/icon-lock-b.svg" },
  ],
};

export default function FirstSeries() {
  return (
    <section id={MEDIA.id} className="relative flex min-h-[clamp(520px,36.458vw,700px)] w-full flex-col overflow-hidden">
      <img
        alt="Totem Acquafy Media em um aeroporto"
        src={MEDIA.background.src}
        style={{ objectPosition: MEDIA.background.position }}
        className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
      />
      {/* Véu claro à esquerda para o texto ler bem sobre a foto. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 via-[38%] to-transparent to-[62%] max-lg:from-white/90 max-lg:via-white/85 max-lg:to-white/70" />

      <div className="site-gutter relative flex flex-1 flex-col justify-center py-[clamp(32px,2.604vw,50px)]">
        <div className="site-container">
          <div className="flex max-w-[620px] flex-col gap-[20px] text-base-escura">
            <div className="flex flex-col gap-[10px]">
              <h2 className="text-[clamp(30px,2.5vw,48px)] font-extrabold leading-[1.1]">{MEDIA.title}</h2>
              <p className="text-[clamp(18px,1.25vw,24px)] font-bold leading-[1.3]">{MEDIA.subtitle}</p>
            </div>
            <p className="text-[clamp(16px,1.04vw,20px)] font-normal leading-[1.4]">{MEDIA.text}</p>
            <div className="mt-[10px] flex flex-wrap items-start gap-[10px]">
              <BtnSolid href={MEDIA.invest.href}>{MEDIA.invest.label}</BtnSolid>
              <BtnOutline href={MEDIA.buy.href}>{MEDIA.buy.label}</BtnOutline>
            </div>
          </div>
        </div>
      </div>

      <div className="site-gutter relative bg-white/85 py-[18px] backdrop-blur-sm">
        <ul className="site-container flex flex-wrap items-center justify-center gap-x-[40px] gap-y-[10px]">
          {MEDIA.features.map((item) => (
            <li key={item.label} className="flex items-center justify-center gap-[10px]">
              <img alt="" src={item.icon} width={30} height={30} className="block size-[30px] shrink-0" />
              <span className="text-[clamp(16px,1.04vw,20px)] font-normal leading-[1.22] text-base-escura whitespace-nowrap">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
