import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import LineBlocks from "@/components/v2/LineBlocks";
import { LINE_ESSENTIALS } from "@/lib/lines-v2";

// Linha Neo Essentials: estrutura da página de modelo da Tesla (tesla.com/model3) com os dados e a identidade da Acquafy.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Linha Neo Essentials — Acquafy"), description: T("Linha Neo Essentials: Neo UP, FIT, TOUCH, PLUS e SMART H₂. Purificadores para o dia a dia da sua casa, para comprar ou assinar."), path: "/lines/essentials", og: "essentials" });
}

export default async function Essentials() {
  const T = await getT();
  const L = T(LINE_ESSENTIALS);
  return (
    <Page>
      <Hero slides={L.slides} strip={L.strip} label={T("Linha Neo Essentials")} />
      <LineBlocks line={L} />
    </Page>
  );
}
