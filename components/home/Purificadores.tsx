import { BtnOutline, Section } from "@/components/ui";
import { ROUTES } from "@/lib/site";

// Estrutura: Figma 207:5043 (título + subtítulo + 3 cards). Conteúdo: Programa de Parceria do site atual.
// Textos copiados de components/Parceria.tsx (bloco pt) do site atual.
const PARCERIA = {
  id: "parceria",
  titulo: "Programa de Parceria Global Acquafy", // pt.h2a + pt.h2b
  subtitulo: "Cresça conosco e conquiste o mundo com a Acquafy.", // pt.sub
  cta: { label: "Ver mais!", href: ROUTES.parceria }, // pt.cta
};

// Níveis (TIER_ICONS do site atual) com os itens de pt.tiers[n].checks.
const NIVEIS = [
  {
    nome: "Silver",
    medalha: "/site/product-silver-e.webp",
    itens: ["Suporte dedicado", "Treinamento e materiais", "Condições exclusivas", "Acesso ao App + IA"],
  },
  {
    nome: "Gold",
    medalha: "/site/product-gold-e.webp",
    itens: ["Operação com Media Network", "Suporte avançado", "Material de marketing", "Receita recorrente"],
  },
  {
    nome: "Platinum",
    medalha: "/site/product-platinum-e.webp",
    itens: ["Distribuição em larga escala", "Suporte premium 24h", "Soluções personalizadas", "Projetos estratégicos"],
  },
];

export default function Purificadores() {
  return (
    <Section id={PARCERIA.id} className="py-[50px]" inner="flex flex-col items-start gap-[40px]">
      <div className="flex w-full flex-col items-start pl-[20px] text-center text-black">
        <h2 className="w-full text-[clamp(24px,1.6667vw,32px)] font-bold leading-[normal]">{PARCERIA.titulo}</h2>
        <p className="w-full text-[clamp(18px,1.25vw,24px)] font-normal leading-[normal]">{PARCERIA.subtitulo}</p>
      </div>

      <div className="grid w-full grid-cols-1 gap-[clamp(16px,2.0834vw,40px)] md:grid-cols-3">
        {NIVEIS.map((n) => (
          <div
            key={n.nome}
            className="flex min-w-0 flex-col items-center justify-center gap-[20px] rounded-[16px] bg-[#f4f4f4] p-[clamp(20px,2.0834vw,40px)] text-center text-base-escura"
          >
            <img alt="" src={n.medalha} width={96} height={96} loading="lazy" decoding="async" className="block size-[96px] shrink-0 object-contain" />
            <h3 className="w-full text-[clamp(20px,1.3542vw,26px)] font-bold leading-[normal]">{n.nome}</h3>
            <ul className="w-full text-[18px] font-normal leading-[25px]" style={{ fontFeatureSettings: '"case" 1' }}>
              {n.itens.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex w-full justify-center">
        <BtnOutline href={PARCERIA.cta.href}>{PARCERIA.cta.label}</BtnOutline>
      </div>
    </Section>
  );
}
