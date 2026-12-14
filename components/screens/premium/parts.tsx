import type { CSSProperties, ReactNode } from "react";

// Peças das telas Platinum (auto layout do Figma). Medidas em px do Figma; ver Screen.tsx.
// Imagens e ícones em public/screens/premium (originais em ACQ - MATERIAIS DE SUPORTE/SITE NEW V2/HOME/06 PLATINUM/TELAS DO PAINEL).
export const A = "/screens/premium";
export const AZUL = "#73d0ff";
export const ATIVO = "#08da78";
export const BORDA = "rgba(61,148,210,0.8)";
// degradê radial dos cartões e do botão redondo (centro transparente → azul-marinho)
export const RADIAL = "radial-gradient(ellipse 86.5% 51.8% at 50% 50%, rgba(0,0,0,0) 0%, rgba(1,22,53,0.45) 50%, rgba(1,44,106,0.9) 100%)";

/** Corta o espaço extra acima e abaixo do texto, como no Figma. */
export const trim = { textBoxTrim: "trim-both", textBoxEdge: "cap alphabetic" } as CSSProperties;

/** Ícone SVG numa caixa quadrada; `inset` = sobra do desenho do Figma (ex.: "0 -10%"). */
export function Ico({ name, size, inset = "0" }: { name: string; size: number; inset?: string }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute" style={{ inset }}>
        <img alt="" src={`${A}/ico-${name}.svg`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Linha vertical entre os itens de informação. */
export function Sep() {
  return (
    <div className="relative flex min-h-[5px] w-0 flex-row items-center self-stretch">
      <div className="absolute" style={{ inset: "-5% -1px" }}>
        <img alt="" src={`${A}/separator-vertical.svg`} className="block size-full max-w-none" />
      </div>
    </div>
  );
}

/** Item do cabeçalho: ícone + texto (32 branco, 26 azul). */
export function HeaderItem({ icon, inset, lines, sub }: { icon: string; inset: string; lines: string[]; sub?: string }) {
  return (
    <div className="flex shrink-0 items-center gap-[20px]">
      <Ico name={icon} size={60} inset={inset} />
      {lines.length > 0 && (
        <div className="flex flex-col items-start justify-center gap-[10px] self-stretch whitespace-nowrap py-[10px]">
          <div className="text-[32px]" style={trim}>
            {lines.map((l) => (
              <p key={l} className="text-pretty">{l}</p>
            ))}
          </div>
          {sub && <p className="text-pretty text-[26px]" style={{ ...trim, color: AZUL }}>{sub}</p>}
        </div>
      )}
    </div>
  );
}

/** Cabeçalho da tela: Wi-Fi e IoT à esquerda, logo no centro, filtros, trava e alertas à direita. */
export function ScreenHeader() {
  return (
    <div className="flex w-[2139.5px] shrink-0 items-center gap-[10px] pb-[100px]">
      <div className="flex min-w-px flex-[1_0_0] items-center gap-[40px]">
        <HeaderItem icon="wifi" inset="0 -10%" lines={["Wi-Fi"]} sub="Connected" />
        <HeaderItem icon="cloud" inset="0 -10%" lines={["IoT"]} sub="Online" />
      </div>
      <div className="flex min-w-px flex-[1_0_0] flex-col items-center overflow-clip p-[10px]">
        <img alt="" src={`${A}/lettering-acquafy.svg`} className="block h-[100px] w-[605px] shrink-0" />
      </div>
      <div className="flex min-w-px flex-[1_0_0] items-center justify-end gap-[40px]">
        <HeaderItem icon="filters" inset="0 -10%" lines={["Replace", "Filters"]} />
        <HeaderItem icon="lock" inset="-10% -5%" lines={["Child", "Lock"]} />
        <HeaderItem icon="notification" inset="-10% 0" lines={[]} />
      </div>
    </div>
  );
}

/** Bloco de uma bebida: foto de fundo, nome embaixo e botão redondo com seta. */
export function DrinkTile({ photo, label }: { photo: string; label: string }) {
  return (
    <div
      className="relative flex h-full min-h-[500px] min-w-[500px] flex-[1_0_0] flex-col items-start justify-center gap-[40px] rounded-[32px] border-[3px] border-solid px-[30px] py-[40px]"
      style={{ borderColor: BORDA }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[32px]">
        <img alt="" src={`${A}/tile-${photo}.webp`} className="absolute size-full max-w-none rounded-[32px] object-cover" />
        <div className="absolute inset-0 rounded-[32px] bg-gradient-to-b from-[rgba(0,0,0,0)] from-50% to-[#012c6a]" />
      </div>
      <div className="min-h-px w-full flex-[1_0_0]" />
      <div className="relative flex w-full shrink-0 items-center justify-center gap-[10px]">
        <p className="min-w-px flex-[1_0_0] text-pretty text-left text-[64px]" style={trim}>{label}</p>
        <div
          className="relative flex size-[60px] shrink-0 flex-col items-center justify-center rounded-full border-2 border-solid py-[15px] pl-[15px] pr-[10px]"
          style={{ borderColor: BORDA, background: RADIAL }}
        >
          <div className="relative aspect-square min-h-px flex-[1_0_0]">
            <div className="absolute" style={{ inset: "-8.33% 0" }}>
              <img alt="" src={`${A}/ico-arrow-right.svg`} className="block size-full max-w-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Linha de blocos de bebida (as linhas dividem a altura e cada bloco divide a largura). */
export function TileRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-px flex-[1_0_0] flex-col items-center self-stretch">
      <div className="relative flex min-h-px w-full flex-[1_0_0] items-center gap-[40px]">{children}</div>
    </div>
  );
}

/** Informação do topo (pH, TDS…): ícone + "rótulo valor unidade" + legenda azul. */
export function InfoItem({ icon, inset, label, value, unit, sub }: { icon: string; inset: string; label?: string; value?: string; unit?: string; sub: string }) {
  return (
    <div className="flex shrink-0 items-center gap-[40px]">
      <Ico name={icon} size={70} inset={inset} />
      <div className="flex flex-col items-start justify-center gap-[20px] self-stretch whitespace-nowrap py-[10px]">
        <div className="flex items-center gap-[10px]">
          {label && <p className="text-[40px]" style={trim}>{label}</p>}
          {value && <p className="text-[48px]" style={trim}>{value}</p>}
          {unit && <p className="text-[40px]" style={trim}>{unit}</p>}
        </div>
        <p className="text-[32px]" style={{ ...trim, color: AZUL }}>{sub}</p>
      </div>
    </div>
  );
}

/** Cartão da fileira de baixo (temperatura, status, manutenção, qualidade, trava). */
export function StatusCard({ icon, inset, top, topColor = AZUL, value, valueSize = 48, valueColor }: { icon: string; inset: string; top?: string; topColor?: string; value: ReactNode; valueSize?: number; valueColor?: string }) {
  return (
    <div
      className="relative flex min-w-[384px] flex-[1_0_0] flex-col items-center gap-[40px] rounded-[32px] border-2 border-solid px-[30px] py-[40px]"
      style={{ borderColor: BORDA, background: RADIAL }}
    >
      <Ico name={icon} size={90} inset={inset} />
      <div className="flex min-h-[85px] w-full shrink-0 flex-col items-center justify-center gap-[25px] text-center">
        {top && <p className="w-full text-pretty text-[40px]" style={{ ...trim, color: topColor }}>{top}</p>}
        <div className="flex w-full items-center justify-center gap-[10px] whitespace-nowrap" style={{ fontSize: valueSize, color: valueColor }}>
          {value}
        </div>
      </div>
    </div>
  );
}
