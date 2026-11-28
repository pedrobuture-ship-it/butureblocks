// Os dois modos do app: C (compilador) e ASM (Assembly Buture, x86-64 em sintaxe Intel).
import { ASM_TEMPLATES } from "@/asm/templates";
import type { Lang } from "./i18n";
import { TEMPLATES } from "./templates";

export type CodeMode = "c" | "asm";

export const modeOfName = (name: string): CodeMode => (/\.(s|asm)$/i.test(name) ? "asm" : "c");
export const extOf = (mode: CodeMode): string => (mode === "asm" ? "s" : "c");
export const isSourceName = (name: string, mode?: CodeMode): boolean =>
  mode === "asm" ? /\.(s|asm)$/i.test(name) : mode === "c" ? /\.[ch]$/i.test(name) : /\.(c|h|s|asm)$/i.test(name);
export const hasSourceExt = (name: string): boolean => isSourceName(name);

export interface TemplateLike {
  id: string;
  name: { pt: string; en: string };
  code: (lang: Lang) => string;
}

export const templatesFor = (mode: CodeMode): TemplateLike[] => (mode === "asm" ? ASM_TEMPLATES : TEMPLATES);
export const helloCode = (mode: CodeMode, lang: Lang): string => templatesFor(mode)[0]?.code(lang) ?? "";

export const MODE_KEY = "buture.mode";
export function loadMode(): CodeMode {
  try {
    return localStorage.getItem(MODE_KEY) === "asm" ? "asm" : "c";
  } catch {
    return "c";
  }
}
