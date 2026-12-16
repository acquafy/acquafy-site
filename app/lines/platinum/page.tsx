import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import LineBlocks from "@/components/v2/LineBlocks";
import { LINE_PLATINUM } from "@/lib/lines-v2";

// Linha Neo Platinum: estrutura da página de modelo da Tesla (tesla.com/model3) com os dados e a identidade da Acquafy.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Linha Neo Platinum — Acquafy"), description: T("Linha Neo Platinum: Neo INFINITY, PRESTIGE e PRIME em aço inox, com LCD IPS Touch e osmose reversa. A expressão máxima do design e da tecnologia."), path: "/lines/platinum", og: "platinum" });
}

export default async function Platinum() {
  const T = await getT();
  const L = T(LINE_PLATINUM);
  return (
    <Page>
      <Hero slides={L.slides} strip={L.strip} label={T("Linha Neo Platinum")} />
      <LineBlocks line={L} />
    </Page>
  );
}
