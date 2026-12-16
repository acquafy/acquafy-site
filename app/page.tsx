import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/v2/Header";
import Hero from "@/components/v2/Hero";
import { HIGHLIGHTS } from "@/lib/home-v2";
import { Footer } from "@/components/v2/Sections";
import WaterQuality from "@/components/v2/WaterQuality";
import SnapSections from "@/components/v2/SnapSections";
import { S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13 } from "@/components/v2/HomeDoc";

// Home na estrutura do documento v2.0 (seção 07, "Mapa da nova homepage", pág. 8): 14 telas, nesta ordem.
// A linguagem visual vem das imagens de referência (SITE NEW V2\IMAGENS BASE). Textos em lib/home-doc.ts;
// banners (tela 01) em lib/pages-v2.ts. A barra fixa Acquafy AI entra só quando a integração estiver validada.

export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return pageMeta({ title: T("Acquafy — The Global Smart Water Platform"), description: T("Purificadores de água Acquafy com App + AI + IoT para casas e empresas. Compre ou assine pelo WaaS. The Global Smart Water Platform."), path: "/", og: "home" });
}

export default async function Page() {
  const T = await getT();
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        {/* 01 · Banners principais (com a faixa de destaques no rodapé da tela) */}
        <Hero strip={[...T(HIGHLIGHTS)]} />
        {/* 02 · Acquafy Voice + AI */}
        <S02 />
        {/* 03 · Neo Essentials */}
        <S03 />
        {/* 04 · Acquafy WaaS */}
        <S04 />
        {/* 05 · Neo Professional */}
        <S05 />
        {/* 06 · Neo Platinum */}
        <S06 />
        {/* 07 · Acquafy App */}
        <S07 />
        {/* 08 · Experiência com a água */}
        <S08 />
        {/* 09 · Tecnologia de filtragem */}
        <S09 />
        {/* Benefícios universais dos filtros (o mesmo bloco da página Filtragem) */}
        <WaterQuality intro />
        {/* 10 · Acquafy Corporate Media */}
        <S10 />
        {/* 11 · Acquafy Global Network */}
        <S11 />
        {/* 12 · Filtros e acessórios */}
        <S12 />
        {/* 13 · Rede Global, Programa Global de Parceiros e fecho */}
        <S13 />
      </main>
      {/* 14 · Rodapé */}
      <Footer />
      <SnapSections />
    </>
  );
}
