import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Páginas públicas para os buscadores (as de teste — demo, figma, tesla, telas-premium — ficam fora e com noindex).
const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/linha/essentials", priority: 0.9 },
  { path: "/linha/professional", priority: 0.9 },
  { path: "/linha/platinum", priority: 0.9 },
  { path: "/corporate-media", priority: 0.9 },
  { path: "/waas", priority: 0.9 },
  { path: "/voice-ai", priority: 0.7 },
  { path: "/plataforma", priority: 0.7 },
  { path: "/filtragem", priority: 0.7 },
  { path: "/parceiros", priority: 0.7 },
  { path: "/sobre", priority: 0.6 },
  { path: "/sustentabilidade", priority: 0.6 },
  { path: "/expansao-global", priority: 0.6 },
  { path: "/contact", priority: 0.6 },
  { path: "/central-de-suporte", priority: 0.6 },
  { path: "/termos-de-uso", priority: 0.2 },
  { path: "/politicas-privacidade", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: new Date(), changeFrequency: "weekly", priority: p.priority }));
}
