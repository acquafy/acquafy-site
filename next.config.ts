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
  // pedaços dos vídeos (components/v2/StreamVideo.tsx): sem tipo de arquivo para baixar
  async headers() {
    return [{ source: "/site/v/:name/:part.dat", headers: [{ key: "Content-Type", value: "text/plain" }] }];
  },
  async redirects() {
    const to = (destination: string, permanent: boolean, ...sources: string[]) => sources.map((source) => ({ source, destination, permanent }));
    // Os endereços são em inglês, iguais nos 16 idiomas. Os em português (usados até 12/2026) levam aos novos.
    // Não usar como página nenhum endereço que já foi origem de redirecionamento permanente (ex.: /about): o navegador
    // de quem passou por ele guarda o caminho antigo, e os dois ficariam levando um ao outro.
    return [
      ...to("/support#message", true, "/contact", "/contato"),
      ...to("/support", true, "/central-de-suporte", "/support-center"),
      ...to("/terms", true, "/termos-de-uso", "/terms-of-use"),
      ...to("/privacy", true, "/politicas-privacidade", "/privacy-policy"),
      ...to("/lines/platinum", true, "/linha/premium"),
      ...to("/lines/:line", true, "/linha/:line"),
      ...to("/lines/essentials", true, "/linha-neo", "/neo-line"),
      ...to("/lines/professional", true, "/neo-ultra"),
      ...to("/corporate-media", true, "/neo-media"),
      ...to("/smart-platform", true, "/plataforma", "/platform", "/app-ai-iot", "/tecnologia", "/technology"),
      ...to("/partners", true, "/parceiros", "/parceria", "/partnership"),
      ...to("/about-us", true, "/sobre", "/about"),
      ...to("/expansion", true, "/expansao-global", "/global-expansion"),
      ...to("/sustainability", true, "/sustentabilidade"),
      ...to("/filtration", true, "/filtragem"),
      ...to("/filtration", false, "/filtros", "/filters"),
      ...to("/", false, "/buy", "/checkout", "/compare", "/acessorios", "/accessories", "/artigos", "/artigos/:path*", "/articles", "/articles/:path*"),
    ];
  },
  // só no PC; na Vercel o node_modules é o do próprio projeto
  turbopack: process.env.VERCEL ? undefined : { root: path.resolve(__dirname, "..") },
};

export default nextConfig;
