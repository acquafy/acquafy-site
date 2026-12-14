import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Buscadores: tudo liberado, menos a API e as páginas de teste.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/demo", "/figma", "/tesla", "/telas-premium"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
