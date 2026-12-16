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
  // Endereços do site antigo levam à página equivalente.
  async redirects() {
    return [["/contato", "/contact"], ["/support-center", "/central-de-suporte"], ["/terms-of-use", "/termos-de-uso"], ["/privacy-policy", "/politicas-privacidade"], ["/parceria", "/parceiros"], ["/partnership", "/parceiros"]]
      .map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  // só no PC; na Vercel o node_modules é o do próprio projeto
  turbopack: process.env.VERCEL ? undefined : { root: path.resolve(__dirname, "..") },
};

export default nextConfig;
