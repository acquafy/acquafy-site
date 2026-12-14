import { BtnOutline, BtnSolid, Section } from "@/components/ui";
import { ROUTES } from "@/lib/site";

// Estrutura visual: Figma 137:2161 — "Frame 116" (1920 × 650): 3 cards de foto (400 de altura) + barra de 60.
// Conteúdo: site atual da Acquafy (textos do bloco pt de LinhaNeo.tsx, LinhaPremium.tsx e NeoMedia.tsx).
// A borda da barra é interna no Figma (não ocupa espaço): aqui é desenhada com ::after para manter os 60 de altura.

// ───────────── Conteúdo (editar aqui) ─────────────

const BOTOES = { comprar: "ENCOMENDAR", saibaMais: "SAIBA MAIS" };

type Produto = {
  nome: string;
  descricao: string;
  /** Foto de fundo (object-cover). */
  fundo: string;
  /** Classe de object-position da foto de fundo. */
  posicaoFundo: string;
  /** Recorte transparente do produto, à direita, inteiro (object-contain). Só quando o fundo não é uma foto do produto. */
  recorte: string | null;
  comprar: string;
  saibaMais: string;
};

const PRODUTOS: Produto[] = [
  {
    nome: "Neo Essentials",
    descricao: "Linha acessível e inteligente",
    fundo: "/site/bg-essentials-section.webp",
    posicaoFundo: "object-right",
    recorte: "/img/p/neo-fit.webp",
    comprar: ROUTES.comprar,
    saibaMais: ROUTES.linhaNeo,
  },
  {
    nome: "Neo Premium",
    descricao: "Modelos sofisticados em aço inox",
    fundo: "/site/premium-slideshow-3.webp",
    posicaoFundo: "object-center",
    recorte: null,
    comprar: ROUTES.comprar,
    saibaMais: ROUTES.linhaNeo,
  },
  {
    nome: "Acquafy Media",
    descricao: "Água + Media Digital + Receita Recorrente",
    fundo: "/site/frame-image.webp",
    posicaoFundo: "object-top",
    recorte: null,
    comprar: ROUTES.comprarModelo("acquafy-media", "acquafy-media"),
    saibaMais: ROUTES.media,
  },
];

const COMPARE = {
  texto: "VEJA E COMPARE AS FUNCIONALIDADES DE CADA PRODUTO",
  href: ROUTES.compare,
};

// ───────────── Estrutura ─────────────

export default function Produtos() {
  return (
    <Section
      id="colecao"
      className="pb-[clamp(25px,2.604vw,50px)] pt-[clamp(50px,5.2083vw,100px)]"
      inner="flex flex-col items-center justify-center gap-[40px]"
    >
      <div className="grid w-full grid-cols-1 gap-[clamp(20px,2.083vw,40px)] md:grid-cols-3">
        {PRODUTOS.map((p) => (
          <article
            key={p.nome}
            className="relative flex h-[400px] min-w-0 flex-col items-center justify-center overflow-clip rounded-[16px] p-[clamp(16px,1.5625vw,30px)]"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[16px]">
              <img
                alt=""
                src={p.fundo}
                loading="lazy"
                decoding="async"
                className={`absolute size-full max-w-none rounded-[16px] object-cover ${p.posicaoFundo}`}
              />
              {/* Gradiente do Figma (da esquerda) + o mesmo gradiente vindo de baixo, para o texto ler bem sobre qualquer foto. */}
              <div className="absolute inset-0 rounded-[16px] bg-[linear-gradient(90deg,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0)_65.222%),linear-gradient(0deg,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0)_65.222%)]" />
            </div>

            <div className="relative flex min-h-0 w-full flex-1 flex-col items-start justify-end gap-[15px]">
              <div className="flex min-h-0 w-full flex-1 items-end gap-[10px]">
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[5px] font-bold text-off-white">
                  <h3 className="w-full text-[20px] leading-[normal]">{p.nome}</h3>
                  <p className="w-full font-jakarta text-[14px] leading-[normal]">{p.descricao}</p>
                </div>
                {p.recorte && (
                  <div className="relative w-[45%] shrink-0 self-stretch">
                    <img
                      alt=""
                      src={p.recorte}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 size-full max-w-none object-contain object-right-bottom"
                    />
                  </div>
                )}
              </div>
              <div className="flex w-full flex-wrap items-center gap-[10px]">
                <BtnSolid href={p.comprar} wide={false} className="shrink-0">
                  {BOTOES.comprar}
                </BtnSolid>
                <BtnOutline href={p.saibaMais} wide={false} className="shrink-0">
                  {BOTOES.saibaMais}
                </BtnOutline>
              </div>
            </div>
          </article>
        ))}
      </div>

      <a
        href={COMPARE.href}
        className="group relative flex min-h-[60px] w-full shrink-0 items-center gap-[clamp(16px,2.083vw,40px)] overflow-clip rounded-[16px] bg-[#f4f4f4] p-[20px] text-left after:pointer-events-none after:absolute after:inset-0 after:rounded-[16px] after:border after:border-[#cbd0d4] after:content-[''] hover:bg-[#c8cfd8] hover:after:border-2 hover:after:border-[#212121]"
      >
        <span className="min-w-0 flex-1 text-[16px] font-bold leading-[normal] text-black group-hover:text-base-escura">{COMPARE.texto}</span>
        {/* ARROW - DOWN do Figma, girada para a direita: a barra agora é um link. */}
        <span className="relative block h-[10px] w-[20px] shrink-0 -rotate-90">
          <img
            alt=""
            src="/figma/produtos/arrow-down.svg"
            width={22.5}
            height={12.5}
            className="absolute left-[-1.25px] top-[-1.25px] block h-[12.5px] w-[22.5px] max-w-none group-hover:hidden"
          />
          <img
            alt=""
            src="/figma/produtos/arrow-down-hover.svg"
            width={22}
            height={12}
            className="absolute left-[-1px] top-[-1px] hidden h-[12px] w-[22px] max-w-none group-hover:block"
          />
        </span>
      </a>
    </Section>
  );
}
