import type { Config } from "tailwindcss";

/** Home (padrão Tesla): tokens "t-*" e fonte Avenir da marca.
 *  /figma (versão baseada no Figma "Acquafy - SITE"): tokens texto, base-escura, azul-base-escuro, roxo e fonte Montserrat. */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Padrão Tesla com o azul da Acquafy
        "t-title": "#171a20",
        "t-text": "#393c41",
        "t-muted": "#5c5e62",
        "t-card": "#f4f4f4",
        "t-line": "#d0d1d2",
        azul: "#0233c3",
        // Home V2 (SITE NEW V2): azul-marinho nos títulos, azul claro nos fundos
        "v-ink": "#0b1d4a",
        "v-text": "#46506a",
        "v-muted": "#6b7591",
        "v-sky": "#eef4fd",
        "v-mist": "#f6f9fe",
        "v-line": "#dfe7f3",
        "azul-hover": "#002ba8",
        // Versão Figma
        texto: "#333333",
        "base-escura": "#2a2a2b",
        "preto-acquafy": "#2f2f2f",
        "azul-base-escuro": "#23638d",
        "off-white": "#f9fbfc",
        roxo: "#5754ce",
      },
      fontFamily: {
        sans: ['"Avenir LT Pro:55 Roman"', '"Avenir Roman Fallback"', "Arial", "sans-serif"],
        mid: ['"Avenir LT Pro:65 Medium"', '"Avenir Roman Fallback"', "Arial", "sans-serif"],
        heavy: ['"Avenir LT Pro:85 Heavy"', '"Avenir Heavy Fallback"', "Arial", "sans-serif"],
        montserrat: ["var(--font-montserrat)", "Arial", "sans-serif"],
        jakarta: ["var(--font-jakarta)", "Arial", "sans-serif"],
        display: ["var(--font-bebas)", "var(--font-oswald)", '"Arial Narrow"', "sans-serif"],
        condensed: ["var(--font-oswald)", '"Arial Narrow"', "sans-serif"],
      },
      maxWidth: {
        site: "1720px",
      },
    },
  },
  plugins: [],
};

export default config;
