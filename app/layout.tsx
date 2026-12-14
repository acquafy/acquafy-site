import type { Metadata } from "next";
import { Bebas_Neue, Montserrat, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { HTML_LANG, RTL } from "@/lib/i18n";
import { dictOf, getLang, getT } from "@/lib/i18n-server";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { LangProvider } from "@/components/v2/LangProvider";

// Fontes do Figma "Acquafy - SITE".
const montserrat = Montserrat({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600", "700", "800"], variable: "--font-montserrat", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext", "cyrillic-ext"], weight: ["400", "500", "600", "700"], variable: "--font-jakarta", display: "swap" });

// Condensada alta do anúncio azul do Neo Media (igual à arte original da tela).
const oswald = Oswald({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600"], variable: "--font-oswald", display: "swap" });
const bebas = Bebas_Neue({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-bebas", display: "swap" });

// SEO geral: endereço público (metadataBase), título e descrição padrão, Open Graph/Twitter com a imagem da Home e
// liberado para os buscadores. Cada página completa com o próprio título, descrição, canônico e imagem (lib/seo.ts).
// Ícones: app/favicon.ico, app/icon.png e app/apple-icon.png (o símbolo do site antigo).
export async function generateMetadata(): Promise<Metadata> {
  const T = await getT();
  const lang = await getLang();
  const title = T("Acquafy — Purificadores de Água");
  const description = T("Acquafy — tecnologia e qualidade em purificadores de água para sua família e seu negócio.");
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title,
    description,
    openGraph: { type: "website", siteName: SITE_NAME, locale: HTML_LANG[lang].replace("-", "_"), title, description, images: [{ url: "/site/og/home.jpg", width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: ["/site/og/home.jpg"] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    formatDetection: { telephone: false },
  };
}

// dados estruturados (schema.org): a empresa e o site, para os buscadores mostrarem nome e logo
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      legalName: "Acquafy Corporation",
      url: SITE_URL,
      logo: `${SITE_URL}/site/acquafy-logo-512.png`,
      slogan: "The Global Smart Water Platform",
      foundingDate: "2020-09",
      parentOrganization: { "@type": "Organization", name: "Interfy Corporation", url: "https://www.interfycorp.com" },
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, publisher: { "@id": `${SITE_URL}/#organization` } },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={HTML_LANG[lang]} dir="ltr" data-rtl={RTL.has(lang) ? "" : undefined} className={`${montserrat.variable} ${jakarta.variable} ${oswald.variable} ${bebas.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <LangProvider lang={lang} dict={dictOf(lang)}>{children}</LangProvider>
        {/* medidor de elementos: só no desenvolvimento (npm run dev), nunca no site publicado */}
      </body>
    </html>
  );
}
