import { explain, type Friendly } from "./rules";
import type { Lang } from "@/lib/i18n";

export type Severity = "error" | "warning";

export interface Diagnostic {
  file: string;
  line: number;
  col: number;
  severity: Severity;
  message: string;
  flag?: string;
  notes: string[];
  friendly?: Friendly;
}

/** Mais que isso só atrapalha: um erro cascateia em centenas e trava a interface. */
export const MAX_DIAGNOSTICS = 150;

const LINE_RE = /^(.+?):(\d+):(?:(\d+):)?\s+(fatal error|error|warning|note):\s+(.*)$/;
const LINK_RE = /^(?:(.+?):)?(?:(\d+):)?\(?\.text[^)]*\)?:?\s*(?:in function [^:]*:\s*)?(undefined reference to|multiple definition of)\s+[`'"]?(.+?)['"]?$/;
const LINK_ANY = /(undefined reference to|multiple definition of)\s+[`'"]([^`'"]+)['"]/;

/** Interpreta a saída de texto do GCC/Clang. */
export function parseCompilerOutput(stderr: string, lang: Lang = "pt"): Diagnostic[] {
  const out: Diagnostic[] = [];
  let last: Diagnostic | null = null;
  for (const raw of stderr.split(/\r?\n/)) {
    if (out.length >= MAX_DIAGNOSTICS) break;
    const m = LINE_RE.exec(raw);
    if (m) {
      const [, file, line, col, kind, msg] = m;
      if (kind === "note") {
        last?.notes.push(msg ?? "");
        continue;
      }
      let message = msg ?? "";
      let flag: string | undefined;
      const f = /\s*\[(-W[\w=+-]+)\]\s*$/.exec(message);
      if (f) {
        flag = f[1];
        message = message.slice(0, f.index);
      }
      last = {
        file: file ?? "",
        line: Number(line),
        col: Number(col ?? 1),
        severity: kind === "warning" ? "warning" : "error",
        message,
        flag,
        notes: [],
      };
      out.push(last);
      continue;
    }
    const lk = LINK_ANY.exec(raw);
    if (lk) {
      const loc = LINK_RE.exec(raw);
      const verb = lk[1] ?? "undefined reference to";
      const d: Diagnostic = {
        file: loc?.[1] && !loc[1].startsWith("/usr") ? loc[1] : "",
        line: Number(loc?.[2] ?? 0),
        col: 1,
        severity: "error",
        message: `${verb} '${lk[2]}'`,
        notes: [],
      };
      out.push(d);
      last = d;
    }
  }
  // Remove duplicatas exatas (GCC repete avisos às vezes).
  const seen = new Set<string>();
  const uniq = out.filter((d) => {
    const k = `${d.file}:${d.line}:${d.col}:${d.message}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  for (const d of uniq) d.friendly = explain(d, lang);
  return uniq;
}

/** Quantos avisos e erros, para o "nível de ameaça". */
export function summarize(ds: Diagnostic[]): { errors: number; warnings: number } {
  return {
    errors: ds.filter((d) => d.severity === "error").length,
    warnings: ds.filter((d) => d.severity === "warning").length,
  };
}
