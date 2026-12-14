import type { Metadata } from "next";
import Header from "@/components/site/Header";
import HeroCarousel from "@/components/site/HeroCarousel";
import CardCarousel, { type Card } from "@/components/site/CardCarousel";
import { FeatureCard, Footer, GlobalBlock, TwoCards } from "@/components/site/Blocks";
import { Closing, EssentialsFeatures, FilterLines, LineIntro, MediaBlock, Partners, PremiumPanel, StatsStrip, Waas } from "@/components/site/HomeSections";
import BottomBar from "@/components/site/BottomBar";
import { BG, FAMILIES, brl, buy } from "@/lib/home";
import { LINES } from "@/lib/home-more";
import { linePage } from "@/lib/site";


// página de comparação: fora dos buscadores
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Home anterior (padrão Tesla), mantida em /tesla para comparação (backup: BACKUPACQUAFYTESLA).
// Home no padrão da Tesla (docs/revisao-tesla.md), com o conteúdo da home atual em versão curta (lib/home.ts, lib/home-more.ts).
// Ordem da home atual: banner → WaaS → linha Essentials → linha Premium → filtros → Acquafy Media → parceria → fecho.

const card = (f: (typeof FAMILIES)[number]): Card => ({
  id: f.id,
  eyebrow: f.line,
  title: f.name,
  line: `A partir de ${brl(f.usd)}`,
  underline: true,
  primary: { label: "Encomendar", href: buy(f) },
  secondary: { label: "Saiba mais", href: linePage(f.id) },
  bg: "premium" in f ? BG.premium : BG.essentials,
  cutouts: [f.cutout],
});
const ESSENTIALS = FAMILIES.filter((f) => !("premium" in f)).map(card);
const PREMIUM = FAMILIES.filter((f) => "premium" in f).map(card);

export default function Page() {
  return (
    <>
      <Header />
      <main className="pt-[56px]">
        <HeroCarousel />
        <StatsStrip />
        <Waas />
        <FeatureCard />
        <LineIntro {...LINES.essentials} />
        <CardCarousel cards={ESSENTIALS} label="Neo Essentials" />
        <EssentialsFeatures />
        <LineIntro {...LINES.premium} />
        <CardCarousel cards={PREMIUM} label="Neo Premium" />
        <PremiumPanel />
        <FilterLines />
        <MediaBlock />
        <Partners />
        <TwoCards />
        <GlobalBlock />
        <Closing />
      </main>
      <Footer />
      <BottomBar />
    </>
  );
}
