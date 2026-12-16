import type { NextConfig } from "next";
import path from "node:path";

// Site novo, projeto separado do site no ar.
// node_modules é um atalho (junction) para o do site atual; o Turbopack só aceita se a raiz cobrir os dois.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  // No ar, o serviço "portal" (vercel.json, pasta system/) responde por /app. No PC, com PORTAL_ORIGIN definido
  // (ex.: http://127.0.0.1:3001), este site repassa /app para o portal rodando à parte (npm run dev:portal).
  async rewrites() {
    const portal = process.env.PORTAL_ORIGIN?.replace(/\/$/, "");
    return portal ? [{ source: "/app", destination: `${portal}/app` }, { source: "/app/:path*", destination: `${portal}/app/:path*` }] : [];
  },
  // Endereços do site antigo (buscadores e links salvos) levam à página equivalente. Sem equivalente ainda: temporário.
  async redirects() {
    const to = (destination: string, permanent: boolean, ...sources: string[]) => sources.map((source) => ({ source, destination, permanent }));
    return [
      ...to("/central-de-suporte#mensagem", true, "/contact", "/contato"),
      ...to("/central-de-suporte", true, "/support-center"),
      ...to("/termos-de-uso", true, "/terms-of-use"),
      ...to("/politicas-privacidade", true, "/privacy-policy"),
      ...to("/linha/essentials", true, "/linha-neo", "/neo-line"),
      ...to("/linha/professional", true, "/neo-ultra"),
      ...to("/corporate-media", true, "/neo-media"),
      ...to("/plataforma", true, "/platform", "/app-ai-iot", "/tecnologia", "/technology"),
      ...to("/parceiros", true, "/parceria", "/partnership"),
      ...to("/sobre", true, "/about"),
      ...to("/expansao-global", true, "/global-expansion"),
      ...to("/filtragem", false, "/filtros", "/filters"),
      ...to("/", false, "/buy", "/checkout", "/compare", "/acessorios", "/accessories", "/artigos", "/artigos/:path*", "/articles", "/articles/:path*"),
    ];
  },
  // só no PC; na Vercel o node_modules é o do próprio projeto
  turbopack: process.env.VERCEL ? undefined : { root: path.resolve(__dirname, "..") },
};

export default nextConfig;
