"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Product3D from "@/components/site/Product3D";
import { HEX } from "@/lib/demo";
import { model3d, panelFor } from "@/lib/models3d";
import { ORDER_FEE_BRL, leaseBRL, lineOf } from "@/lib/checkin";
import { checkinFamily, formatPrice, type CheckinColor, type CheckinFamily } from "./data";
import Gallery from "./Gallery";
import { usePanTo } from "@/lib/use-swipe";
import OrderStep from "./OrderStep";
import { useLang } from "@/components/v2/LangProvider";
import type { Lang } from "@/lib/i18n";

/* ── Spec data per variant ─────────────────────────────────────────────────── */
type VSpec = {
  formato: string;
  dimMoldura: [number, number] | null; // [altura, largura] cm
  dimAltura: number; // cm
  dimAlturaBaseCopo: number | null; // cm
  dimLargura: number; // cm
  dimProfundidade: number; // cm
  funcoes: string; temperaturas: string;
  gas: boolean; h2: boolean;
  painel: string; app: boolean; iot: boolean; wifi: boolean; uv: boolean;
  filtragem: string; tanque: string; material: string;
};

// ─── Formatação de cm por idioma (vírgula decimal para a maioria; ponto para en/zh/ja/ko/he) ──
const CM_COMMA_LOCALES = new Set<Lang>(["pt", "pt-pt", "es", "fr", "de", "it", "sv", "fi", "ru", "ro"]);
function localizeNum(n: number, lang: Lang): string {
  const s = String(n);
  return CM_COMMA_LOCALES.has(lang) ? s.replace(".", ",") : s;
}
function fmtCm(cm: number, lang: Lang): string {
  return `${localizeNum(cm, lang)}cm`;
}
function fmtCm2(pair: [number, number], lang: Lang): string {
  return `${localizeNum(pair[0], lang)} × ${localizeNum(pair[1], lang)}cm`;
}

// ─── Dimensões — exibidas em linhas próprias na ficha técnica (Altura/Largura/Profundidade) ──
// Medidas completas de fabricação (pés e base), mantidas aqui apenas como referência
// para o caso de precisarmos exibi-las futuramente — não usadas na UI hoje:
//   Pequenos (Up & Fit):       Altura 435mm + 8mm (pés) · Largura 294mm · Profundidade 230,4mm
//   Médios (Smart/Plus/Touch): Altura 435mm + 8mm (pés) · Largura 294mm · Profundidade 297,4mm
//   Ultra:                     Altura 435mm + 8mm (pés) · Largura 294mm · Profundidade 500mm
//   Max:                       Altura 1184mm + 8mm (pés) · Altura da base do copo 777,6mm · Largura 294mm · Profundidade 500mm
//   Acquafy Media:             Altura 2113,8mm + 22mm (base) · Largura 644mm · Profundidade 306mm · Profundidade da base 470mm
//   Infinity:                  Altura 600mm + 8mm (pés) · Largura 280mm · Profundidade 368mm
//   Prestige:                  Moldura 480×550mm (A×L) · Base 430mm + 8mm (pés) · Largura 500mm · Profundidade 380mm
//   Prime:                     Altura 430mm + 8mm (pés) · Largura 500mm · Profundidade 380mm
type DimFields = Pick<VSpec, "dimMoldura" | "dimAltura" | "dimAlturaBaseCopo" | "dimLargura" | "dimProfundidade">;
const DIMS_PEQUENOS: DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 23.04 };
const DIMS_MEDIOS:   DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 29.74 };
const DIMS_ULTRA:    DimFields = { dimMoldura: null, dimAltura: 43.5,  dimAlturaBaseCopo: null,  dimLargura: 29.4, dimProfundidade: 50 };
const DIMS_MAX:       DimFields = { dimMoldura: null, dimAltura: 118.4, dimAlturaBaseCopo: 77.76, dimLargura: 29.4, dimProfundidade: 50 };
const DIMS_MEDIA:     DimFields = { dimMoldura: null, dimAltura: 211.38, dimAlturaBaseCopo: null, dimLargura: 64.4, dimProfundidade: 30.6 };
const DIMS_INFINITY:  DimFields = { dimMoldura: null, dimAltura: 60,   dimAlturaBaseCopo: null,  dimLargura: 28,   dimProfundidade: 36.8 };
const DIMS_PRESTIGE:  DimFields = { dimMoldura: [48, 55], dimAltura: 43, dimAlturaBaseCopo: null, dimLargura: 50,  dimProfundidade: 38 };
const DIMS_PRIME:     DimFields = { dimMoldura: null, dimAltura: 43,   dimAlturaBaseCopo: null,  dimLargura: 50,   dimProfundidade: 38 };

const SPECS: Record<string, VSpec> = {
  "neo-up":                { formato: "Bancada ou Parede", ...DIMS_PEQUENOS, funcoes: "—",      temperaturas: "Natural",                  gas: false, h2: false, painel: "—",                  app: false, iot: false, wifi: false, uv: false, filtragem: "4 Filtros UF de Alta Performance", tanque: "—",      material: "Acabamento premium" },
  "neo-fit":               { formato: "Bancada ou Parede", ...DIMS_PEQUENOS, funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "400ml",  material: "Acabamento premium" },
  "neo-smart-h2":          { formato: "Bancada",           ...DIMS_MEDIOS,   funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: true,  painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "800ml",  material: "Acabamento premium" },
  "neo-touch":             { formato: "Bancada",           ...DIMS_MEDIOS,   funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "800ml",  material: "Acabamento premium" },
  "neo-plus":              { formato: "Bancada",           ...DIMS_MEDIOS,   funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "1500ml", material: "Acabamento premium" },
  "neo-ultra":             { formato: "Bancada",           ...DIMS_ULTRA,    funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium" },
  "neo-ultra-spark":       { formato: "Bancada",           ...DIMS_ULTRA,    funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium" },
  "neo-ultra-spark-h2":    { formato: "Bancada",           ...DIMS_ULTRA,    funcoes: "8 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: true,  painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Acabamento premium" },
  "neo-max":               { formato: "Coluna",            ...DIMS_MAX,      funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium" },
  "neo-max-spark":         { formato: "Coluna",            ...DIMS_MAX,      funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: false, painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros UF de Alta Performance", tanque: "3000ml", material: "Acabamento premium" },
  "neo-max-spark-h2":      { formato: "Coluna",            ...DIMS_MAX,      funcoes: "8 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: true,  painel: "LED Touch 10.1\"",    app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Acabamento premium" },
  "neo-infinity":          { formato: "Bancada",           ...DIMS_INFINITY, funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-infinity-spark":    { formato: "Bancada",           ...DIMS_INFINITY, funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-infinity-spark-h2": { formato: "Bancada",           ...DIMS_INFINITY, funcoes: "8 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: true,  painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prestige":          { formato: "Embutido",          ...DIMS_PRESTIGE, funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prestige-spark":    { formato: "Embutido",          ...DIMS_PRESTIGE, funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prestige-spark-h2": { formato: "Embutido",          ...DIMS_PRESTIGE, funcoes: "8 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: true,  painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prime":             { formato: "Bancada",           ...DIMS_PRIME,    funcoes: "6 em 1", temperaturas: "Natural, Gelada e Quente", gas: false, h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prime-spark":       { formato: "Bancada",           ...DIMS_PRIME,    funcoes: "7 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: false, painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "neo-prime-spark-h2":    { formato: "Bancada",           ...DIMS_PRIME,    funcoes: "8 em 1", temperaturas: "Natural, Gelada e Quente", gas: true,  h2: true,  painel: "LCD IPS Touch 15.6\"", app: true,  iot: true,  wifi: true,  uv: true,  filtragem: "4 Filtros RO / Osmose Reversa",   tanque: "3000ml", material: "Aço inox" },
  "acquafy-media":          { formato: "Totem Digital",     ...DIMS_MEDIA,    funcoes: "—",      temperaturas: "Natural e Gelada",          gas: false, h2: false, painel: "Samsung Business 43\" 24/7", app: true, iot: true, wifi: true, uv: true, filtragem: "4 Filtros UF de Alta Performance", tanque: "5.000ml", material: "Aço inox" },
};

const SPEC_VALUES: Record<string, Record<Lang, string>> = {
  "Bancada ou Parede": { pt: "Bancada ou Parede", "pt-pt": "Bancada ou Parede", en: "Countertop or Wall", "en-gb": "Countertop or Wall", es: "Encimera o Pared", fr: "Comptoir ou Mur", de: "Arbeitsplatte oder Wand", it: "Piano o Parete", zh: "台面或墙面", ja: "カウンターまたは壁面", ko: "카운터탑 또는 벽면", sv: "Bänkskiva eller Vägg", fi: "Työtaso tai Seinä", ru: "Столешница или Стена", ro: "Blat sau Perete", he: "שיש או קיר" },
  "Bancada":           { pt: "Bancada", "pt-pt": "Bancada", en: "Countertop", "en-gb": "Countertop", es: "Encimera", fr: "Comptoir", de: "Arbeitsplatte", it: "Piano", zh: "台面", ja: "カウンター", ko: "카운터탑", sv: "Bänkskiva", fi: "Työtaso", ru: "Столешница", ro: "Blat", he: "שיש" },
  "Coluna":            { pt: "Coluna", "pt-pt": "Coluna", en: "Column", "en-gb": "Column", es: "Columna", fr: "Colonne", de: "Säule", it: "Colonna", zh: "立式", ja: "コラム型", ko: "컬럼형", sv: "Kolonn", fi: "Pylväs", ru: "Колонна", ro: "Coloană", he: "עמודה" },
  "Embutido":          { pt: "Embutido", "pt-pt": "Embutido", en: "Built-in", "en-gb": "Built-in", es: "Empotrado", fr: "Encastré", de: "Eingebaut", it: "Da incasso", zh: "嵌入式", ja: "ビルトイン", ko: "빌트인", sv: "Inbyggd", fi: "Upotettava", ru: "Встроенный", ro: "Încastrat", he: "מובנה" },
  "Totem Digital":     { pt: "Totem Digital", "pt-pt": "Totem Digital", en: "Digital Totem", "en-gb": "Digital Totem", es: "Tótem Digital", fr: "Totem Digital", de: "Digitaler Totem", it: "Totem Digitale", zh: "数字立牌", ja: "デジタルトーテム", ko: "디지털 토템", sv: "Digital Totem", fi: "Digitaalinen Totem", ru: "Цифровой Тотем", ro: "Totem Digital", he: "טוטם דיגיטלי" },
  "Natural":                       { pt: "Natural", "pt-pt": "Natural", en: "Natural", "en-gb": "Natural", es: "Natural", fr: "Naturelle", de: "Natürlich", it: "Naturale", zh: "常温", ja: "常温", ko: "상온", sv: "Naturlig", fi: "Luonnollinen", ru: "Обычная", ro: "Naturală", he: "טבעי" },
  "Natural, Gelada e Quente":      { pt: "Natural, Gelada e Quente", "pt-pt": "Natural, Fria e Quente", en: "Cold, Hot & Ambient", "en-gb": "Cold, Hot & Ambient", es: "Natural, Fría y Caliente", fr: "Naturelle, Froide et Chaude", de: "Kalt, Heiß & Raumtemperatur", it: "Naturale, Fredda e Calda", zh: "常温、冷水和热水", ja: "常温・冷水・温水", ko: "상온·냉수·온수", sv: "Naturlig, Kall och Varm", fi: "Luonnollinen, Kylmä ja Kuuma", ru: "Обычная, Холодная и Горячая", ro: "Naturală, Rece și Caldă", he: "טבעי, קר וחם" },
  "Natural e Gelada":              { pt: "Natural e Gelada", "pt-pt": "Natural e Fria", en: "Ambient & Cold", "en-gb": "Ambient & Cold", es: "Natural y Fría", fr: "Naturelle et Froide", de: "Raumtemperatur & Kalt", it: "Naturale e Fredda", zh: "常温和冷水", ja: "常温と冷水", ko: "상온 및 냉수", sv: "Naturlig och Kall", fi: "Luonnollinen ja Kylmä", ru: "Обычная и Холодная", ro: "Naturală și Rece", he: "טבעי וקר" },
  "4 Filtros UF de Alta Performance": { pt: "4 Filtros UF de Alta Performance", "pt-pt": "4 Filtros UF de Alta Performance", en: "4 High-Performance UF Filters", "en-gb": "4 High-Performance UF Filters", es: "4 Filtros UF de Alto Rendimiento", fr: "4 Filtres UF Haute Performance", de: "4 Hochleistungs-UF-Filter", it: "4 Filtri UF ad Alta Prestazione", zh: "4级高性能超滤膜", ja: "高性能UFフィルター4段", ko: "고성능 UF 필터 4단계", sv: "4 Högpresterande UF-filter", fi: "4 Suorituskykyistä UF-suodatinta", ru: "4 Высокопроизводительных UF-фильтра", ro: "4 Filtre UF de Înaltă Performanță", he: "4 מסנני UF בעלי ביצועים גבוהים" },
  "4 Filtros RO / Osmose Reversa":    { pt: "4 Filtros RO / Osmose Reversa", "pt-pt": "4 Filtros RO / Osmose Inversa", en: "4 RO / Reverse Osmosis Filters", "en-gb": "4 RO / Reverse Osmosis Filters", es: "4 Filtros RO / Ósmosis Inversa", fr: "4 Filtres RO / Osmose Inverse", de: "4 RO / Umkehrosmose-Filter", it: "4 Filtri RO / Osmosi Inversa", zh: "4级反渗透过滤", ja: "逆浸透フィルター4段", ko: "역삼투압 필터 4단계", sv: "4 RO / Omvänd Osmos-filter", fi: "4 RO / Käänteisosmoosi-suodatinta", ru: "4 РО / Фильтра обратного осмоса", ro: "4 Filtre RO / Osmoză Inversă", he: "4 מסנני RO / אוסמוזה הפוכה" },
  "Acabamento premium":  { pt: "Acabamento premium", "pt-pt": "Acabamento premium", en: "Premium finish", "en-gb": "Premium finish", es: "Acabado premium", fr: "Finition premium", de: "Premium-Oberfläche", it: "Finitura premium", zh: "高级涂装", ja: "プレミアム仕上げ", ko: "프리미엄 마감", sv: "Premium ytbehandling", fi: "Premium-viimeistely", ru: "Премиальная отделка", ro: "Finisaj premium", he: "גימור פרימיום" },
  "Aço inox":            { pt: "Aço inox", "pt-pt": "Aço inoxidável", en: "Stainless steel", "en-gb": "Stainless steel", es: "Acero inoxidable", fr: "Acier inoxydable", de: "Edelstahl", it: "Acciaio inox", zh: "不锈钢", ja: "ステンレス鋼", ko: "스테인리스 스틸", sv: "Rostfritt stål", fi: "Ruostumaton teräs", ru: "Нержавеющая сталь", ro: "Oțel inoxidabil", he: "נירוסטה" },
  "Ultra Rápido com Gestão de Mídia": { pt: "Ultra Rápido com Gestão de Mídia", "pt-pt": "Ultra Rápido com Gestão de Média", en: "Ultra Fast with Media Management", "en-gb": "Ultra Fast with Media Management", es: "Ultra Rápido con Gestión de Medios", fr: "Ultra Rapide avec Gestion des Médias", de: "Ultraschnell mit Medienverwaltung", it: "Ultra Veloce con Gestione Media", zh: "超高速媒体管理", ja: "超高速メディア管理", ko: "초고속 미디어 관리", sv: "Ultrasnabb med mediehantering", fi: "Erittäin nopea medianhallinnalla", ru: "Ультрабыстрый с управлением медиа", ro: "Ultra Rapid cu Gestionare Media", he: "מהיר במיוחד עם ניהול מדיה" },
  "Tanque de Água Natural":  { pt: "Tanque de Água Natural", "pt-pt": "Tanque de Água Natural", en: "Natural Water Tank", "en-gb": "Natural Water Tank", es: "Tanque de Agua Natural", fr: "Réservoir d'eau naturelle", de: "Naturwassertank", it: "Serbatoio d'acqua naturale", zh: "天然水箱", ja: "天然水タンク", ko: "천연수 탱크", sv: "Naturvattentank", fi: "Luonnonvesisäiliö", ru: "Резервуар для природной воды", ro: "Rezervor de apa naturala", he: "מיכל מים טבעיים" },
  "Sensores de Proximidade": { pt: "Sensores de Proximidade", "pt-pt": "Sensores de Proximidade", en: "Proximity Sensors", "en-gb": "Proximity Sensors", es: "Sensores de Proximidad", fr: "Capteurs de Proximité", de: "Näherungssensoren", it: "Sensori di Prossimità", zh: "近距离传感器", ja: "近接センサー", ko: "근접 센서", sv: "Närhetssensorer", fi: "Lähestymisanturit", ru: "Датчики приближения", ro: "Senzori de Proximitate", he: "חיישני קרבה" },
  "2 (copos e garrafas)":    { pt: "2 (copos e garrafas)", "pt-pt": "2 (copos e garrafas)", en: "2 (cups and bottles)", "en-gb": "2 (cups and bottles)", es: "2 (vasos y botellas)", fr: "2 (tasses et bouteilles)", de: "2 (Tassen und Flaschen)", it: "2 (tazze e bottiglie)", zh: "2（杯子和瓶子）", ja: "2（カップとボトル）", ko: "2 (컵 및 병)", sv: "2 (koppar och flaskor)", fi: "2 (kupit ja pullot)", ru: "2 (стаканы и бутылки)", ro: "2 (pahare si sticle)", he: "2 (כוסות ובקבוקים)" },
  "Plataforma de Mídia":     { pt: "Plataforma de Mídia", "pt-pt": "Plataforma de Media", en: "Media Platform", "en-gb": "Media Platform", es: "Plataforma de Medios", fr: "Plateforme Media", de: "Medienplattform", it: "Piattaforma Media", zh: "媒体平台", ja: "メディアプラットフォーム", ko: "미디어 플랫폼", sv: "Medieplattform", fi: "Mediapalvelu", ru: "Медиаплатформа", ro: "Platforma Media", he: "פלטפורמת מדיה" },
  "Digital + Receita Recorrente": { pt: "Digital + Receita Recorrente", "pt-pt": "Digital + Receita Recorrente", en: "Digital + Recurring Revenue", "en-gb": "Digital + Recurring Revenue", es: "Digital + Ingresos Recurrentes", fr: "Digital + Revenus Récurrents", de: "Digital + Wiederkehrender Umsatz", it: "Digitale + Ricavi Ricorrenti", zh: "数字化 + 经常性收入", ja: "デジタル + 継続収益", ko: "디지털 + 반복 수익", sv: "Digital + Återkommande Intäkter", fi: "Digitaalinen + Toistuvat Tulot", ru: "Цифровой + Регулярный доход", ro: "Digital + Venituri Recurente", he: "דיגיטלי + הכנסות חוזרות" },
};

function translateSpecValue(val: string, lang: Lang): string {
  return SPEC_VALUES[val]?.[lang] ?? val;
}

const LABELS: Record<Lang, {
  formato: string; dimMoldura: string; dimAltura: string; dimAlturaBaseCopo: string; dimLargura: string; dimProfundidade: string; dimensoes: string; filtragem: string; temperaturas: string; gasLabel: string; h2Label: string;
  painel: string; app: string; aiIot: string; wifi: string; tanque: string; material: string; computador: string;
  fichaTecnica: string; demaisFuncionalidades: string; ocultarFuncionalidades: string;
  garantias: string; detalhesContaTitle: string;
  navProduto: string; navCores: string; navFiltros: string; navGarantias: string; navCep: string; navConta: string;
  nomeLabel: string; emailLabel: string; email2Label: string; telLabel: string;
  cepTitle: string; calcular: string;
  consentText: string; liAceito: string; termosDeUso: string;
  payCash: string; payLease: string; payFinance: string;
  finNote: string; perMonth: string; parcelaTitle: string; parcelaDesc: string; dueTodayTitle: string; freteNote: string;
  coresLabel: string; encomendar: string;
  pedidoConfirmado: string; precisaMaisAlgo: string;
  compareProdutos: string; acquafyMedia: string; sejaUmParceiro: string; comprarOutro: string;
  errNome: string; errEmail: string; errEmail2: string; errTel: string;
  semJuros: string;
  filtrosAltaPerformance: string; tabelaBeneficios: string;
  garantiaTitulo: string; garantiaDesc: string; filtroVidaTitulo: string; filtroVidaDesc: string;
  freteGratis: string; digitarCep: string; mapaEntrega: string;
  filtrosBanner: string; imagemBanner: string;
  imagemAnterior: string; proximaImagem: string;
  termosModalTitulo: string; termosIframe: string;
  adicionadoCarrinho: string; totalLabel: string;
  buscarPais: string; cepNaoEncontrado: string; erroCep: string;
  zipDeliveryLabel: string; zipBillingLabel: string;
  disponivelEm: string; entregaPrefix: string;
  valorEstimadoTitle: string; valorEstimadoDesc: string;
  taxaPedidoTitle: string; taxaPedidoDesc: string;
  pagamentoTitle: string; taxaReservaPrefix: string; taxaReservaSuffix: string;
}> = {
  pt: {
    formato: "Formato", dimMoldura: "Moldura (A×L)", dimAltura: "Altura", dimAlturaBaseCopo: "Altura da base do copo", dimLargura: "Largura", dimProfundidade: "Profundidade", dimensoes: "Dimensões (A×L×P)", filtragem: "Sistema de Filtragem", temperaturas: "Temperaturas",
    gasLabel: "Água com Gás", h2Label: "Água Hidrogenada",
    painel: "Painel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tanque", material: "Material", computador: "Computador",
    fichaTecnica: "Ficha técnica", demaisFuncionalidades: "Demais funcionalidades", ocultarFuncionalidades: "Ocultar funcionalidades",
    garantias: "Garantias", detalhesContaTitle: "Detalhes de sua conta",
    navProduto: "Produto", navCores: "Cores", navFiltros: "Filtros", navGarantias: "Garantias", navCep: "Entrega", navConta: "Conta",
    nomeLabel: "Nome Completo", emailLabel: "Endereço de Email", email2Label: "Confirme Endereço de Email", telLabel: "Número de Telefone",
    cepTitle: "Adicione seu CEP", calcular: "Calcular",
    consentText: "Ao prosseguir, autorizo a Acquafy a entrar em contato comigo sobre esta solicitação e a me enviar informações sobre produtos e serviços. Posso cancelar a qualquer momento.",
    liAceito: "Li e aceito os", termosDeUso: "Termos de Uso",
    payCash: "Encomendar", payLease: "Locação", payFinance: "Financiar",
    finNote: "Pagamento em 36 parcelas mensais. Consulte condições no momento da compra.", perMonth: "/mês", parcelaTitle: "Parcela estimada", parcelaDesc: "Em 36 parcelas mensais", dueTodayTitle: "Devido hoje",
    freteNote: "Frete grátis para compras acima de R$ 500,00. Entrega em todo o Brasil.",
    coresLabel: "Cores", encomendar: "Encomendar",
    pedidoConfirmado: "Adicionado ao carrinho!", precisaMaisAlgo: "Precisa de mais algo?",
    compareProdutos: "Compare produtos", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Seja um Parceiro", comprarOutro: "Comprar outro?",
    errNome: "Informe nome e sobrenome", errEmail: "Email inválido", errEmail2: "Os emails não coincidem", errTel: "Número inválido",
    semJuros: "12x sem juros · ",
    filtrosAltaPerformance: "Filtros de Alta Performance", tabelaBeneficios: "Tabela de Benefícios",
    garantiaTitulo: "Garantia do Purificador", garantiaDesc: "1 ano de garantia de fábrica contra defeitos de fabricação. Suporte técnico especializado incluso.",
    filtroVidaTitulo: "Vida útil dos Filtros", filtroVidaDesc: "Filtros com duração de 12 meses.",
    freteGratis: "Frete grátis", digitarCep: "Digite seu CEP para ver a localização de entrega",
    mapaEntrega: "Mapa de entrega", filtrosBanner: "Filtros de Alta Performance", imagemBanner: "Imagem do banner de filtros",
    imagemAnterior: "Imagem anterior", proximaImagem: "Próxima imagem",
    termosModalTitulo: "Termos de Uso", termosIframe: "Termos de Uso",
    adicionadoCarrinho: "Adicionado ao carrinho!", totalLabel: "Total",
    buscarPais: "Buscar país...", cepNaoEncontrado: "CEP não encontrado.", erroCep: "Erro ao consultar CEP. Tente novamente.",
    zipDeliveryLabel: "ZIP Code de Entrega", zipBillingLabel: "ZIP Code de Cobrança",
    disponivelEm: "Disponível em: ~10 semanas", entregaPrefix: "Entrega",
    valorEstimadoTitle: "Valor estimado de compra", valorEstimadoDesc: "Inclui o valor do produto e o depósito do pedido",
    taxaPedidoTitle: "Depósito do pedido", taxaPedidoDesc: "Depósito do pedido, não reembolsável",
    pagamentoTitle: "Pagamento", taxaReservaPrefix: "O depósito do pedido de", taxaReservaSuffix: "é cobrado agora para reservar seu produto e não é reembolsável.",
  },
  "pt-pt": {
    formato: "Formato", dimMoldura: "Moldura (A×L)", dimAltura: "Altura", dimAlturaBaseCopo: "Altura da base do copo", dimLargura: "Largura", dimProfundidade: "Profundidade", dimensoes: "Dimensões (A×L×P)", filtragem: "Sistema de Filtragem", temperaturas: "Temperaturas",
    gasLabel: "Água com Gás", h2Label: "Água Hidrogenada",
    painel: "Painel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tanque", material: "Material", computador: "Computador",
    fichaTecnica: "Ficha técnica", demaisFuncionalidades: "Mais funcionalidades", ocultarFuncionalidades: "Ocultar funcionalidades",
    garantias: "Garantias", detalhesContaTitle: "Detalhes da sua conta",
    navProduto: "Produto", navCores: "Cores", navFiltros: "Filtros", navGarantias: "Garantias", navCep: "Entrega", navConta: "Conta",
    nomeLabel: "Nome Completo", emailLabel: "Endereço de Email", email2Label: "Confirme Endereço de Email", telLabel: "Número de Telefone",
    cepTitle: "Introduza o seu código postal", calcular: "Calcular",
    consentText: "Ao prosseguir, autorizo a Acquafy a contactar-me sobre este pedido e a enviar-me informações sobre produtos e serviços. Posso cancelar a qualquer momento.",
    liAceito: "Li e aceito os", termosDeUso: "Termos de Utilização",
    payCash: "Encomendar", payLease: "Aluguer", payFinance: "Financiar",
    finNote: "Pagamento em 36 prestações mensais. Consulte as condições no momento da compra.", perMonth: "/mês", parcelaTitle: "Prestação estimada", parcelaDesc: "Em 36 prestações mensais", dueTodayTitle: "A pagar hoje",
    freteNote: "Envio gratuito para compras acima de R$ 500,00. Entrega em todo o Brasil.",
    coresLabel: "Cores", encomendar: "Encomendar",
    pedidoConfirmado: "Adicionado ao carrinho!", precisaMaisAlgo: "Precisa de mais algo?",
    compareProdutos: "Comparar produtos", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Seja Parceiro", comprarOutro: "Comprar outro?",
    errNome: "Indique nome e apelido", errEmail: "Email inválido", errEmail2: "Os emails não coincidem", errTel: "Número inválido",
    semJuros: "12x sem juros · ",
    filtrosAltaPerformance: "Filtros de Alta Performance", tabelaBeneficios: "Tabela de Benefícios",
    garantiaTitulo: "Garantia do Purificador", garantiaDesc: "1 ano de garantia de fábrica contra defeitos de fabricação. Suporte técnico especializado incluído.",
    filtroVidaTitulo: "Vida útil dos Filtros", filtroVidaDesc: "Filtros com duração de 12 meses.",
    freteGratis: "Envio gratuito", digitarCep: "Introduza o código postal para ver a localização de entrega",
    mapaEntrega: "Mapa de entrega", filtrosBanner: "Filtros de Alta Performance", imagemBanner: "Imagem do banner de filtros",
    imagemAnterior: "Imagem anterior", proximaImagem: "Próxima imagem",
    termosModalTitulo: "Termos de Utilização", termosIframe: "Termos de Utilização",
    adicionadoCarrinho: "Adicionado ao carrinho!", totalLabel: "Total",
    buscarPais: "Pesquisar país...", cepNaoEncontrado: "Código postal não encontrado.", erroCep: "Erro ao consultar o código postal. Tente novamente.",
    zipDeliveryLabel: "Código Postal de Entrega", zipBillingLabel: "Código Postal de Faturação",
    disponivelEm: "Disponível em: ~10 semanas", entregaPrefix: "Entrega",
    valorEstimadoTitle: "Valor estimado de compra", valorEstimadoDesc: "Inclui o valor do produto e o depósito da encomenda",
    taxaPedidoTitle: "Depósito da encomenda", taxaPedidoDesc: "Depósito da encomenda, não reembolsável",
    pagamentoTitle: "Pagamento", taxaReservaPrefix: "O depósito da encomenda de", taxaReservaSuffix: "é cobrado agora para reservar o seu produto e não é reembolsável.",
  },
  en: {
    formato: "Format", dimMoldura: "Frame (H×W)", dimAltura: "Height", dimAlturaBaseCopo: "Cup base height", dimLargura: "Width", dimProfundidade: "Depth", dimensoes: "Dimensions (H×W×D)", filtragem: "Filtration System", temperaturas: "Temperatures",
    gasLabel: "Sparkling Water", h2Label: "Hydrogen Water",
    painel: "Panel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tank", material: "Material", computador: "Computer",
    fichaTecnica: "Specifications", demaisFuncionalidades: "More features", ocultarFuncionalidades: "Hide features",
    garantias: "Warranties", detalhesContaTitle: "Account details",
    navProduto: "Product", navCores: "Colors", navFiltros: "Filters", navGarantias: "Warranty", navCep: "Delivery", navConta: "Account",
    nomeLabel: "Full Name", emailLabel: "Email Address", email2Label: "Confirm Email Address", telLabel: "Phone Number",
    cepTitle: "Enter your ZIP code", calcular: "Calculate",
    consentText: "By proceeding, I authorize Acquafy to contact me about this request and to send me information about products and services. I can unsubscribe at any time.",
    liAceito: "I have read and accept the", termosDeUso: "Terms of Use",
    payCash: "Pre-order", payLease: "Leasing", payFinance: "Finance",
    finNote: "Paid in 36 monthly payments. Check conditions at the time of purchase.", perMonth: "/mo", parcelaTitle: "Est. Lease Payment", parcelaDesc: "36 monthly payments", dueTodayTitle: "Due Today",
    freteNote: "Free shipping on orders over R$ 500.00. Delivery across Brazil.",
    coresLabel: "Colors", encomendar: "Order Now",
    pedidoConfirmado: "Added to cart!", precisaMaisAlgo: "Need anything else?",
    compareProdutos: "Compare products", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Become a Partner", comprarOutro: "Buy another?",
    errNome: "Please enter your first and last name", errEmail: "Invalid email", errEmail2: "Emails do not match", errTel: "Invalid number",
    semJuros: "12x interest-free · ",
    filtrosAltaPerformance: "High-Performance Filters", tabelaBeneficios: "Benefits Table",
    garantiaTitulo: "Purifier Warranty", garantiaDesc: "1-year factory warranty against manufacturing defects. Specialized technical support included.",
    filtroVidaTitulo: "Filter Lifespan", filtroVidaDesc: "Filters last 12 months.",
    freteGratis: "Free shipping", digitarCep: "Enter your ZIP code to see the delivery location",
    mapaEntrega: "Delivery map", filtrosBanner: "High-Performance Filters", imagemBanner: "Filter banner image",
    imagemAnterior: "Previous image", proximaImagem: "Next image",
    termosModalTitulo: "Terms of Use", termosIframe: "Terms of Use",
    adicionadoCarrinho: "Added to cart!", totalLabel: "Total",
    buscarPais: "Search country...", cepNaoEncontrado: "ZIP code not found.", erroCep: "Error looking up ZIP code. Please try again.",
    zipDeliveryLabel: "Delivery ZIP Code", zipBillingLabel: "Billing ZIP Code",
    disponivelEm: "Available in: ~10 weeks", entregaPrefix: "Delivery",
    valorEstimadoTitle: "Estimated purchase value", valorEstimadoDesc: "Includes the product price and the order deposit",
    taxaPedidoTitle: "Order deposit", taxaPedidoDesc: "Non-refundable order deposit",
    pagamentoTitle: "Payment", taxaReservaPrefix: "The order deposit of", taxaReservaSuffix: "is charged now to reserve your product and is non-refundable.",
  },
  "en-gb": {
    formato: "Format", dimMoldura: "Frame (H×W)", dimAltura: "Height", dimAlturaBaseCopo: "Cup base height", dimLargura: "Width", dimProfundidade: "Depth", dimensoes: "Dimensions (H×W×D)", filtragem: "Filtration System", temperaturas: "Temperatures",
    gasLabel: "Sparkling Water", h2Label: "Hydrogen Water",
    painel: "Panel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tank", material: "Material", computador: "Computer",
    fichaTecnica: "Technical specifications", demaisFuncionalidades: "More features", ocultarFuncionalidades: "Hide features",
    garantias: "Warranties", detalhesContaTitle: "Account details",
    navProduto: "Product", navCores: "Colours", navFiltros: "Filters", navGarantias: "Warranty", navCep: "Delivery", navConta: "Account",
    nomeLabel: "Full Name", emailLabel: "Email Address", email2Label: "Confirm Email Address", telLabel: "Phone Number",
    cepTitle: "Enter your postcode", calcular: "Calculate",
    consentText: "By proceeding, I authorise Acquafy to contact me about this request and send me information about products and services. I can unsubscribe at any time.",
    liAceito: "I have read and accept the", termosDeUso: "Terms of Use",
    payCash: "Order", payLease: "Leasing", payFinance: "Finance",
    finNote: "Paid in 36 monthly payments. Check conditions at the time of purchase.", perMonth: "/mo", parcelaTitle: "Est. Lease Payment", parcelaDesc: "36 monthly payments", dueTodayTitle: "Due Today",
    freteNote: "Free delivery on orders over R$ 500.00. Delivery across Brazil.",
    coresLabel: "Colours", encomendar: "Order Now",
    pedidoConfirmado: "Added to basket!", precisaMaisAlgo: "Need anything else?",
    compareProdutos: "Compare products", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Become a Partner", comprarOutro: "Buy another?",
    errNome: "Please enter your first and last name", errEmail: "Invalid email", errEmail2: "Emails do not match", errTel: "Invalid number",
    semJuros: "12x interest-free · ",
    filtrosAltaPerformance: "High-Performance Filters", tabelaBeneficios: "Benefits Table",
    garantiaTitulo: "Purifier Warranty", garantiaDesc: "1-year factory warranty against manufacturing defects. Specialised technical support included.",
    filtroVidaTitulo: "Filter Lifespan", filtroVidaDesc: "Filters last 12 months.",
    freteGratis: "Free delivery", digitarCep: "Enter your postcode to see the delivery location",
    mapaEntrega: "Delivery map", filtrosBanner: "High-Performance Filters", imagemBanner: "Filter banner image",
    imagemAnterior: "Previous image", proximaImagem: "Next image",
    termosModalTitulo: "Terms of Use", termosIframe: "Terms of Use",
    adicionadoCarrinho: "Added to basket!", totalLabel: "Total",
    buscarPais: "Search country...", cepNaoEncontrado: "Postcode not found.", erroCep: "Error looking up postcode. Please try again.",
    zipDeliveryLabel: "Delivery Postcode", zipBillingLabel: "Billing Postcode",
    disponivelEm: "Available in: ~10 weeks", entregaPrefix: "Delivery",
    valorEstimadoTitle: "Estimated purchase value", valorEstimadoDesc: "Includes the product price and the order deposit",
    taxaPedidoTitle: "Order deposit", taxaPedidoDesc: "Non-refundable order deposit",
    pagamentoTitle: "Payment", taxaReservaPrefix: "The order deposit of", taxaReservaSuffix: "is charged now to reserve your product and is non-refundable.",
  },
  es: {
    formato: "Formato", dimMoldura: "Marco (A×An)", dimAltura: "Altura", dimAlturaBaseCopo: "Altura de la base del vaso", dimLargura: "Ancho", dimProfundidade: "Profundidad", dimensoes: "Dimensiones (A×An×P)", filtragem: "Sistema de Filtración", temperaturas: "Temperaturas",
    gasLabel: "Agua con Gas", h2Label: "Agua Hidrogenada",
    painel: "Panel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Depósito", material: "Material", computador: "Ordenador",
    fichaTecnica: "Ficha técnica", demaisFuncionalidades: "Más funciones", ocultarFuncionalidades: "Ocultar funciones",
    garantias: "Garantías", detalhesContaTitle: "Detalles de tu cuenta",
    navProduto: "Producto", navCores: "Colores", navFiltros: "Filtros", navGarantias: "Garantía", navCep: "Entrega", navConta: "Cuenta",
    nomeLabel: "Nombre Completo", emailLabel: "Correo Electrónico", email2Label: "Confirma Correo Electrónico", telLabel: "Número de Teléfono",
    cepTitle: "Ingresa tu código postal", calcular: "Calcular",
    consentText: "Al continuar, autorizo a Acquafy a contactarme sobre esta solicitud y enviarme información sobre productos y servicios. Puedo cancelar en cualquier momento.",
    liAceito: "He leído y acepto los", termosDeUso: "Términos de Uso",
    payCash: "Encargar", payLease: "Alquiler", payFinance: "Financiar",
    finNote: "Pago en 36 cuotas mensuales. Consulte condiciones al momento de la compra.", perMonth: "/mes", parcelaTitle: "Cuota estimada", parcelaDesc: "En 36 cuotas mensuales", dueTodayTitle: "A pagar hoy",
    freteNote: "Envío gratis en compras superiores a R$ 500,00. Entrega en todo Brasil.",
    coresLabel: "Colores", encomendar: "Pedir Ahora",
    pedidoConfirmado: "¡Añadido al carrito!", precisaMaisAlgo: "¿Necesitas algo más?",
    compareProdutos: "Comparar productos", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Ser Socio", comprarOutro: "¿Comprar otro?",
    errNome: "Ingresa nombre y apellido", errEmail: "Email inválido", errEmail2: "Los emails no coinciden", errTel: "Número inválido",
    semJuros: "12 cuotas sin interés · ",
    filtrosAltaPerformance: "Filtros de Alto Rendimiento", tabelaBeneficios: "Tabla de Beneficios",
    garantiaTitulo: "Garantía del Purificador", garantiaDesc: "1 año de garantía de fábrica contra defectos de fabricación. Soporte técnico especializado incluido.",
    filtroVidaTitulo: "Vida útil de los Filtros", filtroVidaDesc: "Filtros con una duración de 12 meses.",
    freteGratis: "Envío gratis", digitarCep: "Ingresa tu código postal para ver la ubicación de entrega",
    mapaEntrega: "Mapa de entrega", filtrosBanner: "Filtros de Alto Rendimiento", imagemBanner: "Imagen del banner de filtros",
    imagemAnterior: "Imagen anterior", proximaImagem: "Imagen siguiente",
    termosModalTitulo: "Términos de Uso", termosIframe: "Términos de Uso",
    adicionadoCarrinho: "¡Añadido al carrito!", totalLabel: "Total",
    buscarPais: "Buscar país...", cepNaoEncontrado: "Código postal no encontrado.", erroCep: "Error al consultar el código postal. Inténtalo de nuevo.",
    zipDeliveryLabel: "Código Postal de Envío", zipBillingLabel: "Código Postal de Facturación",
    disponivelEm: "Disponible en: ~10 semanas", entregaPrefix: "Entrega",
    valorEstimadoTitle: "Valor estimado de compra", valorEstimadoDesc: "Incluye el valor del producto y el depósito del pedido",
    taxaPedidoTitle: "Depósito del pedido", taxaPedidoDesc: "Depósito del pedido, no reembolsable",
    pagamentoTitle: "Pago", taxaReservaPrefix: "El depósito del pedido de", taxaReservaSuffix: "se cobra ahora para reservar tu producto y no es reembolsable.",
  },
  fr: {
    formato: "Format", dimMoldura: "Cadre (H×L)", dimAltura: "Hauteur", dimAlturaBaseCopo: "Hauteur de la base du verre", dimLargura: "Largeur", dimProfundidade: "Profondeur", dimensoes: "Dimensions (H×L×P)", filtragem: "Système de Filtration", temperaturas: "Températures",
    gasLabel: "Eau Pétillante", h2Label: "Eau Hydrogénée",
    painel: "Panneau", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Réservoir", material: "Matériau", computador: "Ordinateur",
    fichaTecnica: "Fiche technique", demaisFuncionalidades: "Plus de fonctionnalités", ocultarFuncionalidades: "Masquer les fonctionnalités",
    garantias: "Garanties", detalhesContaTitle: "Détails du compte",
    navProduto: "Produit", navCores: "Couleurs", navFiltros: "Filtres", navGarantias: "Garantie", navCep: "Livraison", navConta: "Compte",
    nomeLabel: "Nom Complet", emailLabel: "Adresse Email", email2Label: "Confirmer l'adresse Email", telLabel: "Numéro de Téléphone",
    cepTitle: "Entrez votre code postal", calcular: "Calculer",
    consentText: "En continuant, j'autorise Acquafy à me contacter au sujet de cette demande et à m'envoyer des informations sur les produits et services. Je peux me désinscrire à tout moment.",
    liAceito: "J'ai lu et j'accepte les", termosDeUso: "Conditions d'utilisation",
    payCash: "Précommander", payLease: "Location", payFinance: "Financer",
    finNote: "Paiement en 36 mensualités. Vérifiez les conditions au moment de l'achat.", perMonth: "/mois", parcelaTitle: "Mensualité estimée", parcelaDesc: "En 36 mensualités", dueTodayTitle: "À payer aujourd'hui",
    freteNote: "Livraison gratuite pour les achats supérieurs à R$ 500,00. Livraison dans tout le Brésil.",
    coresLabel: "Couleurs", encomendar: "Commander",
    pedidoConfirmado: "Ajouté au panier !", precisaMaisAlgo: "Besoin d'autre chose ?",
    compareProdutos: "Comparer les produits", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Devenir Partenaire", comprarOutro: "Acheter un autre ?",
    errNome: "Veuillez indiquer nom et prénom", errEmail: "Email invalide", errEmail2: "Les emails ne correspondent pas", errTel: "Numéro invalide",
    semJuros: "12x sans intérêt · ",
    filtrosAltaPerformance: "Filtres Haute Performance", tabelaBeneficios: "Tableau des Avantages",
    garantiaTitulo: "Garantie du Purificateur", garantiaDesc: "1 an de garantie fabricant contre les défauts de fabrication. Support technique spécialisé inclus.",
    filtroVidaTitulo: "Durée de vie des Filtres", filtroVidaDesc: "Filtres d’une durée de 12 mois.",
    freteGratis: "Livraison gratuite", digitarCep: "Entrez votre code postal pour voir le lieu de livraison",
    mapaEntrega: "Carte de livraison", filtrosBanner: "Filtres Haute Performance", imagemBanner: "Image de la bannière de filtres",
    imagemAnterior: "Image précédente", proximaImagem: "Image suivante",
    termosModalTitulo: "Conditions d'utilisation", termosIframe: "Conditions d'utilisation",
    adicionadoCarrinho: "Ajouté au panier !", totalLabel: "Total",
    buscarPais: "Rechercher un pays...", cepNaoEncontrado: "Code postal introuvable.", erroCep: "Erreur lors de la consultation du code postal. Réessayez.",
    zipDeliveryLabel: "Code Postal de Livraison", zipBillingLabel: "Code Postal de Facturation",
    disponivelEm: "Disponible en: ~10 semaines", entregaPrefix: "Livraison",
    valorEstimadoTitle: "Valeur estimée d'achat", valorEstimadoDesc: "Inclut la valeur du produit et l'acompte de commande",
    taxaPedidoTitle: "Acompte de commande", taxaPedidoDesc: "Acompte de commande non remboursable",
    pagamentoTitle: "Paiement", taxaReservaPrefix: "L'acompte de commande de", taxaReservaSuffix: "est prélevé maintenant pour réserver votre produit et n'est pas remboursable.",
  },
  de: {
    formato: "Format", dimMoldura: "Rahmen (H×B)", dimAltura: "Höhe", dimAlturaBaseCopo: "Höhe des Becherständers", dimLargura: "Breite", dimProfundidade: "Tiefe", dimensoes: "Maße (H×B×T)", filtragem: "Filtersystem", temperaturas: "Temperaturen",
    gasLabel: "Sprudelwasser", h2Label: "Wasserstoffwasser",
    painel: "Bedienfeld", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tank", material: "Material", computador: "Computer",
    fichaTecnica: "Technisches Datenblatt", demaisFuncionalidades: "Weitere Funktionen", ocultarFuncionalidades: "Funktionen ausblenden",
    garantias: "Garantien", detalhesContaTitle: "Kontodetails",
    navProduto: "Produkt", navCores: "Farben", navFiltros: "Filter", navGarantias: "Garantie", navCep: "Lieferung", navConta: "Konto",
    nomeLabel: "Vollständiger Name", emailLabel: "E-Mail-Adresse", email2Label: "E-Mail-Adresse bestätigen", telLabel: "Telefonnummer",
    cepTitle: "Postleitzahl eingeben", calcular: "Berechnen",
    consentText: "Durch Fortfahren erteile ich Acquafy die Erlaubnis, mich bezüglich dieser Anfrage zu kontaktieren und mir Informationen über Produkte und Dienstleistungen zu senden. Ich kann mich jederzeit abmelden.",
    liAceito: "Ich habe die gelesen und akzeptiere die", termosDeUso: "Nutzungsbedingungen",
    payCash: "Bestellen", payLease: "Leasing", payFinance: "Finanzieren",
    finNote: "Zahlung in 36 Monatsraten. Konditionen zum Zeitpunkt des Kaufs prüfen.", perMonth: "/Monat", parcelaTitle: "Gesch. Monatsrate", parcelaDesc: "In 36 Monatsraten", dueTodayTitle: "Heute fällig",
    freteNote: "Kostenloser Versand ab R$ 500,00. Lieferung in ganz Brasilien.",
    coresLabel: "Farben", encomendar: "Jetzt bestellen",
    pedidoConfirmado: "Zum Warenkorb hinzugefügt!", precisaMaisAlgo: "Noch etwas benötigt?",
    compareProdutos: "Produkte vergleichen", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Partner werden", comprarOutro: "Noch eines kaufen?",
    errNome: "Bitte Vor- und Nachnamen angeben", errEmail: "Ungültige E-Mail", errEmail2: "E-Mails stimmen nicht überein", errTel: "Ungültige Nummer",
    semJuros: "12x zinslos · ",
    filtrosAltaPerformance: "Hochleistungsfilter", tabelaBeneficios: "Vorteile-Tabelle",
    garantiaTitulo: "Purifier-Garantie", garantiaDesc: "1 Jahr Herstellergarantie gegen Fertigungsfehler. Spezialisierter technischer Support inklusive.",
    filtroVidaTitulo: "Filterlebensdauer", filtroVidaDesc: "Filter mit einer Lebensdauer von 12 Monaten.",
    freteGratis: "Kostenloser Versand", digitarCep: "Postleitzahl eingeben, um den Lieferort zu sehen",
    mapaEntrega: "Lieferkarte", filtrosBanner: "Hochleistungsfilter", imagemBanner: "Filter-Bannerbild",
    imagemAnterior: "Vorheriges Bild", proximaImagem: "Nächstes Bild",
    termosModalTitulo: "Nutzungsbedingungen", termosIframe: "Nutzungsbedingungen",
    adicionadoCarrinho: "Zum Warenkorb hinzugefügt!", totalLabel: "Gesamt",
    buscarPais: "Land suchen...", cepNaoEncontrado: "Postleitzahl nicht gefunden.", erroCep: "Fehler bei der Postleitzahlenabfrage. Bitte erneut versuchen.",
    zipDeliveryLabel: "Lieferungs-PLZ", zipBillingLabel: "Rechnungs-PLZ",
    disponivelEm: "Verfügbar in: ~10 Wochen", entregaPrefix: "Lieferung",
    valorEstimadoTitle: "Geschätzter Kaufpreis", valorEstimadoDesc: "Inkl. Produktpreis und Bestellanzahlung",
    taxaPedidoTitle: "Bestellanzahlung", taxaPedidoDesc: "Nicht erstattungsfähige Bestellanzahlung",
    pagamentoTitle: "Zahlung", taxaReservaPrefix: "Die Bestellanzahlung von", taxaReservaSuffix: "wird jetzt berechnet, um Ihr Produkt zu reservieren, und ist nicht erstattungsfähig.",
  },
  it: {
    formato: "Formato", dimMoldura: "Cornice (A×L)", dimAltura: "Altezza", dimAlturaBaseCopo: "Altezza base bicchiere", dimLargura: "Larghezza", dimProfundidade: "Profondità", dimensoes: "Dimensioni (A×L×P)", filtragem: "Sistema di Filtrazione", temperaturas: "Temperature",
    gasLabel: "Acqua Frizzante", h2Label: "Acqua all'Idrogeno",
    painel: "Pannello", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Serbatoio", material: "Materiale", computador: "Computer",
    fichaTecnica: "Scheda tecnica", demaisFuncionalidades: "Altre funzionalità", ocultarFuncionalidades: "Nascondi funzionalità",
    garantias: "Garanzie", detalhesContaTitle: "Dettagli dell'account",
    navProduto: "Prodotto", navCores: "Colori", navFiltros: "Filtri", navGarantias: "Garanzia", navCep: "Consegna", navConta: "Account",
    nomeLabel: "Nome Completo", emailLabel: "Indirizzo Email", email2Label: "Conferma Indirizzo Email", telLabel: "Numero di Telefono",
    cepTitle: "Inserisci il tuo CAP", calcular: "Calcola",
    consentText: "Procedendo, autorizzo Acquafy a contattarmi in merito a questa richiesta e a inviarmi informazioni su prodotti e servizi. Posso annullare in qualsiasi momento.",
    liAceito: "Ho letto e accetto i", termosDeUso: "Termini di Utilizzo",
    payCash: "Ordina", payLease: "Noleggio", payFinance: "Finanziare",
    finNote: "Pagamento in 36 rate mensili. Verifica le condizioni al momento dell'acquisto.", perMonth: "/mese", parcelaTitle: "Rata mensile stimata", parcelaDesc: "In 36 rate mensili", dueTodayTitle: "Da pagare oggi",
    freteNote: "Spedizione gratuita per acquisti superiori a R$ 500,00. Consegna in tutto il Brasile.",
    coresLabel: "Colori", encomendar: "Ordina Ora",
    pedidoConfirmado: "Aggiunto al carrello!", precisaMaisAlgo: "Hai bisogno di altro?",
    compareProdutos: "Confronta prodotti", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Diventa Partner", comprarOutro: "Comprarne un altro?",
    errNome: "Inserisci nome e cognome", errEmail: "Email non valida", errEmail2: "Le email non coincidono", errTel: "Numero non valido",
    semJuros: "12 rate senza interessi · ",
    filtrosAltaPerformance: "Filtri ad Alta Prestazione", tabelaBeneficios: "Tabella dei Benefici",
    garantiaTitulo: "Garanzia del Purificatore", garantiaDesc: "1 anno di garanzia del produttore contro i difetti di fabbricazione. Supporto tecnico specializzato incluso.",
    filtroVidaTitulo: "Durata dei Filtri", filtroVidaDesc: "Filtri con una durata di 12 mesi.",
    freteGratis: "Spedizione gratuita", digitarCep: "Inserisci il CAP per vedere la località di consegna",
    mapaEntrega: "Mappa di consegna", filtrosBanner: "Filtri ad Alta Prestazione", imagemBanner: "Immagine del banner filtri",
    imagemAnterior: "Immagine precedente", proximaImagem: "Immagine successiva",
    termosModalTitulo: "Termini di Utilizzo", termosIframe: "Termini di Utilizzo",
    adicionadoCarrinho: "Aggiunto al carrello!", totalLabel: "Totale",
    buscarPais: "Cerca paese...", cepNaoEncontrado: "CAP non trovato.", erroCep: "Errore durante la ricerca del CAP. Riprova.",
    zipDeliveryLabel: "CAP di Consegna", zipBillingLabel: "CAP di Fatturazione",
    disponivelEm: "Disponibile in: ~10 settimane", entregaPrefix: "Consegna",
    valorEstimadoTitle: "Valore stimato d'acquisto", valorEstimadoDesc: "Include il valore del prodotto e l'acconto sull'ordine",
    taxaPedidoTitle: "Acconto sull'ordine", taxaPedidoDesc: "Acconto sull'ordine non rimborsabile",
    pagamentoTitle: "Pagamento", taxaReservaPrefix: "L'acconto sull'ordine di", taxaReservaSuffix: "viene addebitato ora per riservare il prodotto e non è rimborsabile.",
  },
  zh: {
    formato: "形式", dimMoldura: "边框（高×宽）", dimAltura: "高度", dimAlturaBaseCopo: "杯座高度", dimLargura: "宽度", dimProfundidade: "深度", dimensoes: "尺寸（高×宽×深）", filtragem: "过滤系统", temperaturas: "温度",
    gasLabel: "气泡水", h2Label: "富氢水",
    painel: "面板", app: "应用", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "水箱", material: "材质", computador: "电脑",
    fichaTecnica: "技术规格", demaisFuncionalidades: "更多功能", ocultarFuncionalidades: "隐藏功能",
    garantias: "保修", detalhesContaTitle: "账户详情",
    navProduto: "产品", navCores: "颜色", navFiltros: "过滤", navGarantias: "保修", navCep: "配送", navConta: "账户",
    nomeLabel: "全名", emailLabel: "电子邮箱", email2Label: "确认电子邮箱", telLabel: "电话号码",
    cepTitle: "请输入邮政编码", calcular: "计算",
    consentText: "继续操作即表示我授权Acquafy就本请求与我联系，并向我发送有关产品和服务的信息。我可随时取消。",
    liAceito: "我已阅读并接受", termosDeUso: "使用条款",
    payCash: "预订", payLease: "租赁", payFinance: "分期",
    finNote: "分36个月支付。请在购买时查询条件。", perMonth: "/月", parcelaTitle: "预计月付金额", parcelaDesc: "分36个月支付", dueTodayTitle: "今日应付",
    freteNote: "购买满R$ 500.00免运费。配送至巴西全境。",
    coresLabel: "颜色", encomendar: "立即下单",
    pedidoConfirmado: "已加入购物车！", precisaMaisAlgo: "还需要什么？",
    compareProdutos: "比较产品", acquafyMedia: "Acquafy Media", sejaUmParceiro: "成为合作伙伴", comprarOutro: "再买一件？",
    errNome: "请输入姓名", errEmail: "无效的邮箱", errEmail2: "邮箱不匹配", errTel: "无效的号码",
    semJuros: "12期免息 · ",
    filtrosAltaPerformance: "高性能过滤", tabelaBeneficios: "优势表",
    garantiaTitulo: "净水机保修", garantiaDesc: "1年原厂保修，涵盖制造缺陷。含专业技术支持。",
    filtroVidaTitulo: "滤芯寿命", filtroVidaDesc: "滤芯使用寿命 12 个月。",
    freteGratis: "免费配送", digitarCep: "输入邮政编码查看配送地点",
    mapaEntrega: "配送地图", filtrosBanner: "高性能过滤", imagemBanner: "过滤器横幅图片",
    imagemAnterior: "上一张", proximaImagem: "下一张",
    termosModalTitulo: "使用条款", termosIframe: "使用条款",
    adicionadoCarrinho: "已加入购物车！", totalLabel: "合计",
    buscarPais: "搜索国家...", cepNaoEncontrado: "未找到邮政编码。", erroCep: "查询邮政编码出错，请重试。",
    zipDeliveryLabel: "收货邮政编码", zipBillingLabel: "账单邮政编码",
    disponivelEm: "预计：~10周", entregaPrefix: "配送",
    valorEstimadoTitle: "预估购买金额", valorEstimadoDesc: "包含产品价格及订单定金",
    taxaPedidoTitle: "订单定金", taxaPedidoDesc: "订单定金，不可退款",
    pagamentoTitle: "付款", taxaReservaPrefix: "订单定金", taxaReservaSuffix: "现在收取，用于预留您的产品，不可退款。",
  },
  ja: {
    formato: "形式", dimMoldura: "フレーム（高さ×幅）", dimAltura: "高さ", dimAlturaBaseCopo: "カップベースの高さ", dimLargura: "幅", dimProfundidade: "奥行き", dimensoes: "寸法（高さ×幅×奥行き）", filtragem: "浄水システム", temperaturas: "温度",
    gasLabel: "炭酸水", h2Label: "水素水",
    painel: "パネル", app: "アプリ", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "タンク", material: "素材", computador: "コンピューター",
    fichaTecnica: "仕様", demaisFuncionalidades: "その他の機能", ocultarFuncionalidades: "機能を非表示",
    garantias: "保証", detalhesContaTitle: "アカウントの詳細",
    navProduto: "製品", navCores: "カラー", navFiltros: "フィルター", navGarantias: "保証", navCep: "配送", navConta: "アカウント",
    nomeLabel: "氏名", emailLabel: "メールアドレス", email2Label: "メールアドレス確認", telLabel: "電話番号",
    cepTitle: "郵便番号を入力", calcular: "計算する",
    consentText: "続行することで、Acquafyがこのリクエストについて私に連絡し、製品・サービスに関する情報を送信することを許可します。いつでも解除できます。",
    liAceito: "利用規約を読み、同意します", termosDeUso: "利用規約",
    payCash: "予約注文", payLease: "リース", payFinance: "分割払い",
    finNote: "36回の月払い。購入時に条件をご確認ください。", perMonth: "/月", parcelaTitle: "月々の概算支払額", parcelaDesc: "36回払い", dueTodayTitle: "本日のお支払い",
    freteNote: "R$ 500.00以上の購入で送料無料。ブラジル全土配送。",
    coresLabel: "カラー", encomendar: "今すぐ注文",
    pedidoConfirmado: "カートに追加しました！", precisaMaisAlgo: "他にご要望はありますか？",
    compareProdutos: "製品を比較", acquafyMedia: "Acquafy Media", sejaUmParceiro: "パートナーになる", comprarOutro: "もう一台購入？",
    errNome: "姓名を入力してください", errEmail: "無効なメール", errEmail2: "メールが一致しません", errTel: "無効な番号",
    semJuros: "12回無利息 · ",
    filtrosAltaPerformance: "高性能フィルター", tabelaBeneficios: "メリット一覧",
    garantiaTitulo: "浄水器保証", garantiaDesc: "製造上の欠陥に対する1年間のメーカー保証。専門技術サポート付き。",
    filtroVidaTitulo: "フィルター寿命", filtroVidaDesc: "フィルターの寿命は12か月。",
    freteGratis: "送料無料", digitarCep: "配送場所を確認するには郵便番号を入力してください",
    mapaEntrega: "配送マップ", filtrosBanner: "高性能フィルター", imagemBanner: "フィルターバナー画像",
    imagemAnterior: "前の画像", proximaImagem: "次の画像",
    termosModalTitulo: "利用規約", termosIframe: "利用規約",
    adicionadoCarrinho: "カートに追加しました！", totalLabel: "合計",
    buscarPais: "国を検索...", cepNaoEncontrado: "郵便番号が見つかりません。", erroCep: "郵便番号の照会中にエラーが発生しました。もう一度お試しください。",
    zipDeliveryLabel: "配送先郵便番号", zipBillingLabel: "請求先郵便番号",
    disponivelEm: "お届けまで：約10週間", entregaPrefix: "配送",
    valorEstimadoTitle: "購入予定金額", valorEstimadoDesc: "商品代金と注文デポジットを含む",
    taxaPedidoTitle: "注文デポジット", taxaPedidoDesc: "注文デポジット（返金不可）",
    pagamentoTitle: "お支払い", taxaReservaPrefix: "注文デポジット", taxaReservaSuffix: "は製品を確保するために今お支払いいただくもので、返金不可です。",
  },
  ko: {
    formato: "형식", dimMoldura: "프레임 (높이×너비)", dimAltura: "높이", dimAlturaBaseCopo: "컵 받침대 높이", dimLargura: "너비", dimProfundidade: "깊이", dimensoes: "치수 (높이×너비×깊이)", filtragem: "정수 시스템", temperaturas: "온도",
    gasLabel: "탄산수", h2Label: "수소수",
    painel: "패널", app: "앱", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "탱크", material: "소재", computador: "컴퓨터",
    fichaTecnica: "제품 사양", demaisFuncionalidades: "더 많은 기능", ocultarFuncionalidades: "기능 숨기기",
    garantias: "보증", detalhesContaTitle: "계정 세부 정보",
    navProduto: "제품", navCores: "색상", navFiltros: "필터", navGarantias: "보증", navCep: "배송", navConta: "계정",
    nomeLabel: "성명", emailLabel: "이메일 주소", email2Label: "이메일 주소 확인", telLabel: "전화번호",
    cepTitle: "우편번호를 입력하세요", calcular: "계산",
    consentText: "계속 진행하면 Acquafy가 이 요청에 대해 저에게 연락하고 제품 및 서비스 정보를 보내는 것을 허용합니다. 언제든지 취소할 수 있습니다.",
    liAceito: "읽고 동의합니다", termosDeUso: "이용 약관",
    payCash: "주문하기", payLease: "리스", payFinance: "할부",
    finNote: "36개월 분할 납부. 구매 시 조건을 확인하세요.", perMonth: "/월", parcelaTitle: "예상 월 납부액", parcelaDesc: "36개월 분할", dueTodayTitle: "오늘 결제 금액",
    freteNote: "R$ 500.00 이상 구매 시 무료 배송. 브라질 전역 배송.",
    coresLabel: "색상", encomendar: "지금 주문",
    pedidoConfirmado: "장바구니에 추가되었습니다!", precisaMaisAlgo: "더 필요한 것이 있나요?",
    compareProdutos: "제품 비교", acquafyMedia: "Acquafy Media", sejaUmParceiro: "파트너 되기", comprarOutro: "다른 것 구매?",
    errNome: "성과 이름을 입력하세요", errEmail: "유효하지 않은 이메일", errEmail2: "이메일이 일치하지 않습니다", errTel: "유효하지 않은 번호",
    semJuros: "12개월 무이자 · ",
    filtrosAltaPerformance: "고성능 필터", tabelaBeneficios: "혜택 표",
    garantiaTitulo: "정수기 보증", garantiaDesc: "제조 결함에 대한 1년 제조사 보증. 전문 기술 지원 포함.",
    filtroVidaTitulo: "필터 수명", filtroVidaDesc: "필터 수명 12개월.",
    freteGratis: "무료 배송", digitarCep: "배송 위치를 보려면 우편번호를 입력하세요",
    mapaEntrega: "배송 지도", filtrosBanner: "고성능 필터", imagemBanner: "필터 배너 이미지",
    imagemAnterior: "이전 이미지", proximaImagem: "다음 이미지",
    termosModalTitulo: "이용 약관", termosIframe: "이용 약관",
    adicionadoCarrinho: "장바구니에 추가되었습니다!", totalLabel: "합계",
    buscarPais: "국가 검색...", cepNaoEncontrado: "우편번호를 찾을 수 없습니다.", erroCep: "우편번호 조회 중 오류가 발생했습니다. 다시 시도해 주세요.",
    zipDeliveryLabel: "배송 우편번호", zipBillingLabel: "청구 우편번호",
    disponivelEm: "배송 예정: ~10주", entregaPrefix: "배송",
    valorEstimadoTitle: "예상 구매 금액", valorEstimadoDesc: "제품 금액 및 주문 보증금 포함",
    taxaPedidoTitle: "주문 보증금", taxaPedidoDesc: "환불 불가 주문 보증금",
    pagamentoTitle: "결제", taxaReservaPrefix: "주문 보증금", taxaReservaSuffix: "은 제품 예약을 위해 지금 청구되며 환불되지 않습니다.",
  },
  sv: {
    formato: "Format", dimMoldura: "Ram (H×B)", dimAltura: "Höjd", dimAlturaBaseCopo: "Kopphöjd", dimLargura: "Bredd", dimProfundidade: "Djup", dimensoes: "Mått (H×B×D)", filtragem: "Filtreringssystem", temperaturas: "Temperaturer",
    gasLabel: "Kolsyrat Vatten", h2Label: "Vätgasvatten",
    painel: "Panel", app: "App", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Tank", material: "Material", computador: "Dator",
    fichaTecnica: "Teknisk specifikation", demaisFuncionalidades: "Fler funktioner", ocultarFuncionalidades: "Dölj funktioner",
    garantias: "Garantier", detalhesContaTitle: "Kontodetaljer",
    navProduto: "Produkt", navCores: "Färger", navFiltros: "Filter", navGarantias: "Garanti", navCep: "Leverans", navConta: "Konto",
    nomeLabel: "Fullständigt Namn", emailLabel: "E-postadress", email2Label: "Bekräfta E-postadress", telLabel: "Telefonnummer",
    cepTitle: "Ange ditt postnummer", calcular: "Beräkna",
    consentText: "Genom att fortsätta ger jag Acquafy tillstånd att kontakta mig angående denna förfrågan och skicka information om produkter och tjänster. Jag kan avregistrera mig när som helst.",
    liAceito: "Jag har läst och accepterar", termosDeUso: "Användarvillkor",
    payCash: "Beställ", payLease: "Leasing", payFinance: "Finansiera",
    finNote: "Betalning i 36 månatliga delbetalningar. Kontrollera villkoren vid köptillfället.", perMonth: "/mån", parcelaTitle: "Beräknad månadsbetalning", parcelaDesc: "36 månatliga betalningar", dueTodayTitle: "Att betala idag",
    freteNote: "Gratis frakt vid köp över R$ 500,00. Leverans över hela Brasilien.",
    coresLabel: "Färger", encomendar: "Beställ Nu",
    pedidoConfirmado: "Tillagd i varukorgen!", precisaMaisAlgo: "Behöver du något annat?",
    compareProdutos: "Jämför produkter", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Bli Partner", comprarOutro: "Köp en till?",
    errNome: "Ange för- och efternamn", errEmail: "Ogiltig e-post", errEmail2: "E-postadresserna stämmer inte överens", errTel: "Ogiltigt nummer",
    semJuros: "12x räntefritt · ",
    filtrosAltaPerformance: "Högpresterande Filter", tabelaBeneficios: "Fördeltabell",
    garantiaTitulo: "Purificatorgaranti", garantiaDesc: "1 års fabriksgaranti mot tillverkningsfel. Specialiserad teknisk support inkluderad.",
    filtroVidaTitulo: "Filtrets livslängd", filtroVidaDesc: "Filter med en livslängd på 12 månader.",
    freteGratis: "Gratis frakt", digitarCep: "Ange ditt postnummer för att se leveransplatsen",
    mapaEntrega: "Leveranskarta", filtrosBanner: "Högpresterande Filter", imagemBanner: "Filterbannerbild",
    imagemAnterior: "Föregående bild", proximaImagem: "Nästa bild",
    termosModalTitulo: "Användarvillkor", termosIframe: "Användarvillkor",
    adicionadoCarrinho: "Tillagd i varukorgen!", totalLabel: "Totalt",
    buscarPais: "Sök land...", cepNaoEncontrado: "Postnummer hittades inte.", erroCep: "Fel vid postnummersökning. Försök igen.",
    zipDeliveryLabel: "Leveranspostnummer", zipBillingLabel: "Faktureringspostnummer",
    disponivelEm: "Tillgänglig om: ~10 veckor", entregaPrefix: "Leverans",
    valorEstimadoTitle: "Uppskattat inköpsvärde", valorEstimadoDesc: "Inkluderar produktpris och orderdeposition",
    taxaPedidoTitle: "Orderdeposition", taxaPedidoDesc: "Orderdeposition, återbetalas inte",
    pagamentoTitle: "Betalning", taxaReservaPrefix: "Orderdepositionen på", taxaReservaSuffix: "debiteras nu för att reservera din produkt och återbetalas inte.",
  },
  fi: {
    formato: "Muoto", dimMoldura: "Kehys (K×L)", dimAltura: "Korkeus", dimAlturaBaseCopo: "Kuppialustan korkeus", dimLargura: "Leveys", dimProfundidade: "Syvyys", dimensoes: "Mitat (K×L×S)", filtragem: "Suodatusjärjestelmä", temperaturas: "Lämpötilat",
    gasLabel: "Hiilihapotettu Vesi", h2Label: "Vetyvesi",
    painel: "Paneeli", app: "Sovellus", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Säiliö", material: "Materiaali", computador: "Tietokone",
    fichaTecnica: "Tekniset tiedot", demaisFuncionalidades: "Lisää ominaisuuksia", ocultarFuncionalidades: "Piilota ominaisuudet",
    garantias: "Takuut", detalhesContaTitle: "Tilin tiedot",
    navProduto: "Tuote", navCores: "Värit", navFiltros: "Suodattimet", navGarantias: "Takuu", navCep: "Toimitus", navConta: "Tili",
    nomeLabel: "Koko Nimi", emailLabel: "Sähköpostiosoite", email2Label: "Vahvista Sähköpostiosoite", telLabel: "Puhelinnumero",
    cepTitle: "Anna postinumerosi", calcular: "Laske",
    consentText: "Jatkamalla valtuutan Acquafyn ottamaan minuun yhteyttä tästä pyynnöstä ja lähettämään tietoja tuotteista ja palveluista. Voin peruuttaa milloin tahansa.",
    liAceito: "Olen lukenut ja hyväksyn", termosDeUso: "Käyttöehdot",
    payCash: "Tilaa", payLease: "Leasing", payFinance: "Rahoittaa",
    finNote: "Maksu 36 kuukausierässä. Tarkista ehdot ostohetkellä.", perMonth: "/kk", parcelaTitle: "Arvioitu kuukausierä", parcelaDesc: "36 kuukausierää", dueTodayTitle: "Maksettava tänään",
    freteNote: "Ilmainen toimitus yli R$ 500,00 ostoksille. Toimitus koko Brasiliaan.",
    coresLabel: "Värit", encomendar: "Tilaa Nyt",
    pedidoConfirmado: "Lisätty ostoskoriin!", precisaMaisAlgo: "Tarvitsetko muuta?",
    compareProdutos: "Vertaile tuotteita", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Tule kumppaniksi", comprarOutro: "Osta toinen?",
    errNome: "Anna etu- ja sukunimi", errEmail: "Virheellinen sähköposti", errEmail2: "Sähköpostit eivät täsmää", errTel: "Virheellinen numero",
    semJuros: "12x korotonta · ",
    filtrosAltaPerformance: "Suorituskykyiset Suodattimet", tabelaBeneficios: "Etujen taulukko",
    garantiaTitulo: "Puhdistajan takuu", garantiaDesc: "1 vuoden valmistajatakuu valmistusvirheitä vastaan. Erikoistunut tekninen tuki mukana.",
    filtroVidaTitulo: "Suodattimien käyttöikä", filtroVidaDesc: "Suodattimien käyttöikä on 12 kuukautta.",
    freteGratis: "Ilmainen toimitus", digitarCep: "Anna postinumero toimituspaikan näkemiseksi",
    mapaEntrega: "Toimituskartta", filtrosBanner: "Suorituskykyiset Suodattimet", imagemBanner: "Suodatinbannerin kuva",
    imagemAnterior: "Edellinen kuva", proximaImagem: "Seuraava kuva",
    termosModalTitulo: "Käyttöehdot", termosIframe: "Käyttöehdot",
    adicionadoCarrinho: "Lisätty ostoskoriin!", totalLabel: "Yhteensä",
    buscarPais: "Etsi maata...", cepNaoEncontrado: "Postinumeroa ei löydy.", erroCep: "Virhe postinumeron haussa. Yritä uudelleen.",
    zipDeliveryLabel: "Toimituspostinumero", zipBillingLabel: "Laskutuspostinumero",
    disponivelEm: "Saatavilla: ~10 viikossa", entregaPrefix: "Toimitus",
    valorEstimadoTitle: "Arvioitu ostosumma", valorEstimadoDesc: "Sisältää tuotteen hinnan ja tilauksen ennakkomaksun",
    taxaPedidoTitle: "Tilauksen ennakkomaksu", taxaPedidoDesc: "Tilauksen ennakkomaksu, ei palauteta",
    pagamentoTitle: "Maksu", taxaReservaPrefix: "Tilauksen ennakkomaksu", taxaReservaSuffix: "peritään nyt tuotteen varaamiseksi, eikä sitä palauteta.",
  },
  ru: {
    formato: "Формат", dimMoldura: "Рамка (В×Ш)", dimAltura: "Высота", dimAlturaBaseCopo: "Высота подставки для стакана", dimLargura: "Ширина", dimProfundidade: "Глубина", dimensoes: "Размеры (В×Ш×Г)", filtragem: "Система фильтрации", temperaturas: "Температуры",
    gasLabel: "Газированная вода", h2Label: "Водородная вода",
    painel: "Панель", app: "Приложение", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Бак", material: "Материал", computador: "Компьютер",
    fichaTecnica: "Технические характеристики", demaisFuncionalidades: "Больше функций", ocultarFuncionalidades: "Скрыть функции",
    garantias: "Гарантии", detalhesContaTitle: "Данные аккаунта",
    navProduto: "Продукт", navCores: "Цвета", navFiltros: "Фильтры", navGarantias: "Гарантия", navCep: "Доставка", navConta: "Аккаунт",
    nomeLabel: "Полное имя", emailLabel: "Адрес электронной почты", email2Label: "Подтвердите Email", telLabel: "Номер телефона",
    cepTitle: "Введите почтовый индекс", calcular: "Рассчитать",
    consentText: "Продолжая, я разрешаю Acquafy связаться со мной по данному запросу и направлять мне информацию о продуктах и услугах. Я могу отписаться в любое время.",
    liAceito: "Я прочитал и принимаю", termosDeUso: "Условия использования",
    payCash: "Заказать", payLease: "Лизинг", payFinance: "Финансирование",
    finNote: "Оплата в 36 ежемесячных платежей. Уточните условия при покупке.", perMonth: "/мес.", parcelaTitle: "Ориентировочный платёж", parcelaDesc: "36 ежемесячных платежей", dueTodayTitle: "К оплате сегодня",
    freteNote: "Бесплатная доставка при покупке от R$ 500,00. Доставка по всей Бразилии.",
    coresLabel: "Цвета", encomendar: "Заказать сейчас",
    pedidoConfirmado: "Добавлено в корзину!", precisaMaisAlgo: "Нужно ещё что-нибудь?",
    compareProdutos: "Сравнить товары", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Стать партнёром", comprarOutro: "Купить ещё?",
    errNome: "Введите имя и фамилию", errEmail: "Неверный email", errEmail2: "Email-адреса не совпадают", errTel: "Неверный номер",
    semJuros: "12x без процентов · ",
    filtrosAltaPerformance: "Высокоэффективные фильтры", tabelaBeneficios: "Таблица преимуществ",
    garantiaTitulo: "Гарантия на очиститель", garantiaDesc: "1 год заводской гарантии против производственных дефектов. Специализированная техническая поддержка включена.",
    filtroVidaTitulo: "Срок службы фильтров", filtroVidaDesc: "Срок службы фильтров — 12 месяцев.",
    freteGratis: "Бесплатная доставка", digitarCep: "Введите индекс для просмотра места доставки",
    mapaEntrega: "Карта доставки", filtrosBanner: "Высокоэффективные фильтры", imagemBanner: "Изображение баннера фильтров",
    imagemAnterior: "Предыдущее изображение", proximaImagem: "Следующее изображение",
    termosModalTitulo: "Условия использования", termosIframe: "Условия использования",
    adicionadoCarrinho: "Добавлено в корзину!", totalLabel: "Итого",
    buscarPais: "Поиск страны...", cepNaoEncontrado: "Индекс не найден.", erroCep: "Ошибка при запросе индекса. Повторите попытку.",
    zipDeliveryLabel: "Индекс доставки", zipBillingLabel: "Платёжный индекс",
    disponivelEm: "Доступно через: ~10 недель", entregaPrefix: "Доставка",
    valorEstimadoTitle: "Ориентировочная стоимость", valorEstimadoDesc: "Включает стоимость товара и депозит за заказ",
    taxaPedidoTitle: "Депозит за заказ", taxaPedidoDesc: "Невозвратный депозит за заказ",
    pagamentoTitle: "Оплата", taxaReservaPrefix: "Депозит за заказ в размере", taxaReservaSuffix: "взимается сейчас, чтобы зарезервировать продукт, и не возвращается.",
  },
  ro: {
    formato: "Format", dimMoldura: "Rama (I×L)", dimAltura: "Inaltime", dimAlturaBaseCopo: "Inaltimea bazei paharului", dimLargura: "Latime", dimProfundidade: "Adancime", dimensoes: "Dimensiuni (Î×L×A)", filtragem: "Sistem de Filtrare", temperaturas: "Temperaturi",
    gasLabel: "Apa Carbogazoasa", h2Label: "Apa cu Hidrogen",
    painel: "Panou", app: "Aplicatie", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "Rezervor", material: "Material", computador: "Calculator",
    fichaTecnica: "Fișă tehnică", demaisFuncionalidades: "Mai multe functii", ocultarFuncionalidades: "Ascunde functii",
    garantias: "Garantii", detalhesContaTitle: "Detalii cont",
    navProduto: "Produs", navCores: "Culori", navFiltros: "Filtre", navGarantias: "Garantie", navCep: "Livrare", navConta: "Cont",
    nomeLabel: "Nume Complet", emailLabel: "Adresa de Email", email2Label: "Confirma Adresa de Email", telLabel: "Numar de Telefon",
    cepTitle: "Adauga codul postal", calcular: "Calculeaza",
    consentText: "Continuand, autorizez Acquafy sa ma contacteze cu privire la aceasta solicitare si sa imi trimita informatii despre produse si servicii. Pot anula oricand.",
    liAceito: "Am citit si accept", termosDeUso: "Termenii de Utilizare",
    payCash: "Comandă", payLease: "Închiriere", payFinance: "Finantare",
    finNote: "Plata in 36 de rate lunare. Verificati conditiile la momentul achizitiei.", perMonth: "/lună", parcelaTitle: "Rata lunară estimată", parcelaDesc: "În 36 de rate lunare", dueTodayTitle: "De plătit astăzi",
    freteNote: "Transport gratuit pentru achizitii peste R$ 500,00. Livrare in toata Brazilia.",
    coresLabel: "Culori", encomendar: "Comanda Acum",
    pedidoConfirmado: "Adaugat in cos!", precisaMaisAlgo: "Mai aveti nevoie de ceva?",
    compareProdutos: "Compara produse", acquafyMedia: "Acquafy Media", sejaUmParceiro: "Devino Partener", comprarOutro: "Cumpara altul?",
    errNome: "Introduceti numele si prenumele", errEmail: "Email invalid", errEmail2: "Emailurile nu coincid", errTel: "Numar invalid",
    semJuros: "12 rate fara dobanda · ",
    filtrosAltaPerformance: "Filtre de Inalta Performanta", tabelaBeneficios: "Tabel de Beneficii",
    garantiaTitulo: "Garantia Purificatorului", garantiaDesc: "1 an garantie de fabrica impotriva defectelor de fabricatie. Suport tehnic specializat inclus.",
    filtroVidaTitulo: "Durata de viata a Filtrelor", filtroVidaDesc: "Filtre cu o durată de 12 luni.",
    freteGratis: "Transport gratuit", digitarCep: "Introduceti codul postal pentru a vedea locatia de livrare",
    mapaEntrega: "Harta de livrare", filtrosBanner: "Filtre de Inalta Performanta", imagemBanner: "Imaginea bannerului filtre",
    imagemAnterior: "Imaginea anterioara", proximaImagem: "Imaginea urmatoare",
    termosModalTitulo: "Termenii de Utilizare", termosIframe: "Termenii de Utilizare",
    adicionadoCarrinho: "Adaugat in cos!", totalLabel: "Total",
    buscarPais: "Cautare tara...", cepNaoEncontrado: "Codul postal nu a fost gasit.", erroCep: "Eroare la interogarea codului postal. Incercati din nou.",
    zipDeliveryLabel: "Cod Postal Livrare", zipBillingLabel: "Cod Postal Facturare",
    disponivelEm: "Disponibil în: ~10 săptămâni", entregaPrefix: "Livrare",
    valorEstimadoTitle: "Valoare estimată de cumpărare", valorEstimadoDesc: "Include prețul produsului și avansul pentru comandă",
    taxaPedidoTitle: "Avans pentru comandă", taxaPedidoDesc: "Avans pentru comandă, nerambursabil",
    pagamentoTitle: "Plată", taxaReservaPrefix: "Avansul pentru comandă de", taxaReservaSuffix: "este perceput acum pentru a rezerva produsul și nu este rambursabil.",
  },
  he: {
    formato: "פורמט", dimMoldura: "מסגרת (גובה×רוחב)", dimAltura: "גובה", dimAlturaBaseCopo: "גובה בסיס הכוס", dimLargura: "רוחב", dimProfundidade: "עומק", dimensoes: "מידות (גובה×רוחב×עומק)", filtragem: "מערכת סינון", temperaturas: "טמפרטורות",
    gasLabel: "מים מוגזים", h2Label: "מים עם מימן",
    painel: "לוח", app: "אפליקציה", aiIot: "AI + IoT", wifi: "Wi-Fi + Bluetooth 5.3",
    tanque: "מיכל", material: "חומר", computador: "מחשב",
    fichaTecnica: "מפרט טכני", demaisFuncionalidades: "עוד תכונות", ocultarFuncionalidades: "הסתר תכונות",
    garantias: "אחריות", detalhesContaTitle: "פרטי החשבון",
    navProduto: "מוצר", navCores: "צבעים", navFiltros: "מסננים", navGarantias: "אחריות", navCep: "משלוח", navConta: "חשבון",
    nomeLabel: "שם מלא", emailLabel: "כתובת אימייל", email2Label: "אשר כתובת אימייל", telLabel: "מספר טלפון",
    cepTitle: "הוסף את המיקוד שלך", calcular: "חשב",
    consentText: "בהמשך, אני מאשר לAcquafy ליצור איתי קשר בנוגע לבקשה זו ולשלוח לי מידע על מוצרים ושירותים. אני יכול לבטל בכל עת.",
    liAceito: "קראתי ומסכים ל", termosDeUso: "תנאי שימוש",
    payCash: "להזמנה", payLease: "ליסינג", payFinance: "מימון",
    finNote: "תשלום ב-36 תשלומים חודשיים. בדוק תנאים בעת הרכישה.", perMonth: "/חודש", parcelaTitle: "תשלום חודשי משוער", parcelaDesc: "36 תשלומים חודשיים", dueTodayTitle: "לתשלום היום",
    freteNote: "משלוח חינם לרכישות מעל R$ 500.00. משלוח לכל ברזיל.",
    coresLabel: "צבעים", encomendar: "הזמן עכשיו",
    pedidoConfirmado: "נוסף לעגלה!", precisaMaisAlgo: "צריך עוד משהו?",
    compareProdutos: "השווה מוצרים", acquafyMedia: "Acquafy Media", sejaUmParceiro: "הפוך לשותף", comprarOutro: "לקנות עוד?",
    errNome: "נא להזין שם פרטי ושם משפחה", errEmail: "אימייל לא חוקי", errEmail2: "האימיילים אינם תואמים", errTel: "מספר לא חוקי",
    semJuros: "12 תשלומים ללא ריבית · ",
    filtrosAltaPerformance: "מסננים בעלי ביצועים גבוהים", tabelaBeneficios: "טבלת יתרונות",
    garantiaTitulo: "אחריות על המטהר", garantiaDesc: "אחריות יצרן לשנה אחת כנגד פגמי ייצור. תמיכה טכנית מקצועית כלולה.",
    filtroVidaTitulo: "אורך חיי המסנן", filtroVidaDesc: "מסננים לשימוש של 12 חודשים.",
    freteGratis: "משלוח חינם", digitarCep: "הזן מיקוד לצפייה במיקום המשלוח",
    mapaEntrega: "מפת משלוח", filtrosBanner: "מסננים בעלי ביצועים גבוהים", imagemBanner: "תמונת באנר מסננים",
    imagemAnterior: "תמונה קודמת", proximaImagem: "תמונה הבאה",
    termosModalTitulo: "תנאי שימוש", termosIframe: "תנאי שימוש",
    adicionadoCarrinho: "נוסף לעגלה!", totalLabel: "סה\"כ",
    buscarPais: "חפש מדינה...", cepNaoEncontrado: "מיקוד לא נמצא.", erroCep: "שגיאה בשאילתת המיקוד. נסה שוב.",
    zipDeliveryLabel: "מיקוד משלוח", zipBillingLabel: "מיקוד חיוב",
    disponivelEm: "זמין בעוד: ~10 שבועות", entregaPrefix: "משלוח",
    valorEstimadoTitle: "ערך רכישה משוער", valorEstimadoDesc: "כולל את מחיר המוצר והמקדמה להזמנה",
    taxaPedidoTitle: "מקדמה להזמנה", taxaPedidoDesc: "מקדמה להזמנה, לא ניתנת להחזר",
    pagamentoTitle: "תשלום", taxaReservaPrefix: "המקדמה להזמנה בסך", taxaReservaSuffix: "נגבית כעת כדי לשריין את המוצר ואינה ניתנת להחזר.",
  },
};

const HAS_COMPRESSOR = new Set([
  "neo-ultra", "neo-ultra-spark", "neo-ultra-spark-h2",
  "neo-max", "neo-max-spark", "neo-max-spark-h2",
  "neo-infinity", "neo-infinity-spark", "neo-infinity-spark-h2",
  "neo-prestige", "neo-prestige-spark", "neo-prestige-spark-h2",
  "neo-prime", "neo-prime-spark", "neo-prime-spark-h2",
  "acquafy-media",
]);

const imgCheck    = "/site/checkin/icon-check-a.svg";
const imgNegative = "/site/checkin/icon-negative.svg";

/* ── Essentials color options (5 colors, same for all Essentials families) ── */
// Color swatches — images live on each variant (variant.slides[colorIdx][slideIdx])
// File convention: /images/checkin/[family-slug]/[variant-id]/[color-slug]/01.jpg … 10.jpg
// Positions: 0–6 = rotation views, 7–9 = detail close-ups
const ESSENTIALS_COLORS: CheckinColor[] = [
  { gradient: "linear-gradient(133deg, #fcfcfb 8%, #dfe0db 89%)", name: "Pearl White", slug: "pearl-white" },
  { gradient: "linear-gradient(180deg, #626970, #2a3035)",         name: "Dark Gray",   slug: "dark-gray"   },
  { gradient: "linear-gradient(133deg, #cddedf 8%, #969ea3 89%)", name: "Silver Gray", slug: "silver-gray" },
  { gradient: "linear-gradient(133deg, #e7eff5 8%, #aec0cd 89%)", name: "Slate Blue",  slug: "slate-blue"  },
  { gradient: "linear-gradient(133deg, #ffffff 8%, #bac1c8 89%)", name: "Silver",      slug: "silver"      },
];

/* ── Filter data ───────────────────────────────────────────────────────────── */
type FilterInfo = { title: string; desc: string; img?: string };

const FILTER_IMGS: Record<"ppf"|"acf"|"uff"|"rof"|"aaf", string> = {
  ppf: "/images/filters/PPF.webp",
  acf: "/images/filters/ACF.webp",
  uff: "/images/filters/UFF.webp",
  rof: "/images/filters/ROF.webp",
  aaf: "/images/filters/AAF.webp",
};
type FilterSet  = {
  label: string;
  description: string;
  bullets: { bold: string; text: string }[];
  filters: FilterInfo[];
  props: { prop: string; result: string }[];
};

const FILTER_DATA: Record<Lang, {
  bullets: { bold: string; text: string }[];
  props: { prop: string; result: string }[];
  uf_label: string; uf_desc: string;
  ro_label: string; ro_desc: string;
  ppf: FilterInfo; acf: FilterInfo; uff: FilterInfo; rof: FilterInfo; aaf: FilterInfo;
}> = {
  pt: {
    bullets: [
      { bold: "Segurança Total:",       text: " Remoção de patógenos, metais e excesso de minerais inorgânicos (calcário)." },
      { bold: "Equilíbrio Metabólico:", text: " pH alcalino adaptado à fonte de entrada." },
      { bold: "Poder Antioxidante:",    text: " Água ionizada que auxilia na regeneração celular." },
    ],
    props: [
      { prop: "Purificação",     result: "20 Estágios: Retenção de vírus, bactérias e toxinas." },
      { prop: "Alcalinidade",    result: "pH > 9: Auxilia no equilíbrio ácido-base do corpo." },
      { prop: "Mineralização",   result: "Ca, Mg e K: Reposição de eletrólitos essenciais." },
    ],
    uf_label: "4 Filtros UF de Alta Performance",
    uf_desc:  "Com 4 elementos filtrantes e 20 estágios de purificação, este sistema elimina contaminantes críticos como bactérias, vírus, cloro, metais pesados e calcário.",
    ro_label: "4 Filtros RO / Osmose Reversa",
    ro_desc:  "Com Osmose Reversa de precisão e 4 elementos filtrantes, este sistema produz água com 99% de pureza, eliminando vírus, bactérias, cloro, metais pesados e compostos residuais.",
    ppf: { title: "PPF — Polipropileno",           desc: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
    acf: { title: "ACF — Carvão Ativado Anti-Escala", desc: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água de torneira." },
    uff: { title: "UFF — Ultrafiltração",          desc: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias." },
    rof: { title: "ROF — Osmose Reversa",          desc: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), desenvolvido para atender pessoas que queiram ou necessitem do consumo de uma água extremamente pura." },
    aaf: { title: "AAF — Alcalino Antioxidante",   desc: "Ajusta a faixa de pH da água, torna a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogênio." },
  },
  "pt-pt": {
    bullets: [
      { bold: "Segurança Total:",       text: " Remoção de patógenos, metais e excesso de minerais inorgânicos (calcário)." },
      { bold: "Equilíbrio Metabólico:", text: " pH alcalino adaptado à fonte de entrada." },
      { bold: "Poder Antioxidante:",    text: " Água ionizada que auxilia na regeneração celular." },
    ],
    props: [
      { prop: "Purificação",     result: "20 Estágios: Retenção de vírus, bactérias e toxinas." },
      { prop: "Alcalinidade",    result: "pH > 9: Auxilia no equilíbrio ácido-base do corpo." },
      { prop: "Mineralização",   result: "Ca, Mg e K: Reposição de electrólitos essenciais." },
    ],
    uf_label: "4 Filtros UF de Alta Performance",
    uf_desc:  "Com 4 elementos filtrantes e 20 estágios de purificação, este sistema elimina contaminantes críticos como bactérias, vírus, cloro, metais pesados e calcário.",
    ro_label: "4 Filtros RO / Osmose Inversa",
    ro_desc:  "Com Osmose Inversa de precisão e 4 elementos filtrantes, este sistema produz água com 99% de pureza, eliminando vírus, bactérias, cloro, metais pesados e compostos residuais.",
    ppf: { title: "PPF — Polipropileno",           desc: "Remove iodo, sujeira, ferrugem, filtra impurezas, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água da torneira." },
    acf: { title: "ACF — Carvão Ativado Anti-Incrustante", desc: "Remove o cloro, compostos químicos, partículas suspensas, odores e sabores normalmente presentes na água da torneira." },
    uff: { title: "UFF — Ultrafiltração",          desc: "Com microporos de ultraprecisão, remove organismos, substâncias macromoleculares, verme vermelho, vírus e bactérias." },
    rof: { title: "ROF — Osmose Inversa",          desc: "Sistema que produz água com 99% de pureza (livre de vírus e bactérias com até 0,5 microns), desenvolvido para pessoas que pretendam ou necessitem de consumir uma água extremamente pura." },
    aaf: { title: "AAF — Alcalino Antioxidante",   desc: "Ajusta a gama de pH da água, tornando a água filtrada alcalina com pH acima de 9, antioxidante e rica em hidrogénio." },
  },
  en: {
    bullets: [
      { bold: "Total Safety:",        text: " Removal of pathogens, metals and excess inorganic minerals (limescale)." },
      { bold: "Metabolic Balance:",   text: " Alkaline pH adapted to the inlet source." },
      { bold: "Antioxidant Power:",   text: " Ionised water that aids cellular regeneration." },
    ],
    props: [
      { prop: "Purification",    result: "20 Stages: Retention of viruses, bacteria and toxins." },
      { prop: "Alkalinity",      result: "pH > 9: Supports acid-base balance in the body." },
      { prop: "Mineralisation",  result: "Ca, Mg and K: Replenishment of essential electrolytes." },
    ],
    uf_label: "4 High-Performance UF Filters",
    uf_desc:  "With 4 filter elements and 20 purification stages, this system eliminates critical contaminants such as bacteria, viruses, chlorine, heavy metals and limescale.",
    ro_label: "4 RO / Reverse Osmosis Filters",
    ro_desc:  "With precision Reverse Osmosis and 4 filter elements, this system produces water with 99% purity, eliminating viruses, bacteria, chlorine, heavy metals and residual compounds.",
    ppf: { title: "PPF — Polypropylene",             desc: "Removes iodine, dirt, rust, filters impurities, chemical compounds, suspended particles, odours and flavours normally present in tap water." },
    acf: { title: "ACF — Anti-Scale Activated Carbon", desc: "Removes chlorine, chemical compounds, suspended particles, odours and flavours normally present in tap water." },
    uff: { title: "UFF — Ultrafiltration",           desc: "With ultra-precision micropores, removes organisms, macromolecular substances, red larvae, viruses and bacteria." },
    rof: { title: "ROF — Reverse Osmosis",           desc: "System that produces water with 99% purity (free from viruses and bacteria up to 0.5 microns), designed for those who want or need to consume extremely pure water." },
    aaf: { title: "AAF — Alkaline Antioxidant",      desc: "Adjusts the water pH range, makes filtered water alkaline with pH above 9, antioxidant and hydrogen-rich." },
  },
  "en-gb": {
    bullets: [
      { bold: "Total Safety:",        text: " Removal of pathogens, metals and excess inorganic minerals (limescale)." },
      { bold: "Metabolic Balance:",   text: " Alkaline pH adapted to the inlet source." },
      { bold: "Antioxidant Power:",   text: " Ionized water that aids cellular regeneration." },
    ],
    props: [
      { prop: "Purification",    result: "20 Stages: Retention of viruses, bacteria and toxins." },
      { prop: "Alkalinity",      result: "pH > 9: Supports acid-base balance in the body." },
      { prop: "Mineralization",  result: "Ca, Mg and K: Replenishment of essential electrolytes." },
    ],
    uf_label: "4 High-Performance UF Filters",
    uf_desc:  "With 4 filter elements and 20 purification stages, this system eliminates critical contaminants such as bacteria, viruses, chlorine, heavy metals and limescale.",
    ro_label: "4 RO / Reverse Osmosis Filters",
    ro_desc:  "With precision Reverse Osmosis and 4 filter elements, this system produces water with 99% purity, eliminating viruses, bacteria, chlorine, heavy metals and residual compounds.",
    ppf: { title: "PPF — Polypropylene",             desc: "Removes iodine, dirt, rust, filters impurities, chemical compounds, suspended particles, odors and flavors normally present in tap water." },
    acf: { title: "ACF — Anti-Scale Activated Carbon", desc: "Removes chlorine, chemical compounds, suspended particles, odors and flavors normally present in tap water." },
    uff: { title: "UFF — Ultrafiltration",           desc: "With ultra-precision micropores, removes organisms, macromolecular substances, red larvae, viruses and bacteria." },
    rof: { title: "ROF — Reverse Osmosis",           desc: "System that produces water with 99% purity (free from viruses and bacteria up to 0.5 microns), designed for those who want or need to consume extremely pure water." },
    aaf: { title: "AAF — Alkaline Antioxidant",      desc: "Adjusts the water pH range, makes filtered water alkaline with pH above 9, antioxidant and hydrogen-rich." },
  },
  es: {
    bullets: [
      { bold: "Seguridad Total:",        text: " Eliminación de patógenos, metales y exceso de minerales inorgánicos (cal)." },
      { bold: "Equilibrio Metabólico:",  text: " pH alcalino adaptado a la fuente de entrada." },
      { bold: "Poder Antioxidante:",     text: " Agua ionizada que ayuda en la regeneración celular." },
    ],
    props: [
      { prop: "Purificación",    result: "20 Etapas: Retención de virus, bacterias y toxinas." },
      { prop: "Alcalinidad",     result: "pH > 9: Ayuda en el equilibrio ácido-base del cuerpo." },
      { prop: "Mineralización",  result: "Ca, Mg y K: Reposición de electrolitos esenciales." },
    ],
    uf_label: "4 Filtros UF de Alto Rendimiento",
    uf_desc:  "Con 4 elementos filtrantes y 20 etapas de purificación, este sistema elimina contaminantes críticos como bacterias, virus, cloro, metales pesados y cal.",
    ro_label: "4 Filtros RO / Ósmosis Inversa",
    ro_desc:  "Con Ósmosis Inversa de precisión y 4 elementos filtrantes, este sistema produce agua con 99% de pureza, eliminando virus, bacterias, cloro, metales pesados y compuestos residuales.",
    ppf: { title: "PPF — Polipropileno",          desc: "Elimina yodo, suciedad, óxido, filtra impurezas, compuestos químicos, partículas en suspensión, olores y sabores normalmente presentes en el agua del grifo." },
    acf: { title: "ACF — Carbón Activado Antical", desc: "Elimina el cloro, compuestos químicos, partículas en suspensión, olores y sabores normalmente presentes en el agua del grifo." },
    uff: { title: "UFF — Ultrafiltración",         desc: "Con microporos de ultraprecisión, elimina organismos, sustancias macromoleculares, gusano rojo, virus y bacterias." },
    rof: { title: "ROF — Ósmosis Inversa",         desc: "Sistema que produce agua con 99% de pureza (libre de virus y bacterias de hasta 0,5 micras), desarrollado para personas que desean o necesitan consumir agua extremadamente pura." },
    aaf: { title: "AAF — Alcalino Antioxidante",   desc: "Ajusta el rango de pH del agua, hace que el agua filtrada sea alcalina con pH superior a 9, antioxidante y rica en hidrógeno." },
  },
  fr: {
    bullets: [
      { bold: "Sécurité Totale:",       text: " Élimination des pathogènes, métaux et excès de minéraux inorganiques (calcaire)." },
      { bold: "Équilibre Métabolique:", text: " pH alcalin adapté à la source d'entrée." },
      { bold: "Pouvoir Antioxydant:",   text: " Eau ionisée qui aide à la régénération cellulaire." },
    ],
    props: [
      { prop: "Purification",    result: "20 Étapes: Rétention des virus, bactéries et toxines." },
      { prop: "Alcalinité",      result: "pH > 9: Aide à l'équilibre acido-basique du corps." },
      { prop: "Minéralisation",  result: "Ca, Mg et K: Reconstitution des électrolytes essentiels." },
    ],
    uf_label: "4 Filtres UF Haute Performance",
    uf_desc:  "Avec 4 éléments filtrants et 20 étapes de purification, ce système élimine les contaminants critiques tels que bactéries, virus, chlore, métaux lourds et calcaire.",
    ro_label: "4 Filtres RO / Osmose Inverse",
    ro_desc:  "Avec l'Osmose Inverse de précision et 4 éléments filtrants, ce système produit de l'eau à 99% de pureté, éliminant virus, bactéries, chlore, métaux lourds et composés résiduels.",
    ppf: { title: "PPF — Polypropylène",            desc: "Élimine l'iode, la saleté, la rouille, filtre les impuretés, les composés chimiques, les particules en suspension, les odeurs et les saveurs normalement présentes dans l'eau du robinet." },
    acf: { title: "ACF — Charbon Actif Antitartre",  desc: "Élimine le chlore, les composés chimiques, les particules en suspension, les odeurs et les saveurs normalement présentes dans l'eau du robinet." },
    uff: { title: "UFF — Ultrafiltration",           desc: "Avec des micropores d'ultra-précision, élimine les organismes, les substances macromoléculaires, les vers rouges, les virus et les bactéries." },
    rof: { title: "ROF — Osmose Inverse",            desc: "Système qui produit de l'eau à 99% de pureté (exempte de virus et bactéries jusqu'à 0,5 microns), développé pour les personnes qui souhaitent ou ont besoin de consommer une eau extrêmement pure." },
    aaf: { title: "AAF — Alcalin Antioxydant",       desc: "Ajuste la plage de pH de l'eau, rend l'eau filtrée alcaline avec un pH supérieur à 9, antioxydante et riche en hydrogène." },
  },
  de: {
    bullets: [
      { bold: "Totale Sicherheit:",          text: " Entfernung von Pathogenen, Metallen und überschüssigen anorganischen Mineralien (Kalk)." },
      { bold: "Metabolisches Gleichgewicht:", text: " Alkalischer pH-Wert angepasst an die Eingangsquelle." },
      { bold: "Antioxidative Kraft:",         text: " Ionisiertes Wasser, das die Zellregeneration unterstützt." },
    ],
    props: [
      { prop: "Reinigung",       result: "20 Stufen: Rückhalt von Viren, Bakterien und Toxinen." },
      { prop: "Alkalität",       result: "pH > 9: Unterstützt das Säure-Basen-Gleichgewicht." },
      { prop: "Mineralisation",  result: "Ca, Mg und K: Auffüllung essenzieller Elektrolyte." },
    ],
    uf_label: "4 Hochleistungs-UF-Filter",
    uf_desc:  "Mit 4 Filterelementen und 20 Reinigungsstufen eliminiert dieses System kritische Schadstoffe wie Bakterien, Viren, Chlor, Schwermetalle und Kalk.",
    ro_label: "4 RO-Filter / Umkehrosmose",
    ro_desc:  "Mit Präzisions-Umkehrosmose und 4 Filterelementen produziert dieses System Wasser mit 99% Reinheit und eliminiert Viren, Bakterien, Chlor, Schwermetalle und Reststoffe.",
    ppf: { title: "PPF — Polypropylen",         desc: "Entfernt Jod, Schmutz, Rost, filtert Verunreinigungen, chemische Verbindungen, Schwebeteilchen, Gerüche und Geschmäcker, die normalerweise im Leitungswasser vorhanden sind." },
    acf: { title: "ACF — Antikalk-Aktivkohle",  desc: "Entfernt Chlor, chemische Verbindungen, Schwebeteilchen, Gerüche und Geschmäcker, die normalerweise im Leitungswasser vorhanden sind." },
    uff: { title: "UFF — Ultrafiltration",       desc: "Mit Ultrapräzisionsmikroporen entfernt es Organismen, makromolekulare Substanzen, Rotwürmer, Viren und Bakterien." },
    rof: { title: "ROF — Umkehrosmose",          desc: "System das Wasser mit 99% Reinheit erzeugt (frei von Viren und Bakterien bis zu 0,5 Mikron), entwickelt für Personen, die extrem reines Wasser konsumieren möchten oder müssen." },
    aaf: { title: "AAF — Alkalisch-Antioxidativ", desc: "Reguliert den pH-Bereich des Wassers, macht das gefilterte Wasser alkalisch mit einem pH-Wert über 9, antioxidativ und wasserstoffreich." },
  },
  it: {
    bullets: [
      { bold: "Sicurezza Totale:",     text: " Rimozione di patogeni, metalli e minerali inorganici in eccesso (calcare)." },
      { bold: "Equilibrio Metabolico:", text: " pH alcalino adattato alla fonte di ingresso." },
      { bold: "Potere Antiossidante:", text: " Acqua ionizzata che aiuta nella rigenerazione cellulare." },
    ],
    props: [
      { prop: "Purificazione",    result: "20 Fasi: Ritenzione di virus, batteri e tossine." },
      { prop: "Alcalinità",       result: "pH > 9: Supporto all'equilibrio acido-base del corpo." },
      { prop: "Mineralizzazione", result: "Ca, Mg e K: Ricostituzione degli elettroliti essenziali." },
    ],
    uf_label: "4 Filtri UF ad Alta Prestazione",
    uf_desc:  "Con 4 elementi filtranti e 20 fasi di purificazione, questo sistema elimina contaminanti critici come batteri, virus, cloro, metalli pesanti e calcare.",
    ro_label: "4 Filtri RO / Osmosi Inversa",
    ro_desc:  "Con Osmosi Inversa di precisione e 4 elementi filtranti, questo sistema produce acqua con purezza al 99%, eliminando virus, batteri, cloro, metalli pesanti e composti residui.",
    ppf: { title: "PPF — Polipropilene",            desc: "Rimuove iodio, sporco, ruggine, filtra impurità, composti chimici, particelle sospese, odori e sapori normalmente presenti nell'acqua di rubinetto." },
    acf: { title: "ACF — Carbone Attivo Anticalcare", desc: "Rimuove il cloro, composti chimici, particelle sospese, odori e sapori normalmente presenti nell'acqua di rubinetto." },
    uff: { title: "UFF — Ultrafiltrazione",          desc: "Con micropori di ultraprecisione, rimuove organismi, sostanze macromolecolari, verme rosso, virus e batteri." },
    rof: { title: "ROF — Osmosi Inversa",            desc: "Sistema che produce acqua con purezza al 99% (priva di virus e batteri fino a 0,5 micron), sviluppato per persone che desiderano o necessitano di consumare acqua estremamente pura." },
    aaf: { title: "AAF — Alcalino Antiossidante",    desc: "Regola il range di pH dell'acqua, rende l'acqua filtrata alcalina con pH superiore a 9, antiossidante e ricca di idrogeno." },
  },
  zh: {
    bullets: [
      { bold: "全面安全：", text: "去除病原体、金属和无机矿物质（水垢）的多余积累。" },
      { bold: "代谢平衡：", text: "根据进水水源调节碱性pH值。" },
      { bold: "抗氧化能力：", text: "电离水有助于细胞再生。" },
    ],
    props: [
      { prop: "净化",       result: "20级过滤：去除病毒、细菌和毒素。" },
      { prop: "碱性",       result: "pH > 9：辅助身体酸碱平衡。" },
      { prop: "矿化",       result: "Ca、Mg和K：补充必需电解质。" },
    ],
    uf_label: "4个高性能超滤膜滤芯",
    uf_desc:  "配备4个滤芯和20级净化工艺，该系统可消除细菌、病毒、氯、重金属和水垢等关键污染物。",
    ro_label: "4个RO反渗透滤芯",
    ro_desc:  "采用精密反渗透技术和4个滤芯，该系统可生产99%纯度的水，消除病毒、细菌、氯、重金属和残留化合物。",
    ppf: { title: "PPF — 聚丙烯",     desc: "去除碘、污垢、铁锈，过滤水中通常含有的杂质、化学物质、悬浮颗粒、异味和异味。" },
    acf: { title: "ACF — 防水垢活性炭", desc: "去除氯气、化学物质、悬浮颗粒及水中通常含有的异味和味道。" },
    uff: { title: "UFF — 超滤膜",      desc: "采用超精密微孔，去除有机体、大分子物质、红虫、病毒和细菌。" },
    rof: { title: "ROF — 反渗透膜",    desc: "该系统生产99%纯度的水（去除0.5微米以下的病毒和细菌），专为希望或需要饮用极纯净水的人士设计。" },
    aaf: { title: "AAF — 碱性抗氧化",  desc: "调节水的pH范围，使过滤后的水pH值超过9，呈碱性、抗氧化且富含氢气。" },
  },
  ja: {
    bullets: [
      { bold: "完全な安全性：", text: "病原体、金属、無機ミネラル（石灰）の過剰分を除去。" },
      { bold: "代謝バランス：", text: "入水源に適したアルカリpH。" },
      { bold: "抗酸化力：",    text: "細胞再生を助けるイオン水。" },
    ],
    props: [
      { prop: "浄化",       result: "20段階：ウイルス、細菌、毒素の除去。" },
      { prop: "アルカリ性",  result: "pH > 9：体の酸塩基バランスをサポート。" },
      { prop: "ミネラル化",  result: "Ca、Mg、K：必須電解質の補給。" },
    ],
    uf_label: "4本の高性能UFフィルター",
    uf_desc:  "4つのフィルターエレメントと20段階の浄化プロセスにより、このシステムはバクテリア、ウイルス、塩素、重金属、スケールなどの重要な汚染物質を除去します。",
    ro_label: "4本のRO/逆浸透フィルター",
    ro_desc:  "精密逆浸透と4つのフィルターエレメントにより、このシステムは純度99%の水を生成し、ウイルス、バクテリア、塩素、重金属、残留物質を除去します。",
    ppf: { title: "PPF — ポリプロピレン",   desc: "水道水に通常含まれるヨウ素、汚れ、錆を除去し、不純物、化学物質、浮遊粒子、臭いや味をフィルタリングします。" },
    acf: { title: "ACF — 防スケール活性炭", desc: "水道水に通常含まれる塩素、化学物質、浮遊粒子、臭いや味を除去します。" },
    uff: { title: "UFF — 精密ろ過",         desc: "超精密マイクロポアで、微生物、高分子物質、赤虫、ウイルス、バクテリアを除去します。" },
    rof: { title: "ROF — 逆浸透",           desc: "純度99%の水を生成するシステム（0.5ミクロンまでのウイルスとバクテリアを除去）、極めて純粋な水を消費したいまたは必要とする人々のために開発されました。" },
    aaf: { title: "AAF — アルカリ抗酸化",   desc: "水のpH範囲を調整し、pH9以上のアルカリ性で抗酸化性が高く水素豊富な水を生成します。" },
  },
  ko: {
    bullets: [
      { bold: "완전한 안전성:", text: " 병원체, 금속 및 무기 미네랄(석회) 과잉 제거." },
      { bold: "대사 균형:",   text: " 입수원에 맞춘 알칼리 pH." },
      { bold: "항산화력:",    text: " 세포 재생을 돕는 이온수." },
    ],
    props: [
      { prop: "정수",       result: "20단계: 바이러스, 박테리아 및 독소 제거." },
      { prop: "알칼리성",    result: "pH > 9: 체내 산염기 균형 지원." },
      { prop: "광물화",     result: "Ca, Mg 및 K: 필수 전해질 보충." },
    ],
    uf_label: "4개의 고성능 UF 필터",
    uf_desc:  "4개의 필터 요소와 20단계 정수 공정으로 박테리아, 바이러스, 염소, 중금속, 석회 등 주요 오염 물질을 제거합니다.",
    ro_label: "4개의 RO 역삼투 필터",
    ro_desc:  "정밀 역삼투 기술과 4개의 필터 요소로 이 시스템은 순도 99%의 물을 생산하여 바이러스, 박테리아, 염소, 중금속 및 잔류 화합물을 제거합니다.",
    ppf: { title: "PPF — 폴리프로필렌",  desc: "수돗물에 일반적으로 존재하는 요오드, 먼지, 녹을 제거하고 불순물, 화학물질, 부유 입자, 냄새 및 이물질 맛을 걸러냅니다." },
    acf: { title: "ACF — 방스케일 활성탄", desc: "수돗물에 일반적으로 존재하는 염소, 화학물질, 부유 입자, 냄새 및 맛을 제거합니다." },
    uff: { title: "UFF — 한외여과",      desc: "초정밀 마이크로포어로 미생물, 고분자 물질, 붉은 유충, 바이러스 및 박테리아를 제거합니다." },
    rof: { title: "ROF — 역삼투",        desc: "순도 99%의 물을 생산하는 시스템(0.5마이크론까지의 바이러스 및 박테리아 제거)으로, 극도로 순수한 물을 마시고자 하거나 필요로 하는 사람들을 위해 개발되었습니다." },
    aaf: { title: "AAF — 알칼리 항산화",  desc: "물의 pH 범위를 조정하여 여과된 물을 pH 9 이상의 알칼리성, 항산화성, 수소 풍부한 물로 만듭니다." },
  },
  sv: {
    bullets: [
      { bold: "Total säkerhet:",   text: " Borttagning av patogener, metaller och överskott av oorganiska mineraler (kalk)." },
      { bold: "Metabolisk balans:", text: " Alkaliskt pH anpassat till inflödeskällan." },
      { bold: "Antioxidativ kraft:", text: " Joniserat vatten som hjälper till cellregenerering." },
    ],
    props: [
      { prop: "Rening",        result: "20 Stadier: Kvarhållning av virus, bakterier och toxiner." },
      { prop: "Alkalinitet",   result: "pH > 9: Stödjer syra-bas-balansen i kroppen." },
      { prop: "Mineralisering", result: "Ca, Mg och K: Återuppbyggnad av essentiella elektrolyter." },
    ],
    uf_label: "4 Högpresterande UF-filter",
    uf_desc:  "Med 4 filterelement och 20 reningssteg eliminerar detta system kritiska föroreningar såsom bakterier, virus, klor, tunga metaller och kalk.",
    ro_label: "4 RO-filter / Omvänd Osmos",
    ro_desc:  "Med precision Omvänd Osmos och 4 filterelement producerar detta system vatten med 99% renhet och eliminerar virus, bakterier, klor, tunga metaller och restföreningar.",
    ppf: { title: "PPF — Polypropylen",       desc: "Tar bort jod, smuts, rost, filtrerar orenheter, kemiska föreningar, suspenderade partiklar, lukter och smaker som normalt finns i kranvatten." },
    acf: { title: "ACF — Antikalk-Aktivt kol", desc: "Tar bort klor, kemiska föreningar, suspenderade partiklar, lukter och smaker som normalt finns i kranvatten." },
    uff: { title: "UFF — Ultrafiltrering",     desc: "Med ultraprecisionsmikroporer tar den bort organismer, makromolekylära substanser, rödmask, virus och bakterier." },
    rof: { title: "ROF — Omvänd Osmos",       desc: "System som producerar vatten med 99% renhet (fritt från virus och bakterier upp till 0,5 mikron), utvecklat för personer som vill eller behöver konsumera extremt rent vatten." },
    aaf: { title: "AAF — Alkaliskt Antioxidant", desc: "Justerar vattnets pH-område, gör det filtrerade vattnet alkaliskt med pH över 9, antioxidant och väterik." },
  },
  fi: {
    bullets: [
      { bold: "Täydellinen turvallisuus:", text: " Taudinaiheuttajien, metallien ja epäorgaanisten mineraalien (kalkkisaostumat) ylimäärän poisto." },
      { bold: "Aineenvaihdunnan tasapaino:", text: " Alkaalinen pH sopeutettuna tuloveden lähteeseen." },
      { bold: "Antioksidanttinen voima:",  text: " Ionisoitu vesi, joka tukee solujen uusiutumista." },
    ],
    props: [
      { prop: "Puhdistus",       result: "20 Vaihetta: Virusten, bakteerien ja myrkkyjen pidättäminen." },
      { prop: "Alkalisuus",      result: "pH > 9: Tukee kehon happo-emästasapainoa." },
      { prop: "Mineralisointi",  result: "Ca, Mg ja K: Olennaisten elektrolyyttien täydentäminen." },
    ],
    uf_label: "4 Korkeatehoista UF-suodatinta",
    uf_desc:  "Neljällä suodatinelementillä ja 20 puhdistusasteella tämä järjestelmä poistaa kriittiset epäpuhtaudet, kuten bakteerit, virukset, kloorin, raskasmetallit ja kalkkisaostumat.",
    ro_label: "4 RO-suodatinta / Käänteisosmoosi",
    ro_desc:  "Tarkkuuskäänteisosmoosilla ja 4 suodatinelementillä tämä järjestelmä tuottaa 99% puhdasta vettä poistamalla virukset, bakteerit, kloorin, raskasmetallit ja jäämäaineet.",
    ppf: { title: "PPF — Polypropeeni",           desc: "Poistaa jodin, lian, ruosteen, suodattaa epäpuhtaudet, kemialliset yhdisteet, suspendoituneet hiukkaset, hajut ja maut, joita yleensä esiintyy hanavedessä." },
    acf: { title: "ACF — Antikalkkiaktiivihiili",  desc: "Poistaa kloorin, kemialliset yhdisteet, suspendoituneet hiukkaset, hajut ja maut, joita yleensä esiintyy hanavedessä." },
    uff: { title: "UFF — Ultrasuodatus",           desc: "Ultratarkkuusmikrohuokosilla poistaa organismeja, makromolekulaarisia aineita, punaisia toukkia, viruksia ja bakteereita." },
    rof: { title: "ROF — Käänteisosmoosi",         desc: "Järjestelmä, joka tuottaa 99% puhdasta vettä (vapaata viruksista ja bakteereista 0,5 mikronia asti), kehitetty henkilöille, jotka haluavat tai tarvitsevat kuluttaa äärimmäisen puhdasta vettä." },
    aaf: { title: "AAF — Alkaalinen antioksidantti", desc: "Säätää veden pH-aluetta, tekee suodatetusta vedestä emäksisen, jonka pH on yli 9, antioksidanttisen ja vedyllä rikkaan." },
  },
  ru: {
    bullets: [
      { bold: "Полная безопасность:",    text: " Удаление патогенов, металлов и избытка неорганических минералов (накипи)." },
      { bold: "Метаболический баланс:",  text: " Щелочной pH, адаптированный к источнику входящей воды." },
      { bold: "Антиоксидантная сила:",   text: " Ионизированная вода, способствующая регенерации клеток." },
    ],
    props: [
      { prop: "Очистка",           result: "20 Ступеней: Задержка вирусов, бактерий и токсинов." },
      { prop: "Щелочность",        result: "pH > 9: Поддержание кислотно-щелочного баланса." },
      { prop: "Минерализация",     result: "Ca, Mg и K: Восполнение необходимых электролитов." },
    ],
    uf_label: "4 Высокопроизводительных UF-фильтра",
    uf_desc:  "Благодаря 4 фильтрующим элементам и 20 ступеням очистки эта система устраняет критические загрязнители, такие как бактерии, вирусы, хлор, тяжёлые металлы и накипь.",
    ro_label: "4 RO-фильтра / Обратный осмос",
    ro_desc:  "С прецизионным обратным осмосом и 4 фильтрующими элементами эта система производит воду с 99% чистотой, устраняя вирусы, бактерии, хлор, тяжёлые металлы и остаточные соединения.",
    ppf: { title: "PPF — Полипропилен",                    desc: "Удаляет йод, грязь, ржавчину, фильтрует примеси, химические соединения, взвешенные частицы, запахи и привкусы, обычно присутствующие в водопроводной воде." },
    acf: { title: "ACF — Противонакипной активированный уголь", desc: "Удаляет хлор, химические соединения, взвешенные частицы, запахи и привкусы, обычно присутствующие в водопроводной воде." },
    uff: { title: "UFF — Ультрафильтрация",                desc: "С ультраточными микропорами удаляет организмы, макромолекулярные вещества, красных червей, вирусы и бактерии." },
    rof: { title: "ROF — Обратный осмос",                  desc: "Система, производящая воду с 99% чистотой (свободную от вирусов и бактерий размером до 0,5 мкм), разработанная для тех, кто хочет или нуждается в потреблении исключительно чистой воды." },
    aaf: { title: "AAF — Щелочной антиоксидантный",        desc: "Регулирует диапазон pH воды, делает фильтрованную воду щелочной с pH выше 9, антиоксидантной и богатой водородом." },
  },
  ro: {
    bullets: [
      { bold: "Siguranta Totala:",    text: " Eliminarea agentilor patogeni, metalelor si excesului de minerale anorganice (calcar)." },
      { bold: "Echilibru Metabolic:", text: " pH alcalin adaptat sursei de intrare." },
      { bold: "Putere Antioxidanta:", text: " Apa ionizata care ajuta la regenerarea celulara." },
    ],
    props: [
      { prop: "Purificare",     result: "20 Etape: Retinerea virusurilor, bacteriilor si toxinelor." },
      { prop: "Alcalinitate",   result: "pH > 9: Ajuta la echilibrul acido-bazic al corpului." },
      { prop: "Mineralizare",   result: "Ca, Mg si K: Refacerea electrolitilor esentiali." },
    ],
    uf_label: "4 Filtre UF de Inalta Performanta",
    uf_desc:  "Cu 4 elemente filtrante si 20 de etape de purificare, acest sistem elimina contaminantii critici precum bacterii, virusuri, clor, metale grele si calcar.",
    ro_label: "4 Filtre RO / Osmoza Inversa",
    ro_desc:  "Cu Osmoza Inversa de precizie si 4 elemente filtrante, acest sistem produce apa cu 99% puritate, eliminand virusuri, bacterii, clor, metale grele si compusi reziduali.",
    ppf: { title: "PPF — Polipropilena",          desc: "Elimina iodul, murdaria, rugina, filtreaza impuritatile, compusii chimici, particulele in suspensie, mirosurile si gusturile prezente de obicei in apa de la robinet." },
    acf: { title: "ACF — Carbune Activ Anticacar", desc: "Elimina clorul, compusii chimici, particulele in suspensie, mirosurile si gusturile prezente de obicei in apa de la robinet." },
    uff: { title: "UFF — Ultrafiltrare",           desc: "Cu micropori de ultraprecizie, elimina organisme, substante macromoleculare, vierme rosu, virusuri si bacterii." },
    rof: { title: "ROF — Osmoza Inversa",          desc: "Sistem care produce apa cu 99% puritate (lipsita de virusuri si bacterii de pana la 0,5 microni), dezvoltat pentru persoanele care doresc sau au nevoie sa consume apa extrem de pura." },
    aaf: { title: "AAF — Alcalin Antioxidant",     desc: "Ajusteaza intervalul de pH al apei, face apa filtrata alcalina cu pH peste 9, antioxidanta si bogata in hidrogen." },
  },
  he: {
    bullets: [
      { bold: "בטיחות מוחלטת:",      text: " הסרת פתוגנים, מתכות ועודף מינרלים אנאורגניים (אבנית)." },
      { bold: "איזון מטבולי:",       text: " pH אלקלי מותאם למקור הכניסה." },
      { bold: "כוח אנטיאוקסידנטי:", text: " מים מיונים המסייעים בהתחדשות התאים." },
    ],
    props: [
      { prop: "טיהור",              result: "20 שלבים: עצירת וירוסים, חיידקים ורעלים." },
      { prop: "אלקליניות",          result: "pH > 9: תומך באיזון חומצה-בסיס בגוף." },
      { prop: "מינרליזציה",         result: "Ca, Mg ו-K: חידוש אלקטרוליטים חיוניים." },
    ],
    uf_label: "4 מסנני UF בעלי ביצועים גבוהים",
    uf_desc:  "עם 4 אלמנטים מסננים ו-20 שלבי טיהור, מערכת זו מסלקת מזהמים קריטיים כגון חיידקים, וירוסים, כלור, מתכות כבדות ואבנית.",
    ro_label: "4 מסנני RO / אוסמוזה הפוכה",
    ro_desc:  "עם אוסמוזה הפוכה בדיוק גבוה ו-4 אלמנטים מסננים, מערכת זו מייצרת מים ב-99% טוהר, ומסלקת וירוסים, חיידקים, כלור, מתכות כבדות ותרכובות שיוריות.",
    ppf: { title: "PPF — פוליפרופילן",       desc: "מסיר יוד, לכלוך, חלודה, מסנן זיהומים, תרכובות כימיות, חלקיקים מרחפים, ריחות וטעמים שנמצאים בדרך כלל במי ברז." },
    acf: { title: "ACF — פחם פעיל נגד אבנית", desc: "מסיר כלור, תרכובות כימיות, חלקיקים מרחפים, ריחות וטעמים שנמצאים בדרך כלל במי ברז." },
    uff: { title: "UFF — אולטרה-סינון",      desc: "עם מיקרו-נקבוביות בדיוק גבוה, מסיר אורגניזמים, חומרים מקרומולקולריים, תולעים אדומים, וירוסים וחיידקים." },
    rof: { title: "ROF — אוסמוזה הפוכה",     desc: "מערכת המייצרת מים ב-99% טוהר (נקיים מוירוסים וחיידקים עד 0.5 מיקרון), שפותחה עבור אנשים שרוצים או זקוקים לצריכת מים טהורים ביותר." },
    aaf: { title: "AAF — אלקלי אנטיאוקסידנטי", desc: "מכוון את טווח ה-pH של המים, הופך את המים המסוננים לאלקליניים עם pH מעל 9, אנטיאוקסידנטי ועשיר במימן." },
  },
};

function getFilterSet(lang: Lang, isRO: boolean): FilterSet {
  const d = FILTER_DATA[lang];
  const wi = (f: FilterInfo, k: keyof typeof FILTER_IMGS): FilterInfo => ({ ...f, img: FILTER_IMGS[k] });
  return {
    label:       isRO ? d.ro_label : d.uf_label,
    description: isRO ? d.ro_desc  : d.uf_desc,
    bullets: d.bullets,
    filters: isRO
      ? [wi(d.ppf, "ppf"), wi(d.acf, "acf"), wi(d.rof, "rof"), wi(d.aaf, "aaf")]
      : [wi(d.ppf, "ppf"), wi(d.acf, "acf"), wi(d.uff, "uff"), wi(d.aaf, "aaf")],
    props: d.props,
  };
}

/* ── Bool cell ─────────────────────────────────────────────────────────────── */
function BoolCell({ value }: { value: boolean }) {
  if (value) return <img alt="" src={imgCheck} width={24} height={24} className="block size-[24px] shrink-0" />;
  return <img alt="" src={imgNegative} width={24} height={24} className="block size-[24px] shrink-0" />;
}

/* ── Table row ─────────────────────────────────────────────────────────────── */
function SpecRow({ label, value, isBool, isPremium }: { label: string; value: string | boolean; isBool?: boolean; isPremium: boolean }) {
  return (
    <div className="grid grid-cols-subgrid col-span-2 items-stretch border-b border-[#dfe7f3] last:border-b-0">
      <div className="border-r border-[#dfe7f3] px-[14px] py-[12px] flex items-center">
        <span className="font-heavy text-[14px] text-[#0b1d4a]">{label}</span>
      </div>
      <div className="flex-1 px-[14px] py-[12px] flex items-center">
        {isBool ? (
          <BoolCell value={value as boolean} />
        ) : value === "—" ? (
          <BoolCell value={false} />
        ) : (
          <span className="font-sans text-[14px] text-[#46506a] whitespace-pre-line">{value as string}</span>
        )}
      </div>
    </div>
  );
}

/* ── Separator ─────────────────────────────────────────────────────────────── */
function Sep() {
  return <div className="w-full h-px bg-[#dfe7f3] shrink-0" />;
}

/* ── Section title ─────────────────────────────────────────────────────────── */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-heavy text-[18px] text-[#0b1d4a] text-center w-full">
      {children}
    </p>
  );
}

const SECTION_LABELS: Record<string, string> = {
  produto:   "Produto",
  cores:     "Cores",
  filtros:   "Filtros",
  garantias: "Garantias",
  cep:       "Entrega",
  conta:     "Conta",
};

const UF_LABEL: Record<Lang, string> = {
  pt: "Filtro UF", "pt-pt": "Filtro UF",
  en: "UF Filter", "en-gb": "UF Filter",
  es: "Filtro UF", fr: "Filtre UF",
  de: "UF-Filter", it: "Filtro UF",
  zh: "UF过滤", ja: "UFフィルター",
  ko: "UF 필터", sv: "UF-filter",
  fi: "UF-suodatin", ru: "UF-фильтр",
  ro: "Filtru UF", he: "פילטר UF",
};

const RO_LABEL: Record<Lang, string> = {
  pt: "Osmose Reversa", "pt-pt": "Osmose Reversa",
  en: "Reverse Osmosis", "en-gb": "Reverse Osmosis",
  es: "Ósmosis Inversa", fr: "Osmose Inverse",
  de: "Umkehrosmose", it: "Osmosi Inversa",
  zh: "反渗透", ja: "逆浸透",
  ko: "역삼투", sv: "Omvänd osmos",
  fi: "Käänteisosmoosia", ru: "Обратный осмос",
  ro: "Osmoză Inversă", he: "אוסמוזה הפוכה",
};

const COLOR_NAMES_I18N: Record<string, Record<Lang, string>> = {
  ap: { pt: "Azul Petróleo", "pt-pt": "Azul Petróleo", en: "Petroleum Blue", "en-gb": "Petroleum Blue", es: "Azul Petróleo", fr: "Bleu Pétrole", de: "Petrolblau", it: "Blu Petrolio", zh: "石油蓝", ja: "ペトロールブルー", ko: "페트롤 블루", sv: "Petroleumblå", fi: "Petrolsininen", ru: "Нефтяной синий", ro: "Albastru Petrol", he: "כחול פטרול" },
  cm: { pt: "Cinza Metrópole", "pt-pt": "Cinza Metrópole", en: "Metropolis Gray", "en-gb": "Metropolis Grey", es: "Gris Metrópoli", fr: "Gris Métropole", de: "Metropolgrau", it: "Grigio Metropoli", zh: "都市灰", ja: "メトロポリスグレー", ko: "메트로폴리스 그레이", sv: "Metropolgrå", fi: "Metropoliharmaa", ru: "Серый Мегаполис", ro: "Gri Metropolă", he: "אפור מטרופוליס" },
  cz: { pt: "Cinza", "pt-pt": "Cinza", en: "Gray", "en-gb": "Grey", es: "Gris", fr: "Gris", de: "Grau", it: "Grigio", zh: "灰色", ja: "グレー", ko: "회색", sv: "Grå", fi: "Harmaa", ru: "Серый", ro: "Gri", he: "אפור" },
  bg: { pt: "Branco Glacial", "pt-pt": "Branco Glacial", en: "Glacial White", "en-gb": "Glacial White", es: "Blanco Glacial", fr: "Blanc Glacial", de: "Glacialweiß", it: "Bianco Glaciale", zh: "冰川白", ja: "グレイシャルホワイト", ko: "글래시얼 화이트", sv: "Glacialvit", fi: "Jäinen Valkoinen", ru: "Ледниковый Белый", ro: "Alb Glaciar", he: "לבן קרחוני" },
  inox: { pt: "Inox", "pt-pt": "Inox", en: "Stainless Steel", "en-gb": "Stainless Steel", es: "Acero Inoxidable", fr: "Inox", de: "Edelstahl", it: "Acciaio Inox", zh: "不锈钢", ja: "ステンレス", ko: "스테인리스", sv: "Rostfritt stål", fi: "Ruostumaton teräs", ru: "Нержавеющая сталь", ro: "Inox", he: "נירוסטה" },
  metalizado: { pt: "Metalizado", "pt-pt": "Metalizado", en: "Metallic", "en-gb": "Metallic", es: "Metalizado", fr: "Métallisé", de: "Metallic", it: "Metallizzato", zh: "金属色", ja: "メタリック", ko: "메탈릭", sv: "Metallisk", fi: "Metallinen", ru: "Металлик", ro: "Metalizat", he: "מטאלי" },
  wt: { pt: "Branco", "pt-pt": "Branco", en: "White", "en-gb": "White", es: "Blanco", fr: "Blanc", de: "Weiß", it: "Bianco", zh: "白色", ja: "ホワイト", ko: "화이트", sv: "Vit", fi: "Valkoinen", ru: "Белый", ro: "Alb", he: "לבן" },
  "pearl-white": { pt: "Branco Pérola", "pt-pt": "Branco Pérola", en: "Pearl White", "en-gb": "Pearl White", es: "Blanco Perla", fr: "Blanc Nacré", de: "Perlweiß", it: "Bianco Perla", zh: "珍珠白", ja: "パールホワイト", ko: "펄 화이트", sv: "Pärlvit", fi: "Helmenvalkea", ru: "Жемчужный белый", ro: "Alb Perlat", he: "לבן פנינה" },
  "dark-gray":   { pt: "Cinza Escuro", "pt-pt": "Cinza Escuro", en: "Dark Gray", "en-gb": "Dark Grey", es: "Gris Oscuro", fr: "Gris Foncé", de: "Dunkelgrau", it: "Grigio Scuro", zh: "深灰色", ja: "ダークグレー", ko: "다크 그레이", sv: "Mörkgrå", fi: "Tummanharmaa", ru: "Тёмно-серый", ro: "Gri Închis", he: "אפור כהה" },
  "silver-gray": { pt: "Cinza Prata", "pt-pt": "Cinza Prata", en: "Silver Gray", "en-gb": "Silver Grey", es: "Gris Plata", fr: "Gris Argenté", de: "Silbergrau", it: "Grigio Argento", zh: "银灰色", ja: "シルバーグレー", ko: "실버 그레이", sv: "Silvergrå", fi: "Hopeianharmaa", ru: "Серебристо-серый", ro: "Gri Argintiu", he: "אפור כסוף" },
  "slate-blue":  { pt: "Azul Ardósia", "pt-pt": "Azul Ardósia", en: "Slate Blue", "en-gb": "Slate Blue", es: "Azul Pizarra", fr: "Bleu Ardoise", de: "Schieferblau", it: "Blu Ardesia", zh: "石板蓝", ja: "スレートブルー", ko: "슬레이트 블루", sv: "Skiferblå", fi: "Liuskesininen", ru: "Сине-серый", ro: "Albastru Ardezie", he: "כחול ארדואה" },
  "silver":      { pt: "Prata", "pt-pt": "Prata", en: "Silver", "en-gb": "Silver", es: "Plata", fr: "Argent", de: "Silber", it: "Argento", zh: "银色", ja: "シルバー", ko: "실버", sv: "Silver", fi: "Hopea", ru: "Серебряный", ro: "Argintiu", he: "כסף" },
};

/** Translation key of a colour: its own name key (Inox shares the "wt" image folder with white), else the folder slug. */
function colorKey(color: CheckinColor | undefined): string | undefined {
  return color?.nameKey ?? color?.slug;
}

function getColorName(slug: string | undefined, lang: Lang, fallback: string): string {
  if (!slug) return fallback;
  return COLOR_NAMES_I18N[slug]?.[lang] ?? fallback;
}

// Bottom bar while the order form is on screen ("Order Now" in every language).
const PLACE_ORDER: Record<Lang, string> = {
  pt: "Peça agora", "pt-pt": "Encomende agora", en: "Order Now", "en-gb": "Order Now", es: "Pide ahora", fr: "Commandez maintenant", de: "Jetzt bestellen", it: "Ordina ora", zh: "立即订购", ja: "今すぐ注文", ko: "지금 주문하기", sv: "Beställ nu", fi: "Tilaa nyt", ru: "Заказать сейчас", ro: "Comandă acum", he: "הזמינו עכשיו",
};

// Copy for the order summary, in the 16 languages. The order deposit ("Order deposit") reserves the product and is never refunded.
type OrderLabels = { title: string; purchase: string; lease: string; share: string; copied: string; failed: string; open: string; agree: [string, string, string, string, string]; more: string; gpay: string; card: string; inStock: (days: number) => string; madeToOrder: (weeks: number) => string };
const ORDER_LABELS: Record<Lang, OrderLabels> = {
  pt: { title: "Resumo do pedido", purchase: "Na próxima etapa você cria sua Acquafy Account, informa o endereço e paga o depósito do pedido, que reserva seu produto. Ele é abatido do total, e o saldo é cobrado antes da entrega. Frete grátis. O depósito não é reembolsável.", lease: "Na próxima etapa você cria sua Acquafy Account, informa o endereço e paga o depósito do pedido, que reserva sua locação. A mensalidade começa com o acordo de locação. O depósito não é reembolsável.", share: "Compartilhar", copied: "Link copiado", failed: "O formulário não abriu aqui.", open: "Abrir o pedido", agree: ["Ao fazer este pedido, aceito os ", "Termos de Uso", " e a ", "Política de Privacidade", "."], more: "Ver informações adicionais", gpay: "Pedir com", card: "Pedir com cartão", inStock: (d) => `Disponível agora · entrega em até ${d} dias`, madeToOrder: (w) => `Sob encomenda · entrega em cerca de ${w} semanas` },
  "pt-pt": { title: "Resumo da encomenda", purchase: "No passo seguinte cria a sua Acquafy Account, indica a morada e paga o depósito da encomenda, que reserva o seu produto. É descontado do total, e o saldo é cobrado antes da entrega. Portes grátis. O depósito não é reembolsável.", lease: "No passo seguinte cria a sua Acquafy Account, indica a morada e paga o depósito da encomenda, que reserva o aluguer. A mensalidade começa com o contrato de aluguer. O depósito não é reembolsável.", share: "Partilhar", copied: "Ligação copiada", failed: "O formulário não abriu aqui.", open: "Abrir a encomenda", agree: ["Ao fazer esta encomenda, aceito os ", "Termos de Utilização", " e a ", "Política de Privacidade", "."], more: "Ver informações adicionais", gpay: "Encomendar com", card: "Encomendar com cartão", inStock: (d) => `Disponível agora · entrega até ${d} dias`, madeToOrder: (w) => `Por encomenda · entrega em cerca de ${w} semanas` },
  en: { title: "Order summary", purchase: "Next you create your Acquafy Account, enter the delivery address and pay the order deposit, which reserves your product. It counts toward the total; the balance is charged before delivery. Free shipping. The order deposit is non-refundable.", lease: "Next you create your Acquafy Account, enter the delivery address and pay the order deposit, which reserves your lease. Monthly payments start with the lease agreement. The order deposit is non-refundable.", share: "Share", copied: "Link copied", failed: "The form did not open here.", open: "Open the order", agree: ["By placing this order, I agree to the ", "Terms of Use", " and ", "Privacy Policy", "."], more: "View additional information", gpay: "Order with", card: "Order with card", inStock: (d) => `Available now · delivery within ${d} days`, madeToOrder: (w) => `Made to order · delivery in about ${w} weeks` },
  "en-gb": { title: "Order summary", purchase: "Next you create your Acquafy Account, enter the delivery address and pay the order deposit, which reserves your product. It counts towards the total; the balance is charged before delivery. Free delivery. The order deposit is non-refundable.", lease: "Next you create your Acquafy Account, enter the delivery address and pay the order deposit, which reserves your lease. Monthly payments start with the lease agreement. The order deposit is non-refundable.", share: "Share", copied: "Link copied", failed: "The form did not open here.", open: "Open the order", agree: ["By placing this order, I agree to the ", "Terms of Use", " and ", "Privacy Policy", "."], more: "View additional information", gpay: "Order with", card: "Order with card", inStock: (d) => `Available now · delivery within ${d} days`, madeToOrder: (w) => `Made to order · delivery in about ${w} weeks` },
  es: { title: "Resumen del pedido", purchase: "En el siguiente paso creas tu Acquafy Account, indicas la dirección y pagas el depósito del pedido, que reserva tu producto. Se descuenta del total; el saldo se cobra antes de la entrega. Envío gratis. El depósito no es reembolsable.", lease: "En el siguiente paso creas tu Acquafy Account, indicas la dirección y pagas el depósito del pedido, que reserva tu alquiler. La cuota mensual empieza con el contrato. El depósito no es reembolsable.", share: "Compartir", copied: "Enlace copiado", failed: "El formulario no se abrió aquí.", open: "Abrir el pedido", agree: ["Al realizar este pedido, acepto los ", "Términos de Uso", " y la ", "Política de Privacidad", "."], more: "Ver información adicional", gpay: "Pedir con", card: "Pedir con tarjeta", inStock: (d) => `Disponible ahora · entrega en hasta ${d} días`, madeToOrder: (w) => `Por encargo · entrega en unas ${w} semanas` },
  fr: { title: "Récapitulatif de la commande", purchase: "À l'étape suivante, vous créez votre Acquafy Account, indiquez l'adresse et payez l'acompte de commande, qui réserve votre produit. Il est déduit du total ; le solde est prélevé avant la livraison. Livraison gratuite. L'acompte n'est pas remboursable.", lease: "À l'étape suivante, vous créez votre Acquafy Account, indiquez l'adresse et payez l'acompte de commande, qui réserve votre location. Les mensualités commencent avec le contrat de location. L'acompte n'est pas remboursable.", share: "Partager", copied: "Lien copié", failed: "Le formulaire ne s'est pas ouvert ici.", open: "Ouvrir la commande", agree: ["En passant cette commande, j'accepte les ", "Conditions d'utilisation", " et la ", "Politique de confidentialité", "."], more: "Voir les informations complémentaires", gpay: "Commander avec", card: "Commander par carte", inStock: (d) => `Disponible maintenant · livraison sous ${d} jours`, madeToOrder: (w) => `Sur commande · livraison sous environ ${w} semaines` },
  de: { title: "Bestellübersicht", purchase: "Im nächsten Schritt erstellen Sie Ihren Acquafy Account, geben die Adresse an und zahlen die Bestellanzahlung, die Ihr Produkt reserviert. Sie wird auf den Gesamtpreis angerechnet; der Restbetrag wird vor der Lieferung berechnet. Kostenloser Versand. Die Anzahlung ist nicht erstattungsfähig.", lease: "Im nächsten Schritt erstellen Sie Ihren Acquafy Account, geben die Adresse an und zahlen die Bestellanzahlung, die Ihre Miete reserviert. Die Monatsraten beginnen mit dem Mietvertrag. Die Anzahlung ist nicht erstattungsfähig.", share: "Teilen", copied: "Link kopiert", failed: "Das Formular wurde hier nicht geöffnet.", open: "Bestellung öffnen", agree: ["Mit dieser Bestellung akzeptiere ich die ", "Nutzungsbedingungen", " und die ", "Datenschutzerklärung", "."], more: "Weitere Informationen anzeigen", gpay: "Bestellen mit", card: "Mit Karte bestellen", inStock: (d) => `Jetzt verfügbar · Lieferung innerhalb von ${d} Tagen`, madeToOrder: (w) => `Auf Bestellung · Lieferung in etwa ${w} Wochen` },
  it: { title: "Riepilogo dell'ordine", purchase: "Nel passaggio successivo crei il tuo Acquafy Account, inserisci l'indirizzo e paghi l'acconto sull'ordine, che riserva il prodotto. Viene detratto dal totale; il saldo viene addebitato prima della consegna. Spedizione gratuita. L'acconto non è rimborsabile.", lease: "Nel passaggio successivo crei il tuo Acquafy Account, inserisci l'indirizzo e paghi l'acconto sull'ordine, che riserva il noleggio. Il canone mensile inizia con il contratto di noleggio. L'acconto non è rimborsabile.", share: "Condividi", copied: "Link copiato", failed: "Il modulo non si è aperto qui.", open: "Apri l'ordine", agree: ["Effettuando questo ordine, accetto i ", "Termini di utilizzo", " e l'", "Informativa sulla privacy", "."], more: "Vedi informazioni aggiuntive", gpay: "Ordina con", card: "Ordina con carta", inStock: (d) => `Disponibile ora · consegna entro ${d} giorni`, madeToOrder: (w) => `Su ordinazione · consegna in circa ${w} settimane` },
  zh: { title: "订单摘要", purchase: "下一步，您将创建 Acquafy Account、填写地址并支付订单定金，以预留您的产品。定金计入总价，余款在交货前收取。免运费。定金不可退款。", lease: "下一步，您将创建 Acquafy Account、填写地址并支付订单定金，以预留您的租赁。月租从签订租赁协议后开始。定金不可退款。", share: "分享", copied: "链接已复制", failed: "表单未能在此处打开。", open: "打开订单", agree: ["提交此订单即表示我同意", "使用条款", "和", "隐私政策", "。"], more: "查看更多信息", gpay: "订购方式：", card: "使用银行卡订购", inStock: (d) => `现货 · ${d} 天内送达`, madeToOrder: (w) => `按订单生产 · 约 ${w} 周送达` },
  ja: { title: "ご注文内容", purchase: "次のステップで Acquafy Account を作成し、住所を入力して、製品を確保する注文デポジットをお支払いいただきます。デポジットは合計金額に充当され、残額は配送前に請求されます。送料無料。デポジットは返金できません。", lease: "次のステップで Acquafy Account を作成し、住所を入力して、レンタルを確保する注文デポジットをお支払いいただきます。月額料金はレンタル契約の締結後に始まります。デポジットは返金できません。", share: "共有", copied: "リンクをコピーしました", failed: "フォームを表示できませんでした。", open: "注文を開く", agree: ["注文することで、", "利用規約", "と", "プライバシーポリシー", "に同意します。"], more: "詳細を見る", gpay: "注文する：", card: "カードで注文", inStock: (d) => `在庫あり · ${d}日以内にお届け`, madeToOrder: (w) => `受注生産 · 約${w}週間でお届け` },
  ko: { title: "주문 요약", purchase: "다음 단계에서 Acquafy Account를 만들고 주소를 입력한 뒤 제품을 예약하는 주문 보증금을 결제합니다. 보증금은 총액에서 차감되며 잔액은 배송 전에 청구됩니다. 무료 배송. 보증금은 환불되지 않습니다.", lease: "다음 단계에서 Acquafy Account를 만들고 주소를 입력한 뒤 렌탈을 예약하는 주문 보증금을 결제합니다. 월 요금은 렌탈 계약 체결 후 시작됩니다. 보증금은 환불되지 않습니다.", share: "공유", copied: "링크가 복사되었습니다", failed: "양식이 여기에서 열리지 않았습니다.", open: "주문 열기", agree: ["주문하면 ", "이용약관", " 및 ", "개인정보 처리방침", "에 동의하게 됩니다."], more: "추가 정보 보기", gpay: "주문하기:", card: "카드로 주문", inStock: (d) => `지금 구매 가능 · ${d}일 이내 배송`, madeToOrder: (w) => `주문 제작 · 약 ${w}주 후 배송` },
  sv: { title: "Beställningsöversikt", purchase: "I nästa steg skapar du ditt Acquafy Account, anger adressen och betalar orderdepositionen som reserverar din produkt. Den räknas av från totalsumman och resten debiteras före leverans. Fri frakt. Depositionen återbetalas inte.", lease: "I nästa steg skapar du ditt Acquafy Account, anger adressen och betalar orderdepositionen som reserverar din hyra. Månadsavgiften börjar med hyresavtalet. Depositionen återbetalas inte.", share: "Dela", copied: "Länken kopierad", failed: "Formuläret öppnades inte här.", open: "Öppna beställningen", agree: ["Genom att beställa godkänner jag ", "användarvillkoren", " och ", "integritetspolicyn", "."], more: "Visa mer information", gpay: "Beställ med", card: "Beställ med kort", inStock: (d) => `Finns i lager · leverans inom ${d} dagar`, madeToOrder: (w) => `Tillverkas på beställning · leverans om cirka ${w} veckor` },
  fi: { title: "Tilauksen yhteenveto", purchase: "Seuraavassa vaiheessa luot Acquafy Accountin, annat osoitteen ja maksat tilauksen ennakkomaksun, joka varaa tuotteesi. Se vähennetään kokonaissummasta, ja loppusumma veloitetaan ennen toimitusta. Ilmainen toimitus. Ennakkomaksua ei palauteta.", lease: "Seuraavassa vaiheessa luot Acquafy Accountin, annat osoitteen ja maksat tilauksen ennakkomaksun, joka varaa vuokrauksesi. Kuukausimaksu alkaa vuokrasopimuksesta. Ennakkomaksua ei palauteta.", share: "Jaa", copied: "Linkki kopioitu", failed: "Lomake ei avautunut tässä.", open: "Avaa tilaus", agree: ["Tekemällä tilauksen hyväksyn: ", "Käyttöehdot", " ja ", "Tietosuojakäytäntö", "."], more: "Näytä lisätiedot", gpay: "Tilaa:", card: "Tilaa kortilla", inStock: (d) => `Saatavilla nyt · toimitus ${d} päivän kuluessa`, madeToOrder: (w) => `Tilaustuote · toimitus noin ${w} viikossa` },
  ru: { title: "Сводка заказа", purchase: "На следующем шаге вы создаёте Acquafy Account, указываете адрес и оплачиваете депозит за заказ, который резервирует продукт. Он засчитывается в общую сумму, остаток списывается до доставки. Бесплатная доставка. Депозит не возвращается.", lease: "На следующем шаге вы создаёте Acquafy Account, указываете адрес и оплачиваете депозит за заказ, который резервирует аренду. Ежемесячные платежи начинаются с договора аренды. Депозит не возвращается.", share: "Поделиться", copied: "Ссылка скопирована", failed: "Форма здесь не открылась.", open: "Открыть заказ", agree: ["Оформляя заказ, я принимаю ", "Условия использования", " и ", "Политику конфиденциальности", "."], more: "Дополнительная информация", gpay: "Заказать через", card: "Заказать картой", inStock: (d) => `В наличии · доставка в течение ${d} дн.`, madeToOrder: (w) => `Под заказ · доставка примерно через ${w} нед.` },
  ro: { title: "Rezumatul comenzii", purchase: "La pasul următor creați contul Acquafy Account, introduceți adresa și plătiți avansul pentru comandă, care rezervă produsul. Acesta se scade din total, iar restul este perceput înainte de livrare. Livrare gratuită. Avansul nu este rambursabil.", lease: "La pasul următor creați contul Acquafy Account, introduceți adresa și plătiți avansul pentru comandă, care rezervă închirierea. Plata lunară începe odată cu contractul de închiriere. Avansul nu este rambursabil.", share: "Distribuie", copied: "Link copiat", failed: "Formularul nu s-a deschis aici.", open: "Deschide comanda", agree: ["Prin plasarea acestei comenzi, accept ", "Termenii de utilizare", " și ", "Politica de confidențialitate", "."], more: "Vezi informații suplimentare", gpay: "Comandă cu", card: "Comandă cu cardul", inStock: (d) => `Disponibil acum · livrare în cel mult ${d} zile`, madeToOrder: (w) => `La comandă · livrare în aproximativ ${w} săptămâni` },
  he: { title: "סיכום ההזמנה", purchase: "בשלב הבא יוצרים Acquafy Account, מזינים כתובת ומשלמים את המקדמה להזמנה, שמשריינת את המוצר. היא מקוזזת מהסכום הכולל, והיתרה נגבית לפני האספקה. משלוח חינם. המקדמה אינה ניתנת להחזר.", lease: "בשלב הבא יוצרים Acquafy Account, מזינים כתובת ומשלמים את המקדמה להזמנה, שמשריינת את ההשכרה. התשלום החודשי מתחיל עם הסכם ההשכרה. המקדמה אינה ניתנת להחזר.", share: "שיתוף", copied: "הקישור הועתק", failed: "הטופס לא נפתח כאן.", open: "פתיחת ההזמנה", agree: ["בביצוע ההזמנה אני מאשר/ת את ", "תנאי השימוש", " ואת ", "מדיניות הפרטיות", "."], more: "מידע נוסף", gpay: "הזמנה עם", card: "הזמנה בכרטיס", inStock: (d) => `זמין עכשיו · אספקה בתוך ${d} ימים`, madeToOrder: (w) => `בהזמנה מיוחדת · אספקה בתוך כ-${w} שבועות` },
};

/** logos:google-icon (Iconify). */
function GoogleG() {
  return (
    <svg viewBox="0 0 256 262" className="size-[17px]" aria-hidden="true">
      <path fill="#4285f4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" />
      <path fill="#34a853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" />
      <path fill="#fbbc05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z" />
      <path fill="#eb4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" />
    </svg>
  );
}

export default function CheckinProduct({ slug }: { slug: string }) {
  // every product of the line of the requested product is offered here (the order buttons of a line lead to one check-in)
  const [line] = useState(() => {
    const l = lineOf(slug);
    return { flat: l.flat, families: l.families.map((f) => checkinFamily(f.slug)!) };
  });
  const [familyIdx, setFamilyIdx] = useState(() => Math.max(0, line.families.findIndex((f) => f.slug === slug)));
  const family: CheckinFamily = line.families[familyIdx];
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  // Honor ?modelo=<variant-id> so links from the catalog/compare pages open on the clicked variant, not always the first one.
  useEffect(() => {
    const modelo = new URLSearchParams(window.location.search).get("modelo");
    line.families.forEach((f, k) => {
      const idx = f.variants.findIndex((v) => v.id === modelo);
      if (idx >= 0) { setFamilyIdx(k); setActiveVariantIdx(idx); }
    });
  }, [line]);
  const pick = (f: number, i: number) => {
    setFamilyIdx(f);
    setActiveVariantIdx(i);
    setActiveColorIdx((c) => Math.min(c, Math.max(0, (line.families[f].colors?.length ?? 1) - 1)));
  };
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [payTab, setPayTab] = useState<"dinheiro" | "financiar">("financiar");
  const [fichaTecnicaOpen, setFichaTecnicaOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("produto");
  const [hoverSection, setHoverSection] = useState<string | null>(null);

  // Unified slide state — shared across Produto + Cores, never resets on variant/color change
  const [slideIdx, setSlideIdx] = useState(0);
  const [imageHovered, setImageHovered] = useState(false);
  // Freeze display while mouse is over the left-panel image (prevents section-row hover-leave from snapping back to activeSection).
  // lastRowHoverRef tracks the last explicitly hovered section row. prevActiveSectionRef resets it when the scroll-spy advances,
  // so wheel-scrolling from the left panel correctly follows activeSection even with imageHovered = true.
  const lastRowHoverRef = useRef<string | null>(null);
  const prevActiveSectionRef = useRef<string>(activeSection);
  if (prevActiveSectionRef.current !== activeSection) {
    prevActiveSectionRef.current = activeSection;
    lastRowHoverRef.current = null;
  }
  if (hoverSection !== null) lastRowHoverRef.current = hoverSection;
  const displaySection = imageHovered && lastRowHoverRef.current !== null
    ? lastRowHoverRef.current
    : hoverSection ?? activeSection;
  const filterScene = displaySection === "filtros" || displaySection === "garantias";


  // Form state
  const [fv, setFv] = useState<Record<string, string>>({ cep: "", nome: "", email: "", email2: "", tel: "", zipDelivery: "", zipBilling: "" });
  const [ft, setFt] = useState<Record<string, boolean>>({});
  const [freteResult, setFreteResult] = useState<
    null | { state: "loading" } | { state: "ok"; city: string; uf: string } | { state: "err"; message: string }
  >(null);

  const setField = (key: string, value: string) => setFv(v => ({ ...v, [key]: value }));
  const touchField = (key: string) => setFt(t => ({ ...t, [key]: true }));

  const fieldError = (key: string): string => {
    if (!ft[key]) return "";
    const val = fv[key] ?? "";
    switch (key) {
      case "cep":    return /^\d{5}-\d{3}$/.test(val) ? "" : "CEP inválido — formato esperado: 00000-000";
      case "nome":   return val.trim().split(/\s+/).length >= 2 ? "" : lb.errNome;
      case "email":  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "" : lb.errEmail;
      case "email2": return val === fv.email ? "" : lb.errEmail2;
      case "tel":    return val.replace(/\D/g, "").length >= 8 ? "" : lb.errTel;
      default: return "";
    }
  };

  const handleCEPChange = (raw: string) => {
    const d = raw.replace(/\D/g, "").slice(0, 8);
    setField("cep", d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d);
    setFreteResult(null);
  };

  const handleCalcularFrete = async () => {
    const digits = fv.cep.replace(/\D/g, "");
    if (digits.length !== 8) { touchField("cep"); return; }
    setFreteResult({ state: "loading" });
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data.erro) {
        setFreteResult({ state: "err", message: lb.cepNaoEncontrado });
      } else {
        setFreteResult({ state: "ok", city: data.localidade ?? "", uf: data.uf ?? "" });
      }
    } catch {
      setFreteResult({ state: "err", message: lb.erroCep });
    }
  };

  const lang = useLang() as Lang;
  const lb = LABELS[lang];

  const activeVariant = family.variants[activeVariantIdx];
  // Active image set: variant's slides for selected color, fallback to single hero img
  const colorOptions = family.colors ?? ESSENTIALS_COLORS;
  const activeColorImages = activeVariant.slides?.[activeColorIdx] ?? [];
  const images = activeColorImages.length > 0 ? activeColorImages : [activeVariant.img];
  useEffect(() => setSlideIdx(0), [familyIdx, activeVariantIdx]);
  // 3D of the model itself when it has one (Essentials: FIT; TOUCH, PLUS and SMART H2 use the N800 body), else of the family's
  // body (same as the line page), where only the screen changes with the version (Standard, SPARK, SPARK H2)
  const base3d = model3d(`/img/p/${activeVariant.id}.webp`) ? activeVariant.id : family.variants[0].id;
  const m0 = model3d(family.slug === "acquafy-media" ? "/site/acquafy-media-totem.webp" : `/img/p/${base3d}.webp`);
  const suf3d = activeVariant.id.slice(base3d.length);
  const m3 = m0 && { ...m0, screen: m0.screen?.includes("/panel-") ? panelFor(m0.screen, suf3d) : m0.screen && suf3d ? m0.screen.replace(".webp", `${suf3d}.webp`) : m0.screen };

  // Order hand-off: the configured product goes to the order page of the Acquafy Account (/app/pedido), where the
  // customer signs in, enters the address and pays the order fee. Portuguese pages order in BRL, the rest in USD,
  // matching the prices shown here.
  const [payWith, setPayWith] = useState<"gpay" | "card">("card");
  const orderLb = ORDER_LABELS[lang];
  const orderColor = family.colors || !family.isPremium ? colorOptions[activeColorIdx] : undefined;
  const orderSearch = new URLSearchParams({
    product: activeVariant.id,
    mode: payTab === "financiar" ? "lease" : "purchase",
    currency: lang === "pt" || lang === "pt-pt" ? "brl" : "usd",
    // The order page shows the same picture: front view of the chosen colour, else the catalog image.
    image: activeColorImages[0] ?? activeVariant.img,
    ...(payWith === "gpay" ? { pay: "gpay" } : {}),
    ...(orderColor ? { color: getColorName(colorKey(orderColor), "pt", orderColor.name) } : {}),
  }).toString();
  const orderHref = "/app/pedido?" + orderSearch;

  // Step 2 is on this page, below the configuration: it opens under the payment buttons when one of them is pressed
  // (normal links, so they still work in a new tab or without script). While it is on screen the header marks step 2.
  // The bottom bar always shows only what is paid today, with the purchase type; the bar leaves whenever the payment or "place order" buttons are in view.
  const [orderOpen, setOrderOpen] = useState(false);
  const [payVisible, setPayVisible] = useState(false);
  const orderRef = useRef<HTMLDivElement>(null);
  const payTop = useRef(Infinity);
  const goingToOrder = useRef(false);
  const toOrder = (offset = 0) => {
    const box = scrollRef.current, el = orderRef.current;
    if (!box || !el) return;
    const top = box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 60 + offset;
    box.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const onOrderSize = (top: number) => {
    payTop.current = top;
    if (goingToOrder.current) { goingToOrder.current = false; toOrder(); }
    handleScroll();
  };
  const openOrder = (method: "gpay" | "card") => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    setPayWith(method);
    goingToOrder.current = !orderOpen;
    setOrderOpen(true);
    toOrder();
  };
  // header steps ("checkin-go"): 1 goes back to the configuration, 2 opens the order; "#pedido" in the address does the same on arrival
  const goStep = useRef<(n: number) => void>(() => {});
  goStep.current = (n) => {
    if (n === 1) return scrollRef.current?.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    goingToOrder.current = !orderOpen;
    setOrderOpen(true);
    toOrder();
  };
  useEffect(() => {
    const on = (e: Event) => goStep.current((e as CustomEvent<number>).detail);
    window.addEventListener("checkin-go", on);
    const t = location.hash === "#pedido" ? setTimeout(() => goStep.current(2), 600) : undefined;
    return () => { window.removeEventListener("checkin-go", on); clearTimeout(t); };
  }, []);
  // bottom bar: to the payment buttons first; with the form open, to its "place order"
  const closeRef = useRef<HTMLDivElement>(null);
  const barOrder = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (orderOpen && Number.isFinite(payTop.current)) toOrder(payTop.current);
    else closeRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "end" });
  };
  useEffect(() => {
    const el = orderRef.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      window.dispatchEvent(new CustomEvent("checkin-step", { detail: entry.isIntersecting ? 2 : 1 }));
    }, { root: scrollRef.current, rootMargin: "0px 0px -45% 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, [orderOpen]);

  // Stock available now (Tesla's inventory), from the portal on the same origin. Without an answer the page simply
  // shows no availability line. Leases use investor units, so only purchases show it.
  const [stock, setStock] = useState<{ madeToOrderWeeks: number; rows: { product_id: string; color: string; available: boolean; ship_days: number }[] } | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/app/api/stock")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (live && d?.rows) setStock(d); })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);
  const orderColorPt = orderColor ? getColorName(colorKey(orderColor), "pt", orderColor.name) : "";
  const stockRow = stock
    ? stock.rows.find((r) => r.product_id === activeVariant.id && r.color === orderColorPt && r.available) ??
      stock.rows.find((r) => r.product_id === activeVariant.id && r.color === "" && r.available)
    : undefined;
  const availabilityText = stockRow && payTab !== "financiar" ? orderLb.inStock(stockRow.ship_days) : null;
  const orderLabel = payTab === "financiar" ? lb.payLease : lb.payCash; // the button says the payment type chosen in the tabs

  // Shareable design (Tesla's design links): model, colour and payment type live in the URL. The URL is read once on
  // arrival (with ?modelo= above) and only written back after that, so a shared link is never overwritten by defaults.
  const [urlRead, setUrlRead] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cor = params.get("cor");
    const idx = cor ? colorOptions.findIndex((c) => c.slug === cor) : -1;
    if (idx >= 0) setActiveColorIdx(idx);
    if (params.get("pagamento") === "locacao") setPayTab("financiar");
    else if (params.get("pagamento") === "compra") setPayTab("dinheiro");
    setUrlRead(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- read once, on arrival
  }, []);
  useEffect(() => {
    if (!urlRead) return;
    const params = new URLSearchParams(window.location.search);
    params.set("modelo", activeVariant.id);
    const slug = orderColor?.slug;
    if (slug) params.set("cor", slug);
    else params.delete("cor");
    params.set("pagamento", payTab === "financiar" ? "locacao" : "compra");
    window.history.replaceState(window.history.state, "", `/buy/checkin-${family.slug}?${params}`);
  }, [urlRead, family.slug, activeVariant.id, orderColor?.slug, payTab]);

  const specs = SPECS[activeVariant.id] ?? SPECS["neo-fit"]!;
  const accent = "#0b1d4a"; // same look in every line, as in the new site
  const swatchEls = colorOptions.map((color, i) => {
      const isActive = i === activeColorIdx;
      const name = getColorName(colorKey(color), lang, color.name);
      return (
        <button key={color.slug} onClick={() => setActiveColorIdx(i)}
          title={name} aria-label={name}
          className="size-[30px] rounded-full flex items-center justify-center transition-all shrink-0"
          style={{ border: isActive ? `2px solid ${accent}` : "2px solid #dfe7f3", padding: "3px" }}>
          <div className="size-full rounded-full" style={{ background: color.gradient }} />
        </button>
      );
    });

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const { scrollTop, clientHeight } = container;
    const containerTop = container.getBoundingClientRect().top;

    // The filter scene comes in as soon as the filters block reaches the upper half of the panel and stays until the
    // prices (end of the page), when the product comes back.
    const at = (key: string) => (sectionRefs.current[key]?.getBoundingClientRect().top ?? Infinity) - containerTop;
    const form = orderRef.current?.getBoundingClientRect().top ?? Infinity;
    const close = closeRef.current?.getBoundingClientRect();
    setPayVisible(form + payTop.current < containerTop + clientHeight - 120 || (!!close && close.bottom > containerTop + 60 && close.bottom - 60 < containerTop + clientHeight));
    const atEnd = scrollTop + clientHeight >= container.scrollHeight - 4;
    setActiveSection(!atEnd && at("filtros") < clientHeight * 0.5 && at("valores") > clientHeight * 0.5 ? "filtros" : "produto");
  }, []);

  const photoRef = useRef<HTMLDivElement>(null);
  usePanTo(photoRef, scrollRef); // finger over the photo scrolls the panel, like the mouse wheel does
  const handleLeftWheel = useCallback((e: React.WheelEvent) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop += e.deltaY;
  }, []);

  const tabPrice = (variant: { id: string; price: number }, spaced = false) => {
    if (payTab === "financiar") return `${formatPrice(leaseBRL(variant.id), lang)}${spaced ? " " : ""}${lb.perMonth}`;
    return formatPrice(variant.price, lang);
  };

  return (
    <div className="flex flex-col md:flex-row w-full h-[calc(100svh-56px)] overflow-hidden">

      {/* ── LEFT: Sticky image ───────────────────────────────────────────── */}
      <div ref={photoRef} className="shrink-0 h-[260px] md:h-auto md:flex-1 bg-white flex flex-col md:justify-center md:items-center overflow-hidden relative" onWheel={handleLeftWheel}>

        {/* ── FILTROS / GARANTIAS: filter banner (fills full outer container) ── */}
        <div className={`absolute inset-0 transition-opacity duration-500 z-10 ${filterScene ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
          <img
            src={specs.filtragem === "4 Filtros RO / Osmose Reversa"
              ? "/images/checkin/banner-filtros-rof.webp"
              : "/images/checkin/banner-filtros-uff.webp"}
            alt={lb.filtrosBanner}
            className="w-full h-full object-cover"
          />
        </div>

        {/* ── PRODUTO: 3D (or the photos, for a product without 3D) ── */}
        <div className="absolute inset-0 md:bottom-[92px]" onMouseEnter={() => setImageHovered(true)} onMouseLeave={() => setImageHovered(false)}>
          <Gallery
            lead={m3 && <Product3D swap drag fit="height" fill={1 / 1.2} colour={orderColor ? HEX[orderColor.slug] ?? null : null} model={m3} co2={/spark/i.test(activeVariant.id)} label={activeVariant.name.replace(/^Neo /, "")} fallback={images[0]} alt={activeVariant.name} active={!filterScene} className="h-full w-full" />}
            images={m3 ? images.slice(1) : images}
            name={activeVariant.name}
            slide={slideIdx}
            setSlide={setSlideIdx}
            tall={family.slug === "neo-max" || family.slug === "acquafy-media"}
            hidden={filterScene}
          />
        </div>
      </div>

      {/* ── RIGHT: Scrollable panel ──────────────────────────────────────── */}
      <div className="flex-1 min-h-0 w-full md:flex-none md:w-[400px] xl:w-[440px] flex flex-col border-t md:border-t-0 md:border-l border-[#dfe7f3] bg-[#f6f9fe]">

        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto">
          <div className="px-[20px] md:px-[32px] pt-[36px] pb-[100px] flex flex-col gap-[28px]">

            {/* ── Header ──────────────────────────────────────────────────── */}
            <div className="flex flex-col gap-[4px]">
              <h1 className="font-heavy text-[clamp(26px,2.2vw,32px)] leading-[1.15] tracking-[-0.02em] text-[#0b1d4a]">
                {activeVariant.name}
              </h1>
            </div>

            {/* ── Payment tabs ────────────────────────────────────────────── */}
            <div className="sticky top-0 z-20 -mx-[20px] md:-mx-[32px] -my-[8px] px-[20px] md:px-[32px] flex bg-[#f6f9fe] shadow-[inset_0_-1px_0_#dfe7f3]">
              {([
                ["financiar", lb.payLease],
                ["dinheiro", lb.payCash],
              ] as const).map(([tab, label]) => (
                <button key={tab} type="button" aria-pressed={payTab === tab} onClick={() => setPayTab(tab)}
                  className={`flex-1 border-b-2 py-[12px] font-heavy text-[14px] transition-colors ${payTab === tab ? "border-[#0b1d4a] text-[#0b1d4a]" : "border-transparent text-[#6b7591] hover:text-[#0b1d4a]"}`}
                >
                  {label}
                </button>
              ))}
              {/* FINANCIAR — standby */}
              <div aria-disabled="true" className="flex-1 py-[12px] flex items-center justify-center">
                <span className="font-heavy text-[14px] text-[#b3bccf]">
                  {lb.payFinance}
                </span>
              </div>
            </div>

            {/* ── Variant selector ────────────────────────────────────────── */}
            <div className="flex flex-col gap-[8px]"
              ref={(el) => { sectionRefs.current["produto"] = el; }}
              onMouseEnter={() => setHoverSection("produto")}
              onMouseLeave={() => setHoverSection(null)}>
              {!line.flat && line.families.length > 1 && (
                <div className="mb-[8px] grid gap-[8px]" style={{ gridTemplateColumns: `repeat(${line.families.length}, minmax(0, 1fr))` }}>
                  {line.families.map((f, k) => (
                    <button key={f.slug} type="button" aria-pressed={k === familyIdx} onClick={() => pick(k, Math.min(activeVariantIdx, f.variants.length - 1))}
                      className={`whitespace-nowrap rounded-[12px] border-[1.5px] px-[4px] py-[12px] text-center font-heavy text-[14px] text-[#0b1d4a] transition-colors ${k === familyIdx ? "border-[#0b1d4a] bg-[#eef4fd]" : "border-[#dfe7f3] bg-white hover:border-[#0b1d4a]/40"}`}>
                      {f.title}
                    </button>
                  ))}
                </div>
              )}
              {(line.flat ? line.families.map((f, k) => ({ f, k })) : [{ f: family, k: familyIdx }]).flatMap(({ f, k }) => f.variants.map((variant, i) => {
                const isActive = k === familyIdx && i === activeVariantIdx;
                const displayPrice = tabPrice(variant);
                return (
                  <button key={variant.id} onClick={() => pick(k, i)}
                    className="flex items-center justify-between gap-[10px] px-[14px] py-[12px] rounded-[12px] text-left transition-all"
                    style={{
                      background: isActive ? "#eef4fd" : "#ffffff",
                      border: `1.5px solid ${isActive ? accent : "#dfe7f3"}`,
                    }}
                  >
                    <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                      <span className="font-heavy text-[14px]"
                        style={{ color: isActive ? accent : "#0b1d4a" }}>
                        {variant.name}
                      </span>
                    </div>
                    <span className="font-heavy text-[14px] shrink-0 text-right"
                      style={{ color: "#0b1d4a" }}>
                      {displayPrice}
                    </span>
                  </button>
                );
              }))}
              {/* Financing note */}
              {payTab === "financiar" && (
                <p className="font-sans text-[14px] text-[#6b7591] px-[2px]">
                  {lb.finNote}
                </p>
              )}
            </div>

            {/* ── Ficha Técnica ────────────────────────────────────────────── */}
            <div className="border border-[#dfe7f3] rounded-[16px] overflow-hidden bg-white grid grid-cols-[fit-content(45%)_1fr]">
              {/* Header */}
              <div className="col-span-2 px-[14px] py-[12px] border-b border-[#dfe7f3]" style={{ background: "#eef4fd" }}>
                <p className="font-heavy text-[14px] text-[#0b1d4a] text-center">
                  {lb.fichaTecnica}
                </p>
              </div>
              {/* Always visible — 8 rows */}
              <SpecRow label={lb.formato}    value={translateSpecValue(specs.formato, lang)}      isPremium={family.isPremium} />
              <SpecRow label={lb.dimensoes} value={`${localizeNum(specs.dimAltura, lang)} × ${localizeNum(specs.dimLargura, lang)} × ${localizeNum(specs.dimProfundidade, lang)}cm`} isPremium={family.isPremium} />
              <SpecRow label={lb.tanque}     value={specs.tanque}    isPremium={family.isPremium} />
              <SpecRow label={lb.filtragem}  value={translateSpecValue(specs.filtragem, lang)} isPremium={family.isPremium} />
              <SpecRow label={lb.temperaturas} value={translateSpecValue(specs.temperaturas, lang)} isPremium={family.isPremium} />
              <SpecRow label={lb.gasLabel}   value={specs.gas}   isBool isPremium={family.isPremium} />
              <SpecRow label={lb.h2Label}    value={specs.h2}    isBool isPremium={family.isPremium} />
              {/* Collapsible rows */}
              {fichaTecnicaOpen && (
                <>
                  {specs.dimMoldura !== null && (
                    <SpecRow label={lb.dimMoldura} value={fmtCm2(specs.dimMoldura, lang)} isPremium={family.isPremium} />
                  )}
                  <SpecRow label={lb.painel}   value={specs.painel}    isPremium={family.isPremium} />
                  <SpecRow label={lb.app}      value={specs.app}  isBool isPremium={family.isPremium} />
                  <SpecRow label={lb.aiIot}    value={specs.iot}  isBool isPremium={family.isPremium} />
                  <SpecRow label={lb.wifi}     value={specs.wifi} isBool isPremium={family.isPremium} />
                  <SpecRow label="UV LED"      value={specs.uv}   isBool isPremium={family.isPremium} />
                  <SpecRow label="Compressor Inverter" value={HAS_COMPRESSOR.has(activeVariant.id)} isBool isPremium={family.isPremium} />
                  <SpecRow label={lb.material} value={translateSpecValue(specs.material, lang)}  isPremium={family.isPremium} />
                  {activeVariant.id === "acquafy-media" && (
                    <>
                      <SpecRow label={translateSpecValue("Tanque de Água Natural", lang)}  value="10.000ml"                                                         isPremium={family.isPremium} />
                      <SpecRow label={translateSpecValue("Sensores de Proximidade", lang)} value={translateSpecValue("2 (copos e garrafas)", lang)}               isPremium={family.isPremium} />
                      <SpecRow label={lb.computador}                                       value={translateSpecValue("Ultra Rápido com Gestão de Mídia", lang)}   isPremium={family.isPremium} />
                      <SpecRow label={translateSpecValue("Plataforma de Mídia", lang)}     value={translateSpecValue("Digital + Receita Recorrente", lang)}        isPremium={family.isPremium} />
                    </>
                  )}
                </>
              )}
              {/* Toggle */}
              <button onClick={() => setFichaTecnicaOpen((v) => !v)}
                className="col-span-2 w-full flex items-center justify-between px-[14px] py-[14px] border-t border-[#dfe7f3] bg-[#f6f9fe] hover:bg-[#eef4fd] transition-colors">
                <span className="font-heavy text-[14px]" style={{ color: accent }}>
                  {fichaTecnicaOpen ? lb.ocultarFuncionalidades : lb.demaisFuncionalidades}
                </span>
                <svg width="14" height="8" viewBox="0 0 14 8" fill="none"
                  className={`transition-transform duration-200 ${fichaTecnicaOpen ? "rotate-180" : ""}`}>
                  <path d="M1 1L7 7L13 1" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* ── Cores — Essentials only ─────────────────────────────────── */}
            {!family.isPremium && (
              <>
                <Sep />
                <div className="flex flex-col gap-[16px] items-center"
                  ref={(el) => { sectionRefs.current["cores"] = el; }}
                  onMouseEnter={() => setHoverSection("cores")}
                  onMouseLeave={() => setHoverSection(null)}>
                  <div className="flex flex-col gap-[4px] items-center">
                    <p className="font-sans text-[14px] text-[#6b7591]">{lb.coresLabel}</p>
                    <p className="font-heavy text-[18px] text-[#0b1d4a] text-center">
                      {getColorName(colorKey(colorOptions[activeColorIdx]), lang, colorOptions[activeColorIdx]?.name ?? "")}
                    </p>
                  </div>
                  <div className="flex gap-[10px] items-center justify-center flex-wrap">
                    {colorOptions.map((color, i) => {
                      const isActive = i === activeColorIdx;
                      return (
                        <button key={i} onClick={() => setActiveColorIdx(i)}
                          title={color.name}
                          className="size-[56px] rounded-full flex items-center justify-center transition-all shrink-0"
                          style={{
                            border: isActive ? `2px solid ${accent}` : "2px solid #dfe7f3",
                            padding: "5px",
                          }}>
                          <div className="size-full rounded-full" style={{ background: color.gradient }} />
                        </button>
                      );
                    })}
                  </div>
                  {!activeVariant.slides && (
                    <p className="font-sans text-[14px] text-[#6b7591] text-center">Em breve</p>
                  )}
                </div>
              </>
            )}

            <Sep />

            {/* ── Filtros de Alta Performance ──────────────────────────────── */}
            {(() => {
              const fs = getFilterSet(lang, specs.filtragem.includes("RO"));
              return (
                <div className="flex flex-col gap-[14px]"
                  ref={(el) => { sectionRefs.current["filtros"] = el; }}
                  onMouseEnter={() => setHoverSection("filtros")}
                  onMouseLeave={() => setHoverSection(null)}>
                  <SectionTitle>{lb.filtrosAltaPerformance}</SectionTitle>
                  <p className="font-sans text-[14px] text-[#46506a] leading-[20px] text-center">
                    {fs.description}
                  </p>
                  <ul className="flex flex-col gap-[6px] pl-[4px]">
                    {fs.bullets.map((b, i) => (
                      <li key={i} className="font-sans text-[14px] text-[#6b7591] leading-[20px] flex gap-[6px]">
                        <span className="shrink-0 mt-[3px] size-[5px] rounded-full bg-[#6b7591] inline-block" />
                        <span>
                          <span className="font-heavy text-[#0b1d4a]">{b.bold}</span>
                          {b.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {/* Tabela de Benefícios toggle */}
                  <div className="border border-[#dfe7f3] rounded-[16px] overflow-hidden bg-white">
                    <button onClick={() => setFilterOpen((v) => !v)}
                      className="w-full flex items-center justify-between px-[14px] py-[14px] bg-[#f6f9fe] hover:bg-[#eef4fd] transition-colors">
                      <span className="font-heavy text-[14px] text-[#0b1d4a]">
                        {lb.tabelaBeneficios}
                      </span>
                      <svg width="14" height="8" viewBox="0 0 14 8" fill="none"
                        className={`transition-transform duration-200 shrink-0 ${filterOpen ? "rotate-180" : ""}`}>
                        <path d="M1 1L7 7L13 1" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {filterOpen && (
                      <>
                        {fs.filters.map((f, i) => (
                          <div key={i} className="flex flex-col gap-[6px] px-[14px] py-[14px] border-t border-[#dfe7f3] bg-white">
                            <p className="font-heavy text-[14px] text-[#0b1d4a]">{f.title}</p>
                            <p className="font-sans text-[14px] text-[#6b7591] leading-[20px]">{f.desc}</p>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

            <Sep />

            {/* ── Garantias ───────────────────────────────────────────────── */}
            <div className="flex flex-col gap-[16px]"
              ref={(el) => { sectionRefs.current["garantias"] = el; }}
              onMouseEnter={() => setHoverSection("garantias")}
              onMouseLeave={() => setHoverSection(null)}>
              <SectionTitle>{lb.garantias}</SectionTitle>
              <div className="border border-[#dfe7f3] rounded-[16px] overflow-hidden bg-white">
                <div className="flex gap-[12px] items-start p-[16px] border-b border-[#dfe7f3]">
                  <div className="w-[36px] h-[36px] rounded-[10px] flex items-center justify-center shrink-0"
                    style={{ background: "#eef4fd" }}>
                    <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
                      <path d="M9 1L1 4.5V9.5C1 14.1 4.5 18.3 9 19.5C13.5 18.3 17 14.1 17 9.5V4.5L9 1Z"
                        stroke="#0b1d4a" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    <p className="font-heavy text-[14px] text-[#0b1d4a]">
                      {lb.garantiaTitulo}
                    </p>
                    <p className="font-sans text-[14px] text-[#6b7591] leading-[20px]">
                      {lb.garantiaDesc}
                    </p>
                  </div>
                </div>
                <div className="flex gap-[12px] items-start p-[16px]">
                  <div className="w-[36px] h-[36px] rounded-[10px] flex items-center justify-center shrink-0"
                    style={{ background: "#eef4fd" }}>
                    <svg width="20" height="18" viewBox="0 0 20 18" fill="none">
                      <path d="M10 1C10 1 3 5 3 10.5C3 14 6.1 17 10 17C13.9 17 17 14 17 10.5C17 5 10 1 10 1Z"
                        stroke="#0b1d4a" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M7 10.5L9 12.5L13 8.5" stroke="#0b1d4a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    <p className="font-heavy text-[14px] text-[#0b1d4a]">
                      {lb.filtroVidaTitulo}
                    </p>
                    <p className="font-sans text-[14px] text-[#6b7591] leading-[20px]">
                      {lb.filtroVidaDesc}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden"
              ref={(el) => { sectionRefs.current["cep"] = el; }}
              onMouseEnter={() => setHoverSection("cep")}
              onMouseLeave={() => setHoverSection(null)}>
              <SectionTitle>{lb.cepTitle}</SectionTitle>
              <div className="flex flex-col gap-[6px]">
                <div className="flex gap-[8px]">
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="00000-000"
                    maxLength={9}
                    value={fv.cep}
                    onChange={(e) => handleCEPChange(e.target.value)}
                    onBlur={() => touchField("cep")}
                    className={`flex-1 h-[44px] px-[14px] rounded-[10px] bg-[#f6f9fe] font-sans text-[14px] text-[#0b1d4a] placeholder:text-[#6b7591] outline-none border transition-colors ${fieldError("cep") ? "border-[#ef4444]" : "border-[#dfe7f3] focus:border-[#0233c3]"}`}
                  />
                  <button
                    onClick={handleCalcularFrete}
                    disabled={freteResult?.state === "loading"}
                    className="h-[44px] px-[20px] rounded-[10px] font-heavy text-[14px] text-white shrink-0 transition-opacity hover:opacity-90 disabled:opacity-60 flex items-center gap-[6px]"
                    style={{ background: "#0233c3" }}>
                    {freteResult?.state === "loading" && (
                      <span className="size-[13px] border-2 border-white border-t-transparent rounded-full animate-spin" />
                    )}
                    {lb.calcular}
                  </button>
                </div>
                {fieldError("cep") && (
                  <p className="font-sans text-[14px] text-[#ef4444] flex items-center gap-[4px]">
                    <span>⚠</span> {fieldError("cep")}
                  </p>
                )}
                {freteResult?.state === "ok" && (
                  <div className="flex flex-col gap-[4px] pt-[2px]">
                    <p className="font-sans text-[14px] text-[#6b7591]">
                      {freteResult.city}, {freteResult.uf}
                    </p>
                    <p className="font-heavy text-[14px] flex items-center gap-[5px]" style={{ color: "#16a34a" }}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <circle cx="7" cy="7" r="6.5" stroke="#16a34a" strokeWidth="1"/>
                        <path d="M4 7l2.5 2.5L10 4.5" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {lb.freteGratis}
                    </p>
                  </div>
                )}
                {freteResult?.state === "err" && (
                  <p className="font-sans text-[14px] text-[#ef4444] flex items-center gap-[4px]">
                    <span>⚠</span> {freteResult.message}
                  </p>
                )}
              </div>
            </div>

            <Sep />

            {/* ── Availability, prices, what is due today, terms and payment buttons (Tesla) ── */}
            <div className="flex flex-col gap-[12px]"
              ref={(el) => { sectionRefs.current["valores"] = el; }}
              onMouseEnter={() => setHoverSection("produto")}
              onMouseLeave={() => setHoverSection(null)}>
              <p className="font-heavy text-[20px] leading-snug text-[#0b1d4a]">
                {availabilityText ?? lb.disponivelEm}
              </p>
              {([
                [payTab === "financiar" ? lb.parcelaTitle : lb.totalLabel, payTab === "financiar" ? lb.parcelaDesc : null, tabPrice(activeVariant)],
                [lb.dueTodayTitle, lb.taxaPedidoDesc, formatPrice(ORDER_FEE_BRL, lang)],
              ] as const).map(([title, desc, value]) => (
                <div key={title} className="flex items-start justify-between gap-[12px] pt-[8px]">
                  <div className="flex flex-col gap-[3px] min-w-0">
                    <p className="font-heavy text-[18px] leading-snug text-[#0b1d4a]">{title}</p>
                    {desc && <p className="font-sans text-[14px] text-[#6b7591]">{desc}</p>}
                  </div>
                  <span className="font-heavy text-[18px] leading-snug text-[#0b1d4a] shrink-0 whitespace-nowrap">{value}</span>
                </div>
              ))}
              <p className="pt-[8px] font-sans text-[14px] leading-[21px] text-[#46506a]">
                {orderLb.agree[0]}
                <a href="/termos-de-uso" target="_blank" className="text-[#0b1d4a] underline underline-offset-2 hover:text-[#0233c3]">{orderLb.agree[1]}</a>
                {orderLb.agree[2]}
                <a href="/politicas-privacidade" target="_blank" className="text-[#0b1d4a] underline underline-offset-2 hover:text-[#0233c3]">{orderLb.agree[3]}</a>
                {orderLb.agree[4]}
              </p>
              <details className="font-sans text-[14px] leading-[21px] text-[#46506a]">
                <summary className="w-fit cursor-pointer list-none text-[#0b1d4a] underline underline-offset-2 hover:text-[#0233c3] [&::-webkit-details-marker]:hidden">{orderLb.more}</summary>
                <p className="pt-[8px]">{payTab === "financiar" ? orderLb.lease : orderLb.purchase}</p>
              </details>
              <div ref={closeRef} className="flex flex-col gap-[12px] pt-[8px] pb-[4px]">
                <a href={orderHref} onClick={openOrder("gpay")} aria-label={`${orderLb.gpay} Google Pay`}
                  className="flex h-[48px] items-center justify-center gap-[8px] rounded-[10px] bg-black font-heavy text-[15px] text-white transition-opacity hover:opacity-85">
                  {orderLb.gpay}
                  <span className="flex items-center gap-[4px]"><GoogleG /> Pay</span>
                </a>
                <a href={orderHref} onClick={openOrder("card")}
                  className="flex h-[48px] items-center justify-center rounded-[10px] bg-[#0233c3] font-heavy text-[15px] text-white transition-colors hover:bg-[#002ba8]">
                  {orderLb.card}
                </a>
              </div>
            </div>

            {/* ── Step 2 (order): account, address and today's payment, right below the configuration (Tesla) ── */}
            <div ref={orderRef}
              onMouseEnter={() => setHoverSection("produto")}
              onMouseLeave={() => setHoverSection(null)}>
              {orderOpen && <OrderStep search={orderSearch} title={orderLb.title} failed={orderLb.failed} open={orderLb.open} onSize={onOrderSize} />}
            </div>

            <div className="h-[12px]" />
          </div>
        </div>

      </div>

      {/* ── Full-width fixed sticky bar ──────────────────────────────────── */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 border-t border-[#dfe7f3] bg-white flex items-stretch transition-transform duration-300 ${
          payVisible ? "translate-y-full" : "translate-y-0"
        }`}
      >
        {/* Left: fills the image panel area */}
        {/* On phones only the price and the button fit; name, specs and swatches are in the panel above. */}
        <div className="hidden md:flex flex-1 items-center gap-[12px] md:gap-[28px] flex-nowrap min-w-0 px-[24px] md:px-[48px] py-[20px]">
          <div className="flex flex-col gap-[5px] min-w-0 flex-1 justify-center">
            <span
              className="font-heavy text-[20px] leading-tight truncate text-[#0b1d4a]"
            >
              {activeVariant.name}
            </span>
            <span className="font-sans text-[14px] text-[#6b7591] leading-snug block truncate">
              {[
                getColorName(colorKey(colorOptions[activeColorIdx]), lang, colorOptions[activeColorIdx]?.name ?? ""),
                specs.filtragem.includes("UF") ? UF_LABEL[lang] : RO_LABEL[lang],
                specs.gas ? lb.gasLabel : null,
                specs.h2 ? lb.h2Label : null,
                specs.painel !== "—" ? specs.painel : null,
              ].filter(Boolean).join(" · ")}
            </span>
          </div>
          {!family.isPremium && (
            <div className="hidden min-[1200px]:flex gap-[8px] items-center shrink-0">
              {swatchEls}
            </div>
          )}
        </div>
        {/* Right: same width as the sidebar panel */}
        <div className="w-full md:w-[400px] xl:w-[440px] shrink-0 px-[24px] py-[16px] md:py-[20px] flex items-center gap-[16px]">
          <div className="flex-1 flex flex-col gap-[4px] min-w-0">
            <span
              className="font-heavy text-[20px] leading-none text-[#0b1d4a]"
            >
              {formatPrice(ORDER_FEE_BRL, lang)}
            </span>
            <span className="font-sans text-[14px] text-[#6b7591] leading-[18px]">
              {lb.dueTodayTitle} · {orderLabel}
            </span>
          </div>
          <a
            href={orderHref}
            onClick={barOrder}
            className="h-[48px] min-w-[160px] justify-center px-[16px] rounded-[10px] bg-[#0233c3] hover:bg-[#002ba8] font-heavy text-[14px] text-white shrink-0 transition-colors flex items-center gap-[8px]"
          >
            {PLACE_ORDER[lang]}
          </a>
        </div>
      </div>
    </div>
  );
}
