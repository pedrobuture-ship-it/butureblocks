import type { Program } from "../types";

/** Exercício de Python com `harness`: o código do aluno vem primeiro (as linhas dele ficam como estão) e o harness depois. */
export const pyNeedsCompose = (p: Program): boolean => !!p.harness;

export function composePy(p: Program, user: string): string {
  return `${user.replace(/\s+$/, "")}\n\n${p.harness ?? ""}`;
}
