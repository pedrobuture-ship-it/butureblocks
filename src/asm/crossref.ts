// Lê o assembly que o GCC gera (`gcc -S -masm=intel -g`) e liga cada instrução à linha de C que a produziu.

export interface AsmEntry {
  kind: "label" | "ins" | "data" | "section";
  text: string;
  /** Linha do C (1-based) responsável por esta instrução; null quando não há. */
  cline: number | null;
}

export interface AsmBlock {
  /** Linha do C; null para rótulos, dados e cabeçalhos de função */
  cline: number | null;
  entries: AsmEntry[];
}

const INTERNAL_LABEL = /^\.(?:Ltext|Letext|LFB|LFE|Ldebug|LVL|LBB|LBE|Ltmp|Lframe|LASF|LLST|LVUS|LDL|LEHB|LEHE)\d*/;
const DATA_DIRECTIVE = /^\.(?:string|ascii|asciz|long|quad|zero|byte|word|value|double|float|align|p2align|comm|local)\b/;

const unquote = (s: string): string => s.replace(/"([A-Za-z_.$][\w.$@]*)"/g, "$1");

/** `programTag`: nome do arquivo do programa quando ele não vem da entrada padrão (Python usa "<python>"). */
export function parseGccAsm(raw: string, programTag?: string): AsmEntry[] {
  const out: AsmEntry[] = [];
  const cFiles = new Set<string>();
  let cline: number | null = null;
  let inDebug = false;
  for (const line0 of raw.split("\n")) {
    const line = line0.replace(/\s+$/, "");
    const t = line.trim();
    if (!t) continue;
    const fm = /^\.file\s+(\d+)\s+"([^"]*)"(?:\s+"([^"]*)")?/.exec(t);
    if (fm) {
      // arquivo do próprio programa: o que veio da entrada padrão (`<stdin>`)
      const names = ["<stdin>", ...(programTag ? [programTag] : [])];
      if (names.includes(fm[3] ?? fm[2] ?? "") || names.includes(fm[2] ?? "")) cFiles.add(fm[1] ?? "");
      continue;
    }
    const lm = /^\.loc\s+(\d+)\s+(\d+)/.exec(t);
    if (lm) {
      cline = cFiles.has(lm[1] ?? "") ? Number(lm[2]) : null;
      continue;
    }
    if (/^\.section\s+\.?debug/.test(t) || /^\.section\s+\.note/.test(t)) {
      inDebug = true;
      continue;
    }
    if (inDebug) {
      if (/^\.(text|data|bss)\b/.test(t) || /^\.section\s+(?!\.?debug|\.note)/.test(t)) inDebug = false;
      else continue;
    }
    const lab = /^(\.?[A-Za-z_$"][\w.$"@]*):$/.exec(t);
    if (lab) {
      const name = unquote(lab[1] ?? "");
      if (INTERNAL_LABEL.test(name)) continue;
      out.push({ kind: "label", text: `${name}:`, cline: null });
      continue;
    }
    if (/^\.(text|data|bss)\b/.test(t) || /^\.section\b/.test(t)) {
      out.push({ kind: "section", text: unquote(t.replace(/,\s*"?a[a-zA-Z]*"?(?:,\s*@\w+)?(?:,\s*\d+)?$/, "")), cline: null });
      continue;
    }
    if (t.startsWith(".")) {
      if (DATA_DIRECTIVE.test(t) && !/^\.(?:align|p2align|local|comm)\b/.test(t)) out.push({ kind: "data", text: /^\.(string|ascii|asciz)\b/.test(t) ? t : unquote(t), cline: null });
      continue; // .cfi, .size, .type, .globl, .intel_syntax, .ident…
    }
    out.push({ kind: "ins", text: unquote(t.replace(/\s+/g, " ")), cline });
  }
  // dados antes de qualquer função e seções repetidas sem conteúdo não ajudam: tira seções vazias
  return out.filter((e, i) => !(e.kind === "section" && (out[i + 1]?.kind === "section" || i === out.length - 1)));
}

/** Agrupa instruções vizinhas da mesma linha de C. */
export function groupByLine(entries: AsmEntry[]): AsmBlock[] {
  const blocks: AsmBlock[] = [];
  for (const e of entries) {
    const last = blocks[blocks.length - 1];
    if (e.kind === "ins" && last && last.cline === e.cline) last.entries.push(e);
    else if (e.kind === "ins") blocks.push({ cline: e.cline, entries: [e] });
    else if (last && last.cline === null && last.entries[0]?.kind !== "ins") last.entries.push(e);
    else blocks.push({ cline: null, entries: [e] });
  }
  return blocks;
}

/** Assembly pronto para o modo ASM: sem ruído, com a linha de C acima de cada trecho (como comentário). */
export function toAsmSource(entries: AsmEntry[], cSource: string): string {
  const cLines = cSource.split("\n");
  const out: string[] = [];
  let lastC: number | null | undefined;
  let hasMain = false;
  for (const e of entries) {
    if (e.kind === "label") {
      out.push(e.text);
      if (e.text === "main:") hasMain = true;
      lastC = undefined;
    } else if (e.kind === "section") out.push(e.text.startsWith(".") ? `    ${e.text}` : e.text);
    else if (e.kind === "data") out.push(`    ${e.text}`);
    else {
      if (e.cline !== lastC && e.cline) {
        const src = (cLines[e.cline - 1] ?? "").trim();
        if (src) out.push(`    # ${src}`);
      }
      lastC = e.cline;
      out.push(`    ${e.text}`);
    }
  }
  const head = hasMain ? "    .globl main\n" : "";
  return `${head}${out.join("\n")}\n`;
}
