import type { CSSProperties, ReactNode } from "react";
import { A, AZUL, BORDA, InfoItem, RADIAL, trim } from "../parts";

// Peças comuns das telas Hot Water e Cold Water (título, painéis de seleção, informações laterais e botões de navegação).
// Medidas em px do Figma. A borda é desenhada por dentro (sombra interna) para não mudar o tamanho das caixas, como o traço do Figma.
const GLOW = ", 0 0 20px rgba(0,132,255,0.8), 0 0 40px #0084ff";
export const CARD_BG = "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, rgba(0,28,69,1) 0%, rgba(1,44,106,0.9) 100%)";
export const edge = (w: number, glow = false): CSSProperties => ({ boxShadow: `inset 0 0 0 ${w}px ${BORDA}${glow ? GLOW : ""}` });

/** Ícone/imagem numa caixa quadrada; `inset` = sobra do desenho no Figma. */
export function Pic({ src, size, inset = "0" }: { src: string; size: number; inset?: string }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute" style={{ inset }}>
        <img alt="" src={`${A}/${src}`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Título da tela (64 + 40 azul) e selo "Direct from…" à direita. */
export function TitleRow({ title, sub, badgeIcon, badgeInset, badge }: { title: string; sub: string; badgeIcon: string; badgeInset: string; badge: string }) {
  return (
    <div className="flex w-full shrink-0 items-center gap-[40px]">
      <div className="flex min-w-px flex-[1_0_0] flex-col items-start gap-[20px] text-pretty">
        <p className="w-full text-[64px]" style={trim}>{title}</p>
        <p className="w-full text-[40px]" style={{ ...trim, color: AZUL }}>{sub}</p>
      </div>
      <div className="relative flex shrink-0 items-center gap-[40px] rounded-[32px] px-[30px] py-[40px]" style={{ background: CARD_BG, ...edge(2) }}>
        <Pic src={badgeIcon} size={80} inset={badgeInset} />
        <p className="shrink-0 whitespace-nowrap text-pretty text-[48px]" style={trim}>{badge}</p>
      </div>
    </div>
  );
}

/** Coluna de informações (pH, TDS, UV) ao lado da foto. */
export function InfoColumn({ uvIcon, className = "" }: { uvIcon: string; className?: string }) {
  return (
    <div className={`flex flex-col items-start justify-center gap-[80px] ${className}`}>
      <InfoItem icon="ph" inset="-8.57% 0" label="pH" value="9.0" unit="+" sub="ALKALINE WATER" />
      <InfoItem icon="tds-in" inset="-8.57%" label="TDS IN" value="500" unit="ppm" sub="INLET WATER" />
      <InfoItem icon="tds-out" inset="-8.57%" label="TDS OUT" value="100" unit="ppm" sub="PURIFIED WATER" />
      <div className="flex shrink-0 items-center gap-[40px]">
        <Pic src={uvIcon} size={70} inset="-9.29%" />
        <div className="flex shrink-0 flex-col items-start justify-center gap-[25px]">
          <p className="shrink-0 whitespace-nowrap text-pretty text-[32px]" style={trim}>UV LED</p>
          <p className="shrink-0 whitespace-nowrap text-pretty text-[48px]" style={{ ...trim, color: AZUL }}>OK</p>
        </div>
      </div>
    </div>
  );
}

/** Painel com título (ícone + texto 48) e uma faixa de conteúdo. */
export function Panel({ icon, iconInset, title, children }: { icon: string; iconInset: string; title: string; children: ReactNode }) {
  return (
    <div className="relative flex w-full shrink-0 flex-col items-start gap-[60px] rounded-[32px] px-[60px] py-[40px]" style={{ background: RADIAL, ...edge(2) }}>
      <div className="flex w-full shrink-0 items-center gap-[30px]">
        <Pic src={icon} size={60} inset={iconInset} />
        <p className="min-w-px flex-[1_0_0] text-pretty text-[48px]" style={trim}>{title}</p>
      </div>
      <div className="flex w-full shrink-0 flex-col items-center">{children}</div>
    </div>
  );
}

/** Botão de opção: ícone, valor (56 branco) e legenda (40 azul). `on` = selecionado (borda 4 e brilho). */
export function OptionTile({ icon, value, label, on = false }: { icon: ReactNode; value: string; label: string; on?: boolean }) {
  return (
    <div className="relative flex min-w-px flex-[1_0_0] flex-col items-center gap-[40px] rounded-[32px] px-[30px] py-[40px]" style={{ background: RADIAL, ...edge(on ? 4 : 2, on) }}>
      {icon}
      <p className="shrink-0 whitespace-nowrap text-pretty text-center text-[56px]" style={trim}>{value}</p>
      <p className="w-full text-pretty text-center text-[40px]" style={{ ...trim, color: AZUL }}>{label}</p>
    </div>
  );
}

/** Faixa de botões lado a lado, todos com a mesma altura. */
export function OptionRow({ children }: { children: ReactNode }) {
  return <div className="flex w-full shrink-0 items-stretch gap-[40px]">{children}</div>;
}

const VOLUMES = [
  { ml: "150 ml", label: "Small Cup" },
  { ml: "300 ml", label: "Medium Cup" },
  { ml: "500 ml", label: "Large Cup" },
  { ml: "1000 ml", label: "Bottle / Jug" },
];

/** Painel "Select the volume" (copos de 150, 300, 500 e 1000 ml; 500 ml selecionado). `p` = prefixo dos arquivos da tela. */
export function VolumePanel({ p }: { p: string }) {
  return (
    <Panel icon={`${p}-ico-waves.svg`} iconInset="-6.67%" title="Select the volume">
      <OptionRow>
        {VOLUMES.map((v, i) => (
          <OptionTile
            key={v.ml}
            on={i === 2}
            value={v.ml}
            label={v.label}
            icon={
              <div className="relative flex size-[100px] shrink-0 flex-col items-center justify-center drop-shadow-[0px_0px_2px_rgba(0,0,0,0.25)]">
                <div className="relative aspect-[19/30] min-h-px flex-[1_0_0]">
                  <img alt="" src={`${A}/${p}-vol-${i + 1}.webp`} className="pointer-events-none absolute inset-0 size-full max-w-none object-cover" />
                </div>
              </div>
            }
          />
        ))}
      </OptionRow>
    </Panel>
  );
}

/** Botões Back e Confirm no pé da tela. */
export function NavRow({ p }: { p: string }) {
  const btn = "relative flex min-w-[400px] max-w-[500px] shrink-0 items-center justify-center gap-[40px] rounded-full px-[80px] py-[30px]";
  return (
    <div className="flex w-full shrink-0 items-center justify-center gap-[100px]">
      <div className="flex min-w-px flex-[1_0_0] items-center justify-between">
        <div className={btn} style={{ background: RADIAL, ...edge(2) }}>
          <Pic src={`${p}-ico-arrow-left.svg`} size={80} inset="0 -7.5%" />
          <p className="shrink-0 whitespace-nowrap text-pretty text-left text-[64px]" style={trim}>Back</p>
        </div>
        <div className={btn} style={{ background: RADIAL, ...edge(2) }}>
          <Pic src={`${p}-ico-checkin-stroke.svg`} size={80} inset="0 -7.5%" />
          <p className="shrink-0 whitespace-nowrap text-pretty text-[64px]" style={trim}>Confirm</p>
        </div>
      </div>
    </div>
  );
}
