// Cor base de cada produto (a mesma dos cartões do site atual, CODE - Site Acquafy/lib/products.ts), para as fotos
// não ficarem todas brancas. ULTRA e MAX usam a cor da versão SPARK H₂. Fotos coloridas em public/img/c/<id>/<cor>.webp.
const BASE: Record<string, string> = {
  "neo-up": "wt",
  "neo-fit": "ap",
  "neo-touch": "bg",
  "neo-plus": "cm",
  "neo-smart-h2": "cz",
  "neo-ultra": "bg",
  "neo-ultra-spark": "cm",
  "neo-ultra-spark-h2": "bg",
  "neo-max": "cz",
  "neo-max-spark": "ap",
  "neo-max-spark-h2": "cz",
};

/** Foto do produto na cor base: /img/p/<id>.webp → /img/c/<id>/<cor>.webp (os Platinum e o Media seguem como estão). */
export const baseColor = (img: string): string => {
  const id = /^\/img\/p\/([a-z0-9-]+)\.webp$/.exec(img)?.[1];
  return id && BASE[id] ? `/img/c/${id}/${BASE[id]}.webp` : img;
};
