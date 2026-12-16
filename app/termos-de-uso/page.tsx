import type { Metadata } from "next";
import { getLang } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import LegalPage, { LData, LHtml, LList, LP, LSec, LSub } from "@/components/v2/LegalPage";
import DATA from "@/content/termos.json";

// Termos de Uso: o mesmo texto do site antigo, nos 16 idiomas.
export async function generateMetadata(): Promise<Metadata> {
  const t = DATA[await getLang()];
  return pageMeta({ title: `${t.title} — Acquafy`, description: t.sub, path: "/termos-de-uso" });
}

export default async function Termos() {
  const t = DATA[await getLang()];
  const s = t.sections;
  const id = (k: number) => t.navItems[k - 1].id;
  return (
    <LegalPage title={t.title} sub={t.sub} updated={t.lastUpdate} navTitle={t.sidebarLabel} nav={t.navItems}>
      <div className="flex flex-col gap-[14px]"><LHtml html={t.introP1} /><LP>{t.introP2}</LP></div>
      <LSec id={id(1)} title={s.s1.title}><LP>{s.s1.p1}</LP><LP>{s.s1.p2}</LP></LSec>
      <LSec id={id(2)} title={s.s2.title}><LP>{s.s2.p1}</LP><LP>{s.s2.p2}</LP></LSec>
      <LSec id={id(3)} title={s.s3.title}><LP>{s.s3.p1}</LP><LList items={s.s3.items} /></LSec>
      <LSec id={id(4)} title={s.s4.title}>
        <LSub title={s.s4.sub1t}><LP>{s.s4.sub1p}</LP></LSub>
        <LSub title={s.s4.sub2t}><LP>{s.s4.sub2p}</LP></LSub>
        <LSub title={s.s4.sub3t}><LP>{s.s4.sub3p}</LP></LSub>
      </LSec>
      <LSec id={id(5)} title={s.s5.title}>
        <LSub title={s.s5.sub1t}><LP>{s.s5.sub1p}</LP></LSub>
        <LSub title={s.s5.sub2t}><LP>{s.s5.sub2p}</LP></LSub>
        <LSub title={s.s5.sub3t}><LP>{s.s5.sub3p}</LP></LSub>
        <LSub title={s.s5.sub4t}><LP>{s.s5.sub4p}</LP></LSub>
      </LSec>
      <LSec id={id(6)} title={s.s6.title}><LP>{s.s6.p1}</LP><LP>{s.s6.p2}</LP><LP>{s.s6.p3}</LP></LSec>
      <LSec id={id(7)} title={s.s7.title}><LP>{s.s7.p1}</LP><LP>{s.s7.p2}</LP><LP>{s.s7.p3}</LP></LSec>
      <LSec id={id(8)} title={s.s8.title}><LP>{s.s8.p1}</LP><LP>{s.s8.p2}</LP></LSec>
      <LSec id={id(9)} title={s.s9.title}>
        <LP>{s.s9.p1pre} <a href="/politicas-privacidade" className="text-azul underline underline-offset-2">{t.privacyPolicyLink}</a>{s.s9.p1post}</LP>
        <LP>{s.s9.p2}</LP>
      </LSec>
      <LSec id={id(10)} title={s.s10.title}><LP>{s.s10.p1}</LP></LSec>
      <LSec id={id(11)} title={s.s11.title}><LP>{s.s11.p1}</LP><LP>{s.s11.p2}</LP></LSec>
      <LSec id={id(12)} title={s.s12.title}><LP>{s.s12.p1}</LP><LP>{s.s12.p2}</LP></LSec>
      <LSec id={id(13)} title={s.s13.title}><LP>{s.s13.p1}</LP><LP>{s.s13.p2}</LP><LP>{s.s13.p3}</LP></LSec>
      <LSec id={id(14)} title={s.s14.title}><LP>{s.s14.p1}</LP><LData items={[["E-mail", "info@acquafy.com"], ["Website", "acquafy.com/contact"]]} /></LSec>
    </LegalPage>
  );
}
