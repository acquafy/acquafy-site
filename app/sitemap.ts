import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Páginas públicas para os buscadores (as de teste — demo, figma, tesla, telas-premium — ficam fora e com noindex).
const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/lines/essentials", priority: 0.9 },
  { path: "/lines/professional", priority: 0.9 },
  { path: "/lines/platinum", priority: 0.9 },
  { path: "/corporate-media", priority: 0.9 },
  { path: "/waas", priority: 0.9 },
  { path: "/voice-ai", priority: 0.7 },
  { path: "/smart-platform", priority: 0.7 },
  { path: "/filtration", priority: 0.7 },
  { path: "/partners", priority: 0.7 },
  { path: "/about-us", priority: 0.6 },
  { path: "/sustainability", priority: 0.6 },
  { path: "/expansion", priority: 0.6 },
  { path: "/support", priority: 0.6 },
  { path: "/terms", priority: 0.2 },
  { path: "/privacy", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: new Date(), changeFrequency: "weekly", priority: p.priority }));
}
