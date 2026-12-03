// Números de engenharia: "2,2k", "100u", "4k7", "12 V", "700 mV" ↔ valores e texto.
const PREFIX: Record<string, number> = { f: 1e-15, p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, "μ": 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9, T: 1e12 };
const UNITS = ["Ω", "ohm", "ohms", "Hz", "V", "A", "W", "F", "H", "s", "S", "dB", "°"];

/** Lê um número com prefixo de engenharia e, se houver, a unidade. "2,2k" → 2200; "4k7" → 4700; "1e-3" → 0,001; "meg" = mega. */
export function parseNum(src: string): number | null {
  return parseQuantity(src)?.value ?? null;
}

export interface Quantity {
  value: number;
  /** a unidade escrita depois do número ("V", "kΩ" → "Ω"), se houver */
  unit: string;
}

export function parseQuantity(src: string): Quantity | null {
  let s = src.trim().replace(/\s+/g, " ").replace(/,/g, ".");
  if (s === "") return null;
  let m = /^([+-]?)(\d+)([pnuµμmkKMGTf])(\d+)\s*([A-Za-zΩ°]*)$/.exec(s); // 4k7
  if (m) {
    const v = Number(`${m[2]}.${m[4]}`) * (PREFIX[m[3] as string] as number);
    return { value: m[1] === "-" ? -v : v, unit: normUnit(m[5] ?? "") };
  }
  s = s.replace(/^([+-]?[0-9.]+(?:e[+-]?\d+)?)\s*meg/i, "$1M");
  m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/.exec(s);
  if (!m) return null;
  let value = Number(m[1]);
  if (!Number.isFinite(value)) return null;
  let rest = m[2] as string;
  if (rest !== "") {
    const p0 = rest[0] as string;
    const afterP = rest.slice(1);
    if (p0 in PREFIX && (afterP === "" || UNITS.some((u) => afterP === u))) {
      // "mV" é mili + V; mas "m" sozinho também é mili; "Hz", "H" não são prefixo
      value *= PREFIX[p0] as number;
      rest = afterP;
    } else if (!UNITS.includes(rest) && !/^[A-Za-zΩ°]+$/.test(rest)) return null;
  }
  return { value, unit: normUnit(rest) };
}

const normUnit = (u: string): string => (u === "ohm" || u === "ohms" || u === "OHM" ? "Ω" : u);

const PRE = [
  [1e12, "T"],
  [1e9, "G"],
  [1e6, "M"],
  [1e3, "k"],
  [1, ""],
  [1e-3, "m"],
  [1e-6, "µ"],
  [1e-9, "n"],
  [1e-12, "p"],
] as const;

/** Notação de engenharia com dígitos significativos: 0.005136 → "5,136 m". */
export function fmtEng(x: number, digits = 4, comma = true): string {
  if (!Number.isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "NaN";
  if (x === 0) return "0";
  const a = Math.abs(x);
  let pick: readonly [number, string] = PRE[PRE.length - 1] as readonly [number, string];
  for (const p of PRE) {
    if (a >= p[0] * 0.9999999) {
      pick = p;
      break;
    }
  }
  const v = x / pick[0];
  let s = Number(v.toPrecision(digits)).toString();
  if (/e/.test(s)) s = v.toPrecision(digits);
  if (comma) s = s.replace(".", ",");
  return pick[1] ? `${s} ${pick[1]}` : s;
}

/** Valor com unidade: fmtUnit(0.005136, "A") → "5,136 mA". */
export function fmtUnit(x: number, unit: string, digits = 4, comma = true): string {
  if (unit === "" || unit === "dB" || unit === "°") return `${fmtEng(x, digits, comma)}${unit ? ` ${unit}` : ""}`;
  const s = fmtEng(x, digits, comma);
  return /[a-zµ]$/.test(s) ? `${s}${unit}` : `${s} ${unit}`;
}

/** Séries comerciais de resistores. */
export const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];

export function nearestSeries(x: number, series: number[] = E24): number {
  if (x <= 0) return x;
  const dec = Math.floor(Math.log10(x));
  let best = x;
  let bd = Infinity;
  for (const d of [dec - 1, dec, dec + 1]) {
    for (const s of series) {
      const v = s * 10 ** d;
      const e = Math.abs(Math.log(v / x));
      if (e < bd) {
        bd = e;
        best = v;
      }
    }
  }
  return Number(best.toPrecision(3));
}
