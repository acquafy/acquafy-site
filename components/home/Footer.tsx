import { ROUTES } from "@/lib/site";

// Estrutura: Figma 211:5477 (FOOTER). Conteúdo: rodapé e contatos do site atual (textos copiados dos blocos pt).

const LOGO = { src: "/site/logo-acquafy.svg", alt: "Acquafy", href: "/" };

// Contatos — site atual: components/OutrosCanais.tsx (PHONE = "+13218887963", WHATSAPP = wa.me e os títulos dos cards pt),
// components/ContatoInfoForm.tsx (pt.phoneLines[0], pt.labelEmail) e components/FaleComEquipeSuporte.tsx (e-mail).
const CONTATOS = [
  { label: "Ligue para nós", value: "+1 (321) 888-7963", href: "tel:+13218887963", externo: false, icon: "/figma/footer/telefone.svg", width: 30, height: 27 },
  { label: "WhatsApp", value: "+1 (321) 888-7963", href: "https://wa.me/13218887963", externo: true, icon: "/figma/footer/whatsapp.svg", width: 30.002, height: 30.0048 },
  { label: "E-mail", value: "help@acquafy.com", href: "mailto:help@acquafy.com", externo: false, icon: "/figma/footer/email.svg", width: 30, height: 22.371 },
];

// Endereço — lib/company.ts do site atual: companyAddress.line (aqui em duas linhas) e o valor de companyMapsUrl.
const ENDERECO = {
  linhas: ["6314 Kingspointe Pkwy Ste 3,", "Orlando, FL 32819-6531, USA"],
  href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("6314 Kingspointe Pkwy, Orlando, FL 32819, USA")}`,
  icon: "/figma/footer/localizacao.svg",
  width: 29.4437,
  height: 29.9977,
};

// Colunas — components/Footer.tsx do site atual, pt.nav (títulos e rótulos); os links seguem as rotas do site atual.
const NAV = [
  {
    titulo: "Plataforma",
    links: [
      { label: "Plataforma Acquafy", href: ROUTES.plataforma },
      { label: "App + AI + IoT", href: ROUTES.appAiIot },
      { label: "Central de Suporte", href: ROUTES.suporte },
      { label: "Tecnologia & Sustentabilidade", href: ROUTES.tecnologia },
    ],
  },
  {
    titulo: "Produtos",
    links: [
      { label: "Linha Neo", href: ROUTES.linhaNeo },
      { label: "Acquafy Media", href: ROUTES.media },
      { label: "Filtros", href: ROUTES.filtros },
      { label: "Acessórios", href: ROUTES.acessorios },
      { label: "Compare Produtos", href: ROUTES.compare },
    ],
  },
  {
    titulo: "Empresa",
    links: [
      { label: "Sobre Nós", href: ROUTES.sobre },
      { label: "Expansão Global", href: ROUTES.expansao },
      { label: "Contatos", href: ROUTES.contato },
    ],
  },
];

// Quarta coluna — components/Footer.tsx do site atual: pt.desc e socialLinks.
const DESCRICAO = "Acquafy Platform + App + AI + IoT para Gestão Global Inteligente de Água.";

const REDES = [
  { label: "Instagram", href: "https://www.instagram.com/acquafy_global/", icon: "/figma/footer/instagram.svg", width: 34, height: 34 },
  { label: "YouTube", href: "https://www.youtube.com/@acquafy7873", icon: "/figma/footer/youtube.svg", width: 40, height: 28 },
  { label: "Facebook", href: "https://www.facebook.com/Acquafyusa", icon: "/figma/footer/facebook.svg", width: 34, height: 34 },
];

// Barra legal — components/Footer.tsx do site atual: pt.copyright, pt.privacy e pt.terms.
const LEGAL = {
  copyright: "Acquafy Corporation © 2026. Todos os direitos reservados.",
  links: [
    { label: "Políticas de Privacidade", href: ROUTES.privacidade },
    { label: "Termos de Uso", href: ROUTES.termos },
  ],
};

// "Texto menor" do Figma: 16/25 com a caixa aparada na altura das maiúsculas (text-box-trim).
const TRIM = "[text-box-edge:cap_alphabetic] [text-box-trim:trim-both]";
const TITULO = "w-full text-[20px] font-bold leading-[normal]";
// Abaixo de xl não há altura fixa: as linhas ganham um espaçamento próprio; em xl a coluna tem 300 e distribui (justify-between).
const LISTA = "flex w-full flex-1 flex-col items-start justify-between gap-[20px] whitespace-nowrap text-[16px] font-normal leading-[25px] xl:gap-0";

function Linha() {
  return (
    <div className="relative h-0 w-full shrink-0" aria-hidden="true">
      <img alt="" src="/figma/footer/linha.svg" width={1920} height={1} className="absolute left-0 top-[-1px] block h-px w-full max-w-none" />
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="flex w-full flex-col items-center justify-center gap-[50px] overflow-clip border-t border-[#cbd0d4] bg-[#f4f4f4] py-[50px] font-jakarta text-base-escura">
      {/* Logo + contatos */}
      <div className="site-gutter w-full">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-[40px] gap-y-[30px]">
          <a href={LOGO.href} aria-label={LOGO.alt} className="block shrink-0">
            <img alt={LOGO.alt} src={LOGO.src} width={194} height={32} className="block h-[32px] w-[194px]" />
          </a>

          <div className="flex min-w-0 flex-wrap items-center justify-start gap-x-[clamp(40px,calc(20.8334vw_-_250px),150px)] gap-y-[20px]">
            {CONTATOS.map((c) => (
              <a
                key={c.label}
                href={c.href}
                {...(c.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex min-w-0 items-center gap-[10px]"
              >
                <img alt="" src={c.icon} width={c.width} height={c.height} className="block shrink-0" />
                <span className="flex min-w-0 flex-col items-start justify-center gap-[2px] leading-[normal]">
                  <span className="w-full text-[14px] font-normal">{c.label}</span>
                  <span className="w-full text-[18px] font-semibold">{c.value}</span>
                </span>
              </a>
            ))}
            <a href={ENDERECO.href} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-[10px]">
              <img alt="" src={ENDERECO.icon} width={ENDERECO.width} height={ENDERECO.height} className="block shrink-0" />
              <address className="min-w-0 text-[18px] font-semibold not-italic leading-[normal]">
                {ENDERECO.linhas.map((linha) => (
                  <span key={linha} className="block">
                    {linha}
                  </span>
                ))}
              </address>
            </a>
          </div>
        </div>
      </div>

      <Linha />

      {/* Colunas de links + descrição e redes */}
      <div className="site-gutter w-full">
        <div className="site-container grid grid-cols-1 gap-[40px] sm:grid-cols-2 xl:flex xl:h-[300px] xl:items-start xl:gap-[clamp(40px,calc(18.75vw_-_200px),160px)]">
          {NAV.map((col) => (
            <div key={col.titulo} className="flex flex-col items-start gap-[40px] xl:h-full xl:shrink-0">
              <h3 className={TITULO}>{col.titulo}</h3>
              <ul className={LISTA}>
                {col.links.map((link) => (
                  <li key={link.label} className={TRIM}>
                    <a href={link.href} className="hover:underline">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="flex min-w-0 flex-col items-start gap-[20px] xl:flex-1">
            <p className="w-full text-[16px] font-normal leading-[25px]">{DESCRICAO}</p>
            <div className="flex w-full items-center gap-[30px]">
              {REDES.map((r) => (
                <a key={r.label} href={r.href} target="_blank" rel="noreferrer" aria-label={r.label} className="block shrink-0">
                  <img alt="" src={r.icon} width={r.width} height={r.height} className="block" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Linha />

      {/* Barra legal */}
      <div className="site-gutter w-full">
        <div className="site-container flex flex-col items-start gap-[20px] text-[16px] font-normal leading-[25px] xl:flex-row xl:items-center xl:gap-[50px]">
          <p className={`${TRIM} xl:shrink-0 xl:whitespace-nowrap`}>{LEGAL.copyright}</p>
          <ul className="flex min-w-0 flex-wrap items-center gap-x-[40px] gap-y-[20px] whitespace-nowrap xl:flex-1 xl:justify-end">
            {LEGAL.links.map((link) => (
              <li key={link.label} className={TRIM}>
                <a href={link.href} className="hover:underline">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
