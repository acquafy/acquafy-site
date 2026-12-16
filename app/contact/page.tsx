import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/v2/Header";
import { Footer, wrap } from "@/components/v2/Sections";
import Channels from "@/components/v2/Channels";
import ContactForm from "@/components/v2/ContactForm";
import { CONTACT } from "@/lib/contact";
import DATA from "@/content/contato.json";

// Contato: canais oficiais e a mensagem que abre pronta no WhatsApp ou no e-mail. Textos do site antigo (16 idiomas).
export async function generateMetadata(): Promise<Metadata> {
  const t = DATA[await getLang()];
  return pageMeta({ title: t.title, description: t.body, path: "/contact" });
}

export default async function Contato() {
  const t = DATA[await getLang()];
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        <div className={`${wrap} pb-[clamp(48px,6vw,96px)] pt-[clamp(40px,5vw,80px)]`}>
          <h1 className="font-heavy text-[clamp(32px,3.6vw,52px)] leading-[1.1] tracking-[-0.02em] text-v-ink">{t.title}</h1>
          <p className="mt-[14px] max-w-[760px] text-[clamp(16px,1.2vw,19px)] leading-[1.5] text-v-text">{t.body}</p>
          <div className="mt-[clamp(28px,3vw,44px)]"><Channels t={t} email={CONTACT.email} /></div>
          <div className="mt-[12px]"><ContactForm t={t} /></div>
        </div>
      </main>
      <Footer />
    </>
  );
}
