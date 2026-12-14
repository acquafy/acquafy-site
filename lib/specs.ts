/** Especificações de cada modelo. Copiado do comparador do site atual (components/CompareProductos.tsx):
 *  mesmos valores, sem tradução. Não editar aqui sem editar lá. */

export type Specs = {
  formato: string;
  dimMoldura: [number, number] | null; // [altura, largura] cm
  dimAltura: number; // cm
  dimAlturaBaseCopo: number | null; // cm
  dimLargura: number; // cm
  dimProfundidade: number; // cm
  funcoes: string;
  temperaturas: string;
  gas: boolean;
  h2: boolean;
  painel: string;
  app: boolean;
  iot: boolean;
  wifi: boolean;
  uv: boolean;
  compressor: boolean;
  filtragem: string;
  tanque: string;
  material: string;
  preco: string;
};

export type SpecProduct = {
  id: string;
  label: string;
  linha: "Essentials" | "Premium";
  specs: Specs;
};

type DimFields = Pick<Specs, "dimMoldura" | "dimAltura" | "dimAlturaBaseCopo" | "dimLargura" | "dimProfundidade">;
const DIMS_PEQUENOS: DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 23.04 };
const DIMS_MEDIOS:   DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 29.74 };
const DIMS_ULTRA:    DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 50 };
const DIMS_MAX:       DimFields = { dimMoldura: null, dimAltura: 118.4, dimAlturaBaseCopo: 77.76, dimLargura: 29.4, dimProfundidade: 50 };
const DIMS_MEDIA:     DimFields = { dimMoldura: null, dimAltura: 211.38, dimAlturaBaseCopo: null, dimLargura: 64.4, dimProfundidade: 30.6 };
const DIMS_INFINITY:  DimFields = { dimMoldura: null, dimAltura: 60,   dimAlturaBaseCopo: null,  dimLargura: 28,   dimProfundidade: 36.8 };
const DIMS_PRESTIGE:  DimFields = { dimMoldura: [48, 55], dimAltura: 43, dimAlturaBaseCopo: null, dimLargura: 50,  dimProfundidade: 38 };
const DIMS_PRIME:     DimFields = { dimMoldura: null, dimAltura: 43,   dimAlturaBaseCopo: null,  dimLargura: 50,   dimProfundidade: 38 };

export const SPECS: SpecProduct[] = [
  // ── Neo Essentials ──────────────────────────────────────────────
  {
    id: "neo-up", label: "Neo UP",
    linha: "Essentials",
    specs: { formato: "Bancada ou Parede", ...DIMS_PEQUENOS, funcoes: "—", temperaturas: "Natural", gas: false, h2: false, painel: "—", app: false, iot: false, wifi: false, uv: false, compressor: false, filtragem: "4 Filtros UF de Alta Performance", tanque: "—", material: "Acabamento premium", preco: "US$ 400.00" },
  },
  {
    id: "neo-fit", label: "Neo FIT",
    linha: "Essentials",
    specs: { formato: "Bancada ou Parede", ...DIMS_PEQUENOS, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: false, filtragem: "4 Filtros UF de Alta Performance", tanque: "400ml", material: "Acabamento premium", preco: "US$ 500.00" },
  },
  {
    id: "neo-touch", label: "Neo TOUCH",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_MEDIOS, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: false, filtragem: "4 Filtros UF de Alta Performance", tanque: "800ml", material: "Acabamento premium", preco: "US$ 600.00" },
  },
  {
    id: "neo-plus", label: "Neo PLUS",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_MEDIOS, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: false, filtragem: "4 Filtros UF de Alta Performance", tanque: "1500ml", material: "Acabamento premium", preco: "US$ 700.00" },
  },
  {
    id: "neo-smart-h2", label: "Neo SMART H₂",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_MEDIOS, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: true, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: false, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "800ml", material: "Acabamento premium", preco: "US$ 700.00" },
  },
  {
    id: "neo-ultra", label: "Neo ULTRA",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_ULTRA, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,000.00" },
  },
  {
    id: "neo-ultra-spark", label: "Neo ULTRA SPARK",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_ULTRA, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,200.00" },
  },
  {
    id: "neo-ultra-spark-h2", label: "Neo ULTRA SPARK H₂",
    linha: "Essentials",
    specs: { formato: "Bancada", ...DIMS_ULTRA, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: true, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,400.00" },
  },
  {
    id: "neo-max", label: "Neo MAX",
    linha: "Essentials",
    specs: { formato: "Coluna", ...DIMS_MAX, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,200.00" },
  },
  {
    id: "neo-max-spark", label: "Neo MAX SPARK",
    linha: "Essentials",
    specs: { formato: "Coluna", ...DIMS_MAX, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: false, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,400.00" },
  },
  {
    id: "neo-max-spark-h2", label: "Neo MAX SPARK H₂",
    linha: "Essentials",
    specs: { formato: "Coluna", ...DIMS_MAX, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: true, painel: "LED Touch 10.1\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Acabamento premium", preco: "US$ 1,600.00" },
  },
  // ── Acquafy Media ───────────────────────────────────────────────
  {
    id: "acquafy-media", label: "Acquafy Media",
    linha: "Premium",
    specs: { formato: "Totem Digital", ...DIMS_MEDIA, funcoes: "—", temperaturas: "Natural e Gelada", gas: false, h2: false, painel: "Samsung Business 43\" 24/7", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "5.000ml", material: "Aço inox", preco: "US$ 2,600.00" },
  },
  // ── Neo Premium ─────────────────────────────────────────────────
  {
    id: "neo-infinity", label: "Neo INFINITY",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_INFINITY, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,700.00" },
  },
  {
    id: "neo-infinity-spark", label: "Neo INFINITY SPARK",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_INFINITY, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,800.00" },
  },
  {
    id: "neo-infinity-spark-h2", label: "Neo INFINITY SPARK H₂",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_INFINITY, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: true, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,900.00" },
  },
  {
    id: "neo-prestige", label: "Neo PRESTIGE",
    linha: "Premium",
    specs: { formato: "Embutido", ...DIMS_PRESTIGE, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,730.00" },
  },
  {
    id: "neo-prestige-spark", label: "Neo PRESTIGE SPARK",
    linha: "Premium",
    specs: { formato: "Embutido", ...DIMS_PRESTIGE, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,830.00" },
  },
  {
    id: "neo-prestige-spark-h2", label: "Neo PRESTIGE SPARK H₂",
    linha: "Premium",
    specs: { formato: "Embutido", ...DIMS_PRESTIGE, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: true, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,930.00" },
  },
  {
    id: "neo-prime", label: "Neo PRIME",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_PRIME, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,700.00" },
  },
  {
    id: "neo-prime-spark", label: "Neo PRIME SPARK",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_PRIME, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: false, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,800.00" },
  },
  {
    id: "neo-prime-spark-h2", label: "Neo PRIME SPARK H₂",
    linha: "Premium",
    specs: { formato: "Bancada", ...DIMS_PRIME, funcoes: "", temperaturas: "Natural, Gelada e Quente", gas: true, h2: true, painel: "LCD IPS Touch 15.6\"", app: true, iot: true, wifi: true, uv: true, compressor: true, filtragem: "4 Filtros RO / Osmose Reversa de Alta Performance", tanque: "3000ml", material: "Aço inox", preco: "US$ 1,900.00" },
  },
];


export const specsOf = (id: string) => SPECS.find((p) => p.id === id)?.specs;

/** Centímetros no padrão brasileiro: 43,5 cm. */
export const cm = (n: number) => `${n.toLocaleString("pt-BR")} cm`;
