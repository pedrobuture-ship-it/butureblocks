// Símbolos de um arquivo (funções em C, rótulos em assembly): alimentam a jump bar e a busca rápida.
import type { CodeMode } from "./modes";

export interface Sym {
  name: string;
  line: number;
}

const NOT_FUNC = new Set(["if", "for", "while", "switch", "return", "else", "do", "sizeof", "typedef", "case", "defined"]);
const C_FUNC = /^[A-Za-z_][\w\s*]*?\b([A-Za-z_]\w*)\s*\([^;]*$/;
const PY_DEF = /^def\s+([A-Za-z_]\w*)\s*\(/;
const ASM_LABEL = /^([A-Za-z_][\w$]*):/;

export function listSymbols(doc: string, mode: CodeMode): Sym[] {
  const out: Sym[] = [];
  const lines = doc.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i] ?? "";
    if (mode === "asm") {
      const m = ASM_LABEL.exec(l);
      if (m?.[1]) out.push({ name: m[1], line: i + 1 });
    } else if (mode === "py") {
      const m = PY_DEF.exec(l);
      if (m?.[1]) out.push({ name: m[1], line: i + 1 });
    } else if (/^[A-Za-z_]/.test(l) && !l.trimEnd().endsWith(";") && !l.startsWith("#")) {
      const m = C_FUNC.exec(l);
      const first = /^\w+/.exec(l)?.[0] ?? "";
      if (m?.[1] && !NOT_FUNC.has(m[1]) && !NOT_FUNC.has(first)) out.push({ name: m[1], line: i + 1 });
    }
  }
  return out;
}

/** O símbolo que contém a linha `line` (a última definição até ela). */
export function symbolAt(doc: string, line: number, mode: CodeMode): Sym | null {
  let best: Sym | null = null;
  for (const s of listSymbols(doc, mode)) {
    if (s.line > line) break;
    best = s;
  }
  return best;
}

/** A palavra sob a coluna `col` (1-based) de uma linha. */
export function wordAt(text: string, col: number): string {
  const re = /[.\w$]+/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (col - 1 >= m.index && col - 1 <= m.index + m[0].length) return m[0];
  }
  return "";
}
