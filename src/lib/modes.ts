// Os modos do app: C (compilador), ASM (Assembly Buture, x86-64 em sintaxe Intel) e PY (Python traduzido para C).
import { ASM_TEMPLATES } from "@/asm/templates";
import { CIRC_TEMPLATES } from "@/circ/templates";
import { PY_TEMPLATES } from "@/py/templates";
import { SQL_TEMPLATES } from "@/sql/templates";
import type { Lang } from "./i18n";
import { TEMPLATES } from "./templates";

export type CodeMode = "c" | "asm" | "py" | "circ" | "sql";

export const modeOfName = (name: string): CodeMode => (/\.(s|asm)$/i.test(name) ? "asm" : /\.py$/i.test(name) ? "py" : /\.cir$/i.test(name) ? "circ" : /\.(sql|mer)$/i.test(name) ? "sql" : "c");
export const extOf = (mode: CodeMode): string => (mode === "asm" ? "s" : mode === "py" ? "py" : mode === "circ" ? "cir" : mode === "sql" ? "sql" : "c");
export const isSourceName = (name: string, mode?: CodeMode): boolean =>
  mode === "asm" ? /\.(s|asm)$/i.test(name) : mode === "py" ? /\.py$/i.test(name) : mode === "circ" ? /\.cir$/i.test(name) : mode === "sql" ? /\.(sql|mer)$/i.test(name) : mode === "c" ? /\.[ch]$/i.test(name) : /\.(c|h|s|asm|py|cir|sql|mer)$/i.test(name);
export const hasSourceExt = (name: string): boolean => isSourceName(name);

export interface TemplateLike {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

export const templatesFor = (mode: CodeMode): TemplateLike[] => (mode === "asm" ? ASM_TEMPLATES : mode === "py" ? PY_TEMPLATES : mode === "circ" ? CIRC_TEMPLATES : mode === "sql" ? SQL_TEMPLATES : TEMPLATES);
export const helloCode = (mode: CodeMode, lang: Lang): string => templatesFor(mode)[0]?.code(lang) ?? "";

export const MODE_KEY = "buture.mode";
export function loadMode(): CodeMode {
  try {
    const m = localStorage.getItem(MODE_KEY);
    return m === "asm" || m === "py" || m === "circ" || m === "sql" ? m : "c";
  } catch {
    return "c";
  }
}
