import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import Icon from "@/components/v2/Icon";
import SystemDemo from "@/components/v2/SystemDemo";
import LanguagesMap from "@/components/v2/LanguagesMap";
import { CtaBand } from "@/components/v2/PageBlocks";
import { wrap } from "@/components/v2/Sections";
import { Feature, Head, Numbers, Split, Steps, sec } from "@/components/v2/InfoBlocks";
import { PLATAFORMA } from "@/lib/page-plataforma";

// Acquafy Platform no padrão da página de modelo da Tesla (InfoBlocks): blocos grandes, um assunto por bloco.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Plataforma — Acquafy"), description: T("Gestão global, App + AI + IoT em uma experiência integrada para mídia, parceiros, vendas e operação."), path: "/smart-platform", og: "plataforma" });
}

// cartão cinza-azulado dos InfoBlocks (fundo diferente do entorno: sem contorno)
const tile = "rounded-[16px] bg-[#f4f7fb]";
// perfis: 3 parceiros em cima, Admin e Anunciante embaixo (6 colunas no computador)
const span = ["lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"];
const order = [1, 2, 3, 0, 4];

export default async function Plataforma() {
  const T = await getT();
  const P = T(PLATAFORMA);
  return (
    <Page>
      <Hero slides={P.slides} strip={P.strip} label={T("Acquafy Platform")} />

      {/* 1 · módulos da plataforma (3 × 2) */}
      <Feature id="recursos" title={P.features.title} accent={P.features.accent} text={P.features.text} items={P.features.items} cols={3}>
        {/* o portal de verdade: telas que passam sozinhas e menu lateral clicável */}
        <div className="mt-[clamp(24px,3vw,40px)] rounded-[16px] bg-[radial-gradient(80%_90%_at_50%_50%,#ffffff_0%,#eaf3fe_75%)] p-[clamp(16px,3vw,48px)]">
          <SystemDemo />
        </div>
      </Feature>

      {/* 2 · App + AI + IoT */}
      <Split id="app" title={P.app.title} accent={P.app.accent} text={P.app.text} blocks={P.app.blocks} imgs={P.app.imgs} alt={T("App Acquafy no celular")} />

      {/* 3 · garantias */}
      <Feature id="garantias" title={P.trust.title} accent={P.trust.accent} items={P.trust.items} cols={4} />

      {/* 4 · operação global em números */}
      <Numbers id="global" title={P.global.title} accent={P.global.accent} stats={P.global.stats} dark />

      {/* 5 · mapa + 16 idiomas (4 por fileira no computador) */}
      {/* nomes dos idiomas ficam na própria língua (não passam pela tradução) */}
      <Feature id="idiomas" title={P.languages.title} accent={P.languages.accent}>
        <LanguagesMap items={PLATAFORMA.languages.items} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid grid-cols-2 gap-[clamp(10px,1.4vw,16px)] md:grid-cols-3 lg:grid-cols-4">
          {PLATAFORMA.languages.items.map((l) => (
            <li key={l.label} className={`${tile} flex items-center gap-[12px] px-[clamp(14px,1.6vw,22px)] py-[clamp(14px,1.4vw,18px)]`}>
              <img alt="" src={`/site/flags/${l.flag}.svg`} width={28} height={28} className="size-[28px] shrink-0 rounded-full object-cover" />
              <span className="font-heavy text-[clamp(15px,1.2vw,17px)] leading-[1.3] text-v-ink">{l.label}</span>
            </li>
          ))}
        </ul>
      </Feature>

      {/* 6 · perfis de acesso: cartões grandes com selo do parceiro ou ícone */}
      <section id="perfis" aria-labelledby="perfis-t" className={`${wrap} ${sec} scroll-mt-[80px]`}>
        <Head id="perfis-t" title={P.profiles.title} accent={P.profiles.accent} text={P.profiles.text} />
        <ul className="mt-[clamp(24px,3vw,40px)] grid gap-[clamp(12px,1.6vw,24px)] sm:grid-cols-2 lg:grid-cols-6">
          {order.map((i, k) => {
            const p = P.profiles.items[i];
            return (
              <li key={p.title} className={`ico-head ${tile} ${span[k]} flex flex-col p-[clamp(22px,2.2vw,32px)] ${k === 4 ? "sm:col-span-2" : ""}`}>
                {p.img ? (
                  <img alt="" src={p.img} loading="lazy" className="size-[64px] object-contain" />
                ) : (
                  <span className="grid size-[64px] place-items-center text-azul"><Icon name={p.icon ?? "user"} size={40} stroke={1.3} /></span>
                )}
                <p className="mt-[18px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.25] text-v-ink">{p.title}</p>
                <p className="mt-[8px] text-[15px] leading-[1.55] text-v-text">{p.text}</p>
                {/* o que cada perfil faz: uma coluna nos parceiros, duas nos cartões largos (Admin e Anunciante) */}
                <dl className={`mt-[22px] grid gap-[16px] ${k > 2 ? "sm:grid-cols-2 sm:gap-x-[24px]" : ""}`}>
                  {p.rows.map((r) => (
                    <div key={r.label} className="flex gap-[12px]">
                      <span className="grid size-[36px] shrink-0 place-items-center rounded-[10px] bg-white text-azul"><Icon name={r.icon} size={20} /></span>
                      <div>
                        <dt className="font-heavy text-[15px] leading-[1.35] text-v-ink">{r.label}</dt>
                        <dd className="mt-[2px] text-[14px] leading-[1.5] text-v-text">{r.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7 · como a plataforma conecta o ecossistema (3 × 2) */}
      <Steps id="ecossistema" title={P.ecosystem.title} steps={P.ecosystem.steps} />

      <CtaBand {...P.cta} icon="chat" />
    </Page>
  );
}
