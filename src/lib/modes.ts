// Os modos do app: C (compilador), ASM (Assembly Buture, x86-64 em sintaxe Intel) e PY (Python traduzido para C).
import { ASM_TEMPLATES } from "@/asm/templates";
import { PY_TEMPLATES } from "@/py/templates";
import type { Lang } from "./i18n";
import { TEMPLATES } from "./templates";

export type CodeMode = "c" | "asm" | "py";

export const modeOfName = (name: string): CodeMode => (/\.(s|asm)$/i.test(name) ? "asm" : /\.py$/i.test(name) ? "py" : "c");
export const extOf = (mode: CodeMode): string => (mode === "asm" ? "s" : mode === "py" ? "py" : "c");
export const isSourceName = (name: string, mode?: CodeMode): boolean =>
  mode === "asm" ? /\.(s|asm)$/i.test(name) : mode === "py" ? /\.py$/i.test(name) : mode === "c" ? /\.[ch]$/i.test(name) : /\.(c|h|s|asm|py)$/i.test(name);
export const hasSourceExt = (name: string): boolean => isSourceName(name);

export interface TemplateLike {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

export const templatesFor = (mode: CodeMode): TemplateLike[] => (mode === "asm" ? ASM_TEMPLATES : mode === "py" ? PY_TEMPLATES : TEMPLATES);
export const helloCode = (mode: CodeMode, lang: Lang): string => templatesFor(mode)[0]?.code(lang) ?? "";

export const MODE_KEY = "buture.mode";
export function loadMode(): CodeMode {
  try {
    const m = localStorage.getItem(MODE_KEY);
    return m === "asm" || m === "py" ? m : "c";
  } catch {
    return "c";
  }
}
