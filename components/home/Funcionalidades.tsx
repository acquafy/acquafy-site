import { BtnOutline, Section } from "@/components/ui";
import { ROUTES } from "@/lib/site";

// Estrutura visual: Figma 184:3363 (título, 2 cards largos com texto + botão + foto e grade 4 × 2 de cards de foto com legenda).
// Conteúdo: site atual — components/LinhaNeo.tsx (pt.waterHeader, pt.waterTypes) e components/LinhasFiltros.tsx (bloco pt).
const SECAO = {
  id: "tipos-de-agua",
  title: "A água perfeita para cada momento",
  subtitle: "Tipos de água dos produtos Neo",
};

// Cards largos: as duas linhas de filtros. "position" é o object-position da foto dentro do espaço da imagem.
const LINHAS = [
  {
    title: "Linha UFF — Ultrafiltração de Alta Performance",
    text: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias.",
    image: "/site/banner-filtros-uff.webp",
    position: "50% 50%",
    button: { label: "SAIBA MAIS", href: ROUTES.filtros },
  },
  {
    title: "Linha ROF — Osmose Reversa de Alta Pureza",
    text: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), foi desenvolvido para atender pessoas que queiram ou necessitem do consumo de uma água extremamente pura.",
    image: "/site/banner-filtros-rof.webp",
    position: "50% 50%",
    button: { label: "SAIBA MAIS", href: ROUTES.filtros },
  },
];

// Grade: os oito tipos de água. As fotos são as telas do painel do produto; "crop" enquadra a foto da bebida dentro da tela
// (largura da imagem e deslocamentos em % do card, que tem proporção fixa 547/410).
const TIPOS = [
  { label: "Água Natural", sub: "Presente em todos", image: "/site/panel-essentials-9.webp", crop: { width: "384.615%", left: "-35.577%", top: "-110.324%" } },
  { label: "Água Gelada", sub: "Com exceção do Neo UP", image: "/site/panel-essentials-7.webp", crop: { width: "384.615%", left: "-36.538%", top: "-109.811%" } },
  { label: "45ºC Leite", sub: "Com exceção do Neo UP", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-44.162%", top: "-92.104%" } },
  { label: "65ºC Chá", sub: "Com exceção do Neo UP", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-154.061%", top: "-92.104%" } },
  { label: "85ºC Café", sub: "Com exceção do Neo UP", image: "/site/panel-essentials-4.webp", crop: { width: "507.614%", left: "-264.467%", top: "-92.104%" } },
  { label: "100ºC Água Quente", sub: "Com exceção do Neo UP", image: "/site/panel-essentials-6.webp", crop: { width: "384.615%", left: "-43.269%", top: "-109.811%" } },
  { label: "Água com Gás", sub: "Modelos SPARK", image: "/site/panel-essentials-5.webp", crop: { width: "384.615%", left: "-36.538%", top: "-118.534%" } },
  { label: "Água Hidrogenada", sub: "Modelos H₂", image: "/site/panel-essentials-8.webp", crop: { width: "384.615%", left: "-36.923%", top: "-118.534%" } },
];

export default function Funcionalidades() {
  return (
    <Section
      id={SECAO.id}
      className="pb-[clamp(30px,2.604vw,50px)] pt-[clamp(50px,5.208vw,100px)]"
      inner="flex flex-col items-center justify-center gap-[clamp(20px,2.083vw,40px)]"
    >
      <div className="flex w-full flex-col items-center justify-center gap-[10px] text-center text-base-escura">
        <h2 className="w-full text-[clamp(24px,1.667vw,32px)] font-bold leading-[1.22]">{SECAO.title}</h2>
        <p className="w-full text-[clamp(18px,1.25vw,24px)] font-normal leading-[1.22]">{SECAO.subtitle}</p>
      </div>

      <div className="grid w-full grid-cols-1 gap-[clamp(20px,2.083vw,40px)] xl:grid-cols-2">
        {LINHAS.map((linha) => (
          <article
            key={linha.title}
            className="flex min-w-0 flex-col gap-[10px] overflow-clip rounded-[16px] bg-[#f4f4f4] sm:min-h-[250px] sm:flex-row"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-[30px] p-[clamp(20px,1.5625vw,30px)]">
              <div className="flex w-full flex-col items-start gap-[20px] text-black">
                <h3 className="w-full font-jakarta text-[clamp(20px,1.25vw,24px)] font-bold leading-[1.26]">{linha.title}</h3>
                <p className="w-full font-jakarta text-[16px] font-normal leading-[25px] [text-box-edge:cap_alphabetic] [text-box-trim:trim-both]">
                  {linha.text}
                </p>
              </div>
              <BtnOutline href={linha.button.href} wide={false}>
                {linha.button.label}
              </BtnOutline>
            </div>
            <div className="relative aspect-[333/250] w-full shrink-0 sm:aspect-auto sm:w-[333px] sm:max-w-[40%]">
              <img
                alt=""
                src={linha.image}
                style={{ objectPosition: linha.position }}
                className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
              />
            </div>
          </article>
        ))}
      </div>

      <ul className="grid w-full grid-cols-1 gap-[clamp(20px,2.083vw,40px)] sm:grid-cols-2 xl:grid-cols-4">
        {TIPOS.map((tipo) => (
          <li
            key={tipo.label}
            className="relative flex aspect-[547/410] min-w-0 flex-col items-center justify-end overflow-clip rounded-[16px] p-[clamp(20px,1.5625vw,30px)]"
          >
            <img alt="" src={tipo.image} style={tipo.crop} className="pointer-events-none absolute h-auto max-w-none" />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0)_55.122%)]"
            />
            <div className="relative flex w-full flex-col items-start gap-[10px] text-off-white">
              <p className="w-full text-[18px] font-bold leading-[1.22]">{tipo.label}</p>
              <p className="w-full text-[14px] font-normal leading-[1.22]">{tipo.sub}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
