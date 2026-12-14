import type { NextConfig } from "next";
import path from "node:path";

// Site novo, projeto separado do site no ar. O checkout (/buy, /checkout) continua no site atual.
// node_modules é um atalho (junction) para o do site atual; o Turbopack só aceita se a raiz cobrir os dois.
const nextConfig: NextConfig = {
  images: { unoptimized: true },
  turbopack: { root: path.resolve(__dirname, "..") },
};

export default nextConfig;
