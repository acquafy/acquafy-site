import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Tamanho de letra definido no celular: todo text-[..px] e leading-[..px] é multiplicado por --ts (textos) ou --tl (títulos,
// que crescem menos para não estourar a linha); as duas variáveis estão no globals.css. cqw/%/em (artes e telas) não mudam.
const scaled = (v: string, limit: number) => {
  const m = /^(?:(?:clamp|max|min)\(\s*)?(\d*\.?\d+)(px|rem)/.exec(v);
  if (!m || /cq[whi]|%|var\(/.test(v)) return v;
  return `calc(${v} * var(${+m[1] * (m[2] === "rem" ? 16 : 1) > limit ? "--tl" : "--ts"}))`;
};

/** Home (padrão Tesla): tokens "t-*" e fonte Avenir da marca.
 *  /figma (versão baseada no Figma "Acquafy - SITE"): tokens texto, base-escura, azul-base-escuro, roxo e fonte Montserrat. */
const config: Config = {
  corePlugins: { fontSize: false, lineHeight: false }, // refeitos em `plugins`, com a escala da letra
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
  plugins: [
    plugin(({ matchUtilities, theme }) => {
      matchUtilities(
        {
          text: (value: string | [string, string | { lineHeight?: string }], { modifier }) => {
            const [size, opt] = Array.isArray(value) ? value : [value, undefined];
            const lh = modifier ?? (typeof opt === "string" ? opt : opt?.lineHeight);
            return { fontSize: scaled(size, 20), ...(lh ? { lineHeight: scaled(lh, 28) } : {}) };
          },
        },
        { values: theme("fontSize"), modifiers: theme("lineHeight"), type: ["absolute-size", "relative-size", "length", "percentage"] },
      );
      matchUtilities({ leading: (value: string) => ({ lineHeight: scaled(value, 28) }) }, { values: theme("lineHeight") });
    }),
  ],
};

export default config;
