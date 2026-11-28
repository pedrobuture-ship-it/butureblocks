export type Lazy<T> = T | (() => T);
export const val = <T,>(x: Lazy<T>): T => (typeof x === "function" ? (x as () => T)() : x);

export interface TestCase {
  input: Lazy<string>;
  expected: Lazy<string>;
  /** Limite de tempo em ms (padrão 4000). Usado nos exercícios de desempenho. */
  ms?: number;
}

export const COMPLEXITIES = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(n³)", "O(2ⁿ)"] as const;
export type Complexity = (typeof COMPLEXITIES)[number];

interface Base {
  id: string;
  title: string;
  xp: number;
}

export interface Lesson extends Base {
  kind: "lesson";
  /** Markdown simplificado: parágrafos, `##`, listas com `-`, blocos ```c e `código`. */
  body: string;
}

/** Como um exercício de assembly é montado e testado. */
export interface AsmSpec {
  /** Rótulos que o aluno implementa. O app acrescenta `.globl` por conta própria. */
  fns?: string[];
  /** Declarações extras em C do harness (ex.: ponteiros de função com `sysv_abi`). */
  decls?: string;
  /** Corpo do `main` em C do harness. Chame as funções do aluno com `CALL(nome, a, b, c, d)`. */
  main?: string;
  /** Desafio de tamanho: no máximo N instruções no código do aluno. */
  maxInsns?: number;
}

export interface Program extends Base {
  kind: "program";
  brief: string;
  hint: string;
  starter: string;
  tests: TestCase[];
  /** Código C acrescentado depois do código do aluno (define o `main` que chama as funções dele). */
  harness?: string;
  /** O `main` do aluno é renomeado para `user_main` e o harness decide como chamá-lo. */
  wrapMain?: boolean;
  /** Conta malloc/free e acusa blocos não liberados. */
  leaks?: boolean;
  /** Roda numa pasta própria (exercícios com arquivos). */
  files?: boolean;
  /** Exercício de desempenho: só passa a solução eficiente. */
  perf?: boolean;
  /** Só no modo Assembly: harness em C, funções do aluno e limites. */
  asm?: AsmSpec;
}

export type Question = { q: string; explain: string } & (
  | { type: "choice"; options: string[]; answer: number }
  /** `verify` (opcional): trecho de assembly que deixa a resposta em rax; os testes o executam de verdade. */
  | { type: "num"; answer: number; verify?: string }
  /** `items` na ordem CORRETA; a tela embaralha. */
  | { type: "order"; items: string[] }
);

export interface Quiz extends Base {
  kind: "quiz";
  questions: Question[];
}

export interface Lab extends Base {
  kind: "lab";
  brief: string;
  hint: string;
  starter: string;
  /** Tamanhos de entrada medidos. O programa lê n e imprime a contagem de operações. */
  ns: number[];
  answer: Complexity;
}

export type Item = Lesson | Program | Quiz | Lab;

export interface Module {
  id: string;
  title: string;
  items: Item[];
}

export interface Track {
  id: string;
  title: string;
  blurb: string;
  modules: Module[];
}
