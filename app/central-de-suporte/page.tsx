import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/v2/Header";
import { Footer, wrap } from "@/components/v2/Sections";
import Channels from "@/components/v2/Channels";
import Faq from "@/components/v2/Faq";
import { CONTACT } from "@/lib/contact";
import CONTATO from "@/content/contato.json";
import DATA from "@/content/suporte.json";

// Central de Suporte: canais da equipe e os assuntos mais procurados. Textos do site antigo (16 idiomas).
export async function generateMetadata(): Promise<Metadata> {
  const t = DATA[await getLang()];
  return pageMeta({ title: t.title, description: t.body, path: "/central-de-suporte" });
}

export default async function Suporte() {
  const lang = await getLang();
  const t = DATA[lang];
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        <div className={`${wrap} pt-[clamp(40px,5vw,80px)]`}>
          <h1 className="font-heavy text-[clamp(32px,3.6vw,52px)] leading-[1.1] tracking-[-0.02em] text-v-ink">{t.title}</h1>
          <p className="mt-[14px] max-w-[760px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{t.body}</p>
          <div className="mt-[clamp(28px,3vw,44px)]"><Channels t={CONTATO[lang]} email={CONTACT.support} /></div>
        </div>
        <section aria-labelledby="sup-faq" className={`${wrap} pb-[clamp(48px,6vw,96px)] pt-[clamp(48px,6vw,88px)]`}>
          <h2 id="sup-faq" className="font-heavy text-[clamp(26px,2.6vw,38px)] leading-[1.15] tracking-[-0.02em] text-v-ink">{t.faqTitle}</h2>
          <Faq className="mt-[clamp(20px,2.4vw,32px)]" items={t.faq.map((f) => ({ q: f.question, a: f.answer }))} />
        </section>
      </main>
      <Footer />
    </>
  );
}
