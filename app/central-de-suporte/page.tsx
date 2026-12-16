import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/v2/Header";
import { Footer, wrap } from "@/components/v2/Sections";
import Channels from "@/components/v2/Channels";
import ContactForm from "@/components/v2/ContactForm";
import Faq from "@/components/v2/Faq";
import Icon from "@/components/v2/Icon";
import { CONTACT } from "@/lib/contact";
import CONTATO from "@/content/contato.json";
import DATA from "@/content/suporte.json";

// Central de Suporte e contato em uma página só (estrutura da Central do site antigo): apresentação, atalhos, assuntos mais
// procurados, canais e a mensagem que abre pronta no WhatsApp ou no e-mail (#mensagem, destino dos "Fale com a Acquafy").
// Textos em content/suporte.json e content/contato.json (16 idiomas).
export async function generateMetadata(): Promise<Metadata> {
  const t = DATA[await getLang()];
  return pageMeta({ title: t.title, description: t.body, path: "/central-de-suporte" });
}

const LINKS = [
  { icon: "drop", href: "/#t03" },
  { icon: "devices", href: "/plataforma" },
  { icon: "support", href: "#mensagem" },
  { icon: "doc", href: "/termos-de-uso" },
];
// mesma ordem das perguntas: produtos, app, corporate media, parceiros, faturamento, instalação
const FAQ_HREF = ["/#t03", "/plataforma", "/corporate-media", "/parceiros", "/app/suporte", "#mensagem"];
const h2 = "font-heavy text-[clamp(26px,2.6vw,38px)] leading-[1.15] tracking-[-0.02em] text-v-ink";
const btn = "press inline-flex items-center justify-center gap-[8px] rounded-[10px] px-[22px] py-[13px] text-center font-heavy text-[15px] leading-[22px] transition-colors";

export default async function Suporte() {
  const lang = await getLang();
  const t = DATA[lang];
  const c = CONTATO[lang];
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        <section className="bg-v-sky">
          <div className={`${wrap} grid items-end gap-x-[40px] lg:grid-cols-[1fr_minmax(0,600px)]`}>
            <div className="self-center py-[clamp(32px,5vw,80px)] max-lg:pb-[24px]">
              <h1 className="font-heavy text-[clamp(32px,3.6vw,52px)] leading-[1.1] tracking-[-0.02em] text-v-ink">{t.title}</h1>
              <p className="mt-[12px] font-heavy text-[clamp(18px,1.5vw,22px)] leading-[1.35] text-azul">{t.subtitle}</p>
              <p className="mt-[12px] max-w-[560px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{t.body}</p>
              <div className="mt-[24px] flex flex-col gap-[10px] sm:flex-row sm:flex-wrap">
                <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className={`${btn} bg-azul text-white hover:bg-v-ink`}><Icon name="chat" size={20} />{c.whatsapp.cta}</a>
                <a href="#mensagem" className={`${btn} bg-white text-v-ink hover:bg-white/70`}><Icon name="send" size={20} />{c.form}</a>
              </div>
            </div>
            <img src="/site/suporte/atendimento.webp" alt="" width={1500} height={1275} className="mx-auto block h-auto w-full max-w-[420px] lg:max-w-[600px] lg:pt-[32px]" />
          </div>
        </section>

        <section aria-labelledby="sup-faq" className={`${wrap} pt-[clamp(40px,5vw,80px)]`}>
          <h2 id="sup-faq" className={h2}>{t.faqTitle}</h2>
          <ul className="mt-[clamp(20px,2.4vw,32px)] grid gap-[12px] sm:grid-cols-2 lg:grid-cols-4">
            {t.links.map((l, i) => (
              <li key={l.title}>
                <a href={LINKS[i].href} className="press flex h-full gap-[16px] rounded-[16px] bg-[#f4f7fb] p-[clamp(18px,2vw,28px)] transition-colors hover:bg-v-sky lg:flex-col">
                  <span className="grid size-[48px] shrink-0 place-items-center rounded-[12px] bg-white text-azul"><Icon name={LINKS[i].icon} size={28} /></span>
                  <span className="min-w-0">
                    <span className="block font-heavy text-[17px] leading-[1.3] text-v-ink">{l.title}</span>
                    <span className="mt-[6px] block text-[15px] leading-[1.5] text-v-text">{l.desc}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label={t.faqTitle} className={`${wrap} pt-[12px]`}>
          <Faq items={t.faq.map((f, i) => ({ q: f.question, a: f.answer, link: { label: f.cta, href: FAQ_HREF[i] } }))} />
        </section>

        <section aria-labelledby="sup-contato" className={`${wrap} pb-[clamp(48px,6vw,96px)] pt-[clamp(40px,5vw,80px)]`}>
          <h2 id="sup-contato" className={h2}>{c.title}</h2>
          <div className="mt-[clamp(20px,2.4vw,32px)]"><Channels t={c} email={CONTACT.support} /></div>
          <div id="mensagem" className="mt-[12px] scroll-mt-[80px]"><ContactForm t={c} /></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
