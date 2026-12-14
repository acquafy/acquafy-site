import type { Metadata } from "next";
import { Bebas_Neue, Montserrat, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { HTML_LANG, RTL } from "@/lib/i18n";
import { dictOf, getLang, getT } from "@/lib/i18n-server";
import { LangProvider } from "@/components/v2/LangProvider";

// Fontes do Figma "Acquafy - SITE".
const montserrat = Montserrat({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-montserrat", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext", "cyrillic-ext"], weight: ["400", "500", "600", "700"], variable: "--font-jakarta", display: "swap" });

// Condensada alta do anúncio azul do Neo Media (igual à arte original da tela).
const oswald = Oswald({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600"], variable: "--font-oswald", display: "swap" });
const bebas = Bebas_Neue({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-bebas", display: "swap" });

// Mesmo título e descrição do site atual (traduzidos no idioma escolhido).
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  return {
    title: T("Acquafy — Purificadores de Água"),
    description: T("Acquafy — tecnologia e qualidade em purificadores de água para sua família e seu negócio."),
    // Protótipo: fora dos buscadores até o lançamento.
    robots: { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={HTML_LANG[lang]} dir="ltr" data-rtl={RTL.has(lang) ? "" : undefined} className={`${montserrat.variable} ${jakarta.variable} ${oswald.variable} ${bebas.variable}`}>
      <body>
        <LangProvider lang={lang} dict={dictOf(lang)}>{children}</LangProvider>
        {/* medidor de elementos: só no desenvolvimento (npm run dev), nunca no site publicado */}
      </body>
    </html>
  );
}
