import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import Page from "@/components/v2/Page";
import Hero from "@/components/v2/Hero";
import LineBlocks from "@/components/v2/LineBlocks";
import { LINE_PLATINUM } from "@/lib/lines-v2";

// Linha Neo Platinum: estrutura da página de modelo da Tesla (tesla.com/model3) com os dados e a identidade da Acquafy.
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return { title: T("Linha Neo Platinum — Acquafy") };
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
