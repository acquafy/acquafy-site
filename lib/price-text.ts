// Preço é um bloco só: CIFRA + VALOR + TIPO ("US$ 40/mês", "40 US$/mois", "US$ 40 לחודש") nunca se separa na quebra de
// linha. Os textos continuam escritos com espaço comum; a troca acontece na saída, dentro do T()/useT() (lib/i18n.ts), e vale
// para todos os idiomas. Preço montado fora do T() deve passar por glue().
const NB = "\u00a0"; // espaço que não quebra
const WJ = "\u2060"; // invisível: impede a quebra depois da barra
const CUR = "(?:US\\$|R\\$|[$€£])";
const AMOUNT = "\\d[\\d.,\\u00a0]*";

const RULES: [RegExp, string][] = [
  // milhar com espaço (1 000), só junto de uma cifra
  [new RegExp(`(${CUR}\\s\\d{1,3}) (?=\\d{3}(?!\\d))`, "g"), `$1${NB}`],
  [new RegExp(`(\\d{1,3}) (?=\\d{3}\\s${CUR})`, "g"), `$1${NB}`],
  // cifra antes (US$ 40) e depois (40 US$) do valor
  [new RegExp(`(${CUR}) (?=[\\d{])`, "g"), `$1${NB}`],
  [new RegExp(`(\\d) (?=US\\$(?!\\s?\\d)|€(?!\\s?\\d))`, "g"), `$1${NB}`],
  // tipo depois do valor (/mês, por mês, לחודש)
  [new RegExp(`(${CUR}\\u00a0?${AMOUNT}|${AMOUNT}${CUR}) ?/ ?(?=\\p{L})`, "gu"), `$1/${WJ}`],
  [new RegExp(`(${CUR}\\u00a0?${AMOUNT}) (?=לחודש)`, "gu"), `$1${NB}`],
  // tipo antes do valor (每月 US$ 40, 월 US$ 40)
  [new RegExp(`(每月|월) (?=${CUR})`, "gu"), `$1${NB}`],
];

export function glue(text: string): string {
  if (!/[$€£]/.test(text)) return text;
  return RULES.reduce((s, [from, to]) => s.replace(from, to), text);
}
