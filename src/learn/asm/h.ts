import { prog, type ProgOpts } from "../content/h";
import type { AsmSpec, Program } from "../types";

export { choice, lesson, mod, num, order, quiz } from "../content/h";

/** Esqueleto de um programa inteiro: o aluno escreve o corpo de `main`. */
export const stubMain = (comment: string, data = ""): string =>
  `    .globl main\n${data ? `    .data\n${data}\n` : ""}    .text\nmain:\n    # ${comment}\n\n    xor eax, eax\n    ret\n`;

/** Esqueleto de funções: um rótulo com `ret` para cada nome. */
export const stubFns = (comment: string, ...names: string[]): string =>
  `    .text\n${names.map((n) => `${n}:\n    # ${comment}\n\n    ret\n`).join("\n")}`;

type T = [string, string];

/** Exercício de assembly. `asm` liga o harness em C (funções) e os limites de tamanho. */
export const aprog = (id: string, title: string, xp: number, brief: string, hint: string, starter: string, tests: T[], asm?: AsmSpec, o: ProgOpts = {}): Program => ({
  ...prog(id, title, xp, brief, hint, starter, tests, o),
  asm,
});

/** Harness de função: lê cada linha de teste `a b c d`, chama e imprime o resultado. */
export const callMain = (fn: string, nargs: number, fmt = "%lld\\n"): string => {
  const reads = ["a", "b", "c", "d"].slice(0, nargs).map((v) => `        i64 ${v} = rd();`).join("\n");
  const args = ["a", "b", "c", "d"].map((v, i) => (i < nargs ? v : "0")).join(", ");
  return `    int casos = (int)rd();\n    for (int k = 0; k < casos; k++) {\n${reads}\n        printf("${fmt}", (long long)CALL(${fn}, ${args}));\n    }`;
};
