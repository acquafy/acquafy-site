import { BtnSolid, Section } from "@/components/ui";
import { ROUTES } from "@/lib/site";

// Estrutura visual: Figma 160:3562 — "Frame 117": título, subtítulo, 2 cards com checklist e 1 card de foto com botão.
// Conteúdo: site atual da Acquafy (bloco pt de Header.tsx, item "App + AI + IoT", e de LinhaNeo.tsx, panel e ai).
// CHECKIN: SVG de 24 × 24 dentro da caixa de 22 × 22 do Figma (o traço sai 1px para fora).

// ───────────── Conteúdo (editar aqui) ─────────────

const TITULO = "App + AI + IoT";
const SUBTITULO = "Controle remoto, automação e inteligência artificial na palma da mão.";

type Card = {
  titulo: string;
  /** Linha pequena sob o título (opcional). */
  nota: string | null;
  imagem: string;
  /** "cover" = foto que preenche a área; "contain" = recorte transparente mostrado inteiro. */
  ajuste: "cover" | "contain";
  itens: string[];
};

const CARDS: Card[] = [
  {
    titulo: "Painel LED Touch Inteligente",
    nota: null,
    imagem: "/site/panel-essentials-1.webp",
    ajuste: "contain",
    itens: [
      "Contagem regressiva de 365 dias até a troca dos filtros",
      "Relógio digital e data",
      "Status da água em tempo real",
      "Comunicação total com o App + IA",
      "Alertas Inteligentes",
    ],
  },
  {
    titulo: "Acquafy AI no App",
    nota: null,
    imagem: "/site/app-ai-screenshot.webp",
    ajuste: "contain",
    itens: [
      "Suporte inteligente 24/7",
      "Alertas de filtros",
      "Recomendações personalizadas",
      "Análise do consumo e hidratação",
      "Monitoramento do equipamento",
      "Experiência conectada com IA",
    ],
  },
];

const DESTAQUE = {
  imagem: "/site/banner-app-ai-iot.webp",
  /** A imagem é larga e os aparelhos ficam à direita: este ponto mantém os dois visíveis no card. */
  posicao: "object-[70%_center]",
  botao: "VER O APP",
  href: ROUTES.appAiIot,
};

// ───────────── Estrutura ─────────────

export default function Integracao() {
  return (
    <Section
      className="pb-[clamp(50px,5.2083vw,100px)] pt-[clamp(25px,2.604vw,50px)]"
      inner="flex flex-col items-center justify-center gap-[40px]"
    >
      <div className="flex w-full flex-col items-center justify-center gap-[10px] text-center text-base-escura">
        <h2 className="w-full text-[clamp(24px,1.667vw,32px)] font-bold leading-[normal]">{TITULO}</h2>
        <p className="w-full text-[clamp(18px,1.25vw,24px)] font-normal leading-[normal]">{SUBTITULO}</p>
      </div>

      <div className="grid w-full grid-cols-1 gap-[clamp(20px,2.083vw,40px)] bg-white md:grid-cols-3">
        {CARDS.map((c) => (
          <article key={c.titulo} className="flex min-h-[450px] min-w-0 flex-col items-center gap-[20px] overflow-clip rounded-[16px] bg-[#f9f9f9]">
            <div className={`relative h-[240px] w-full shrink-0 ${c.ajuste === "contain" ? "px-[20px] pt-[20px]" : ""}`}>
              <img
                alt=""
                src={c.imagem}
                loading="lazy"
                decoding="async"
                className={
                  c.ajuste === "contain"
                    ? "pointer-events-none block size-full object-contain"
                    : "pointer-events-none absolute inset-0 size-full max-w-none object-cover"
                }
              />
            </div>

            <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-[20px] px-[20px] pb-[20px]">
              <div className="flex max-w-full flex-col items-center justify-center gap-[10px] text-center text-black">
                <h3 className="text-[20px] font-bold leading-[normal]">{c.titulo}</h3>
                {c.nota && (
                  <p className="text-[16px] font-normal leading-[25px] [text-box-edge:cap_alphabetic] [text-box-trim:trim-both]">{c.nota}</p>
                )}
              </div>

              <ul className="flex w-full flex-col items-start justify-center gap-[20px]">
                {c.itens.map((item) => (
                  <li key={item} className="flex w-full items-center justify-center gap-[10px]">
                    <span className="relative block size-[22px] shrink-0">
                      <img
                        alt=""
                        src="/figma/integracao/check.svg"
                        width={24}
                        height={24}
                        className="absolute left-[-1px] top-[-1px] block size-[24px] max-w-none"
                      />
                    </span>
                    <span className="min-w-0 font-jakarta text-[18px] font-normal leading-[25px] text-black [font-feature-settings:'case'_1]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <article className="relative flex min-h-[450px] min-w-0 flex-col items-center justify-end overflow-clip rounded-[16px] p-[clamp(20px,2.083vw,40px)]">
          <img
            alt=""
            src={DESTAQUE.imagem}
            loading="lazy"
            decoding="async"
            className={`pointer-events-none absolute inset-0 size-full max-w-none rounded-[16px] object-cover ${DESTAQUE.posicao}`}
          />
          <BtnSolid href={DESTAQUE.href} wide={false} className="relative w-full shrink-0">
            {DESTAQUE.botao}
          </BtnSolid>
        </article>
      </div>
    </Section>
  );
}
