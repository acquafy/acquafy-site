import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import LegalPage, { LCards, LData, LHtml, LList, LP, LSec, LSub } from "@/components/v2/LegalPage";
import DATA from "@/content/privacidade.json";

// Políticas de Privacidade: o mesmo texto do site antigo, nos 16 idiomas.
export async function generateMetadata(): Promise<Metadata> {
  const t = DATA[await getLang()];
  return pageMeta({ title: `${t.title} — Acquafy`, description: t.sub, path: "/politicas-privacidade" });
}

const mail = <a href="mailto:info@acquafy.com" className="text-azul underline underline-offset-2">info@acquafy.com</a>;
const pairs = (v: string[][]) => v as [string, string][];

export default async function Privacidade() {
  const t = DATA[await getLang()];
  const id = (k: number) => t.nav[k - 1].id;
  return (
    <LegalPage title={t.title} sub={t.sub} updated={t.lastUpdate} navTitle={t.onThisPage} nav={t.nav}>
      <div className="flex flex-col gap-[14px]"><LHtml html={t.intro1} /><LP>{t.intro2}</LP></div>
      <LSec id={id(1)} title={t.s1Title}><LP>{t.s1Intro}</LP><LData items={pairs(t.s1Labels)} /></LSec>
      <LSec id={id(2)} title={t.s2Title}>
        <LSub title={t.s21Title}><LList items={t.s21Items} /></LSub>
        <LSub title={t.s22Title}><LList items={t.s22Items} /></LSub>
        <LSub title={t.s23Title}><LList items={t.s23Items} /></LSub>
      </LSec>
      <LSec id={id(3)} title={t.s3Title}><LP>{t.s3Intro}</LP><LList items={t.s3Items} /></LSec>
      <LSec id={id(4)} title={t.s4Title}><LP>{t.s4Intro}</LP><LCards items={t.s4Bases.map((b) => [b.base, b.desc])} /></LSec>
      <LSec id={id(5)} title={t.s5Title}>
        <LP>{t.s5Intro}</LP>
        <LSub title={t.s51Title}><LP>{t.s51Text}</LP></LSub>
        <LSub title={t.s52Title}><LP>{t.s52Text}</LP></LSub>
        <LSub title={t.s53Title}><LP>{t.s53Text}</LP></LSub>
        <LSub title={t.s54Title}><LP>{t.s54Text}</LP></LSub>
      </LSec>
      <LSec id={id(6)} title={t.s6Title}><LP>{t.s6Intro}</LP><LCards items={t.s6Cookies.map((c) => [c.tipo, c.desc])} /><LP>{t.s6Outro}</LP></LSec>
      <LSec id={id(7)} title={t.s7Title}><LP>{t.s7Intro}</LP><LList items={t.s7Items} /><LP>{t.s7Outro}</LP></LSec>
      <LSec id={id(8)} title={t.s8Title}><LP>{t.s8Intro}</LP><LList items={t.s8Items} /><LP>{t.s8Outro}</LP></LSec>
      <LSec id={id(9)} title={t.s9Title}><LP>{t.s9Intro}</LP><LCards items={t.s9Rights.map((r) => [r.direito, r.desc])} /><LP>{t.s9Outro1} {mail}{t.s9Outro2}</LP></LSec>
      <LSec id={id(10)} title={t.s10Title}><LP>{t.s10Intro}</LP><LList items={t.s10Items} /></LSec>
      <LSec id={id(11)} title={t.s11Title}><LP>{t.s11Text1}</LP><LP>{t.s11Text2} {mail}.</LP></LSec>
      <LSec id={id(12)} title={t.s12Title}><LP>{t.s12Intro}</LP><LList items={t.s12Items} /><LP>{t.s12Outro}</LP></LSec>
      <LSec id={id(13)} title={t.s13Title}><LP>{t.s13Intro}</LP><LData items={pairs(t.s13Labels)} /><LP>{t.s13Outro}</LP></LSec>
    </LegalPage>
  );
}
