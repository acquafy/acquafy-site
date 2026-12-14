import type { Metadata } from "next";

// SEO do site: endereço público, nome e o pacote de metadados de cada página (título, descrição, endereço canônico,
// Open Graph e Twitter com a imagem da página em /site/og/<página>.jpg, 1200×630, recortada do banner).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://acquafy.com").replace(/\/$/, "");
export const SITE_NAME = "Acquafy";

export function pageMeta({ title, description, path, og }: { title: string; description: string; path: string; og?: string }): Metadata {
  const image = `/site/og/${og ?? "home"}.jpg`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, url: path, title, description, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
