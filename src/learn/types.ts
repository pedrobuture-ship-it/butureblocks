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

export type CircUnit = "V" | "A" | "Ω" | "W" | "Hz" | "F" | "H" | "s" | "S" | "dB" | "°" | "";

/** Uma pergunta numérica de um exercício de análise ("calcule o V_D"). `expr` é calculada no circuito sorteado. */
export interface CircAsk {
  id: string;
  label: string;
  unit: CircUnit;
  expr: string;
  /** erro relativo aceito (padrão 3%) */
  tol?: number;
  /** erro absoluto aceito, para valores perto de zero */
  abs?: number;
}
/** Uma exigência de um projeto: o valor medido no circuito do aluno tem de cair entre `min` e `max` (expressões). */
export interface CircCheck {
  label: string;
  expr: string;
  min?: string;
  max?: string;
}
/**
 * Exercício do modo Circuitos. `analyze`: o circuito vem pronto e o aluno calcula; `design`: o aluno monta o circuito
 * que cumpre as exigências; `fix`: o circuito vem com defeito e o aluno o conserta.
 */
export interface CircuitEx extends Base {
  kind: "circuit";
  type: "analyze" | "design" | "fix";
  brief: string;
  hint: string;
  /** o circuito em texto `.cir`; `{R1}` vira o valor sorteado */
  cir: string;
  /** valores possíveis de cada variável sorteada */
  vars?: Record<string, number[]>;
  asks?: CircAsk[];
  checks?: CircCheck[];
  /** tipos de componente liberados na paleta (projeto) */
  allowed?: string[];
  /** um circuito que cumpre o exercício (projeto e conserto), pronto ou calculado a partir dos valores sorteados; só os testes usam */
  solution?: string | ((v: Record<string, number>) => string);
}

/** Uma regra sobre o texto da resposta: `want` = precisa aparecer (ou não pode aparecer). `re` é uma expressão regular, sem diferenciar maiúsculas. */
export interface SqlRule {
  re: string;
  want: boolean;
  label: string;
}
/** Um teste de comportamento: o comando roda dentro de uma transação que é desfeita; `ok` diz se deve funcionar ou ser recusado. */
export interface SqlProbe {
  sql: string;
  ok: boolean;
  label: string;
}
/**
 * Exercício do modo SQL. `query`: escreva a consulta; `dml`: altere os dados; `ddl`: crie o esquema; `plan`: o plano de execução tem de ter
 * certa forma; `access`: permissões. A resposta é conferida contra a `solution`, rodando as duas no mesmo banco (e numa variante).
 */
export interface SqlEx extends Base {
  kind: "sql";
  type: "query" | "dml" | "ddl" | "plan" | "access";
  db: string;
  brief: string;
  hint: string;
  starter: string;
  solution: string;
  /** os nomes das colunas do resultado também são conferidos */
  names?: boolean;
  /** a ordem das linhas é conferida */
  ordered?: boolean;
  /** consultas rodadas depois do script do aluno e da solução; os resultados têm de ser iguais */
  state?: string[];
  probes?: SqlProbe[];
  rules?: SqlRule[];
  /** só nos exercícios `plan`: o plano de `query` (ou da última instrução do aluno, se faltar) */
  plan?: { query?: string; has?: string[]; not?: string[] };
  /** não repete a conferência na base variante */
  noVariant?: boolean;
  /** a resposta é um modelo `.mer` (convertido em SQL antes de conferir) */
  mer?: boolean;
}

/**
 * Exercício de transações: duas sessões executam os `steps` (`1:begin`, `2:update a=a-30`…) sobre as linhas `init`, e o aluno
 * acompanha passo a passo (podendo trocar o isolamento) e responde às perguntas. `of` calcula a resposta certa pelo modelo (só os testes usam).
 */
export interface TxEx extends Base {
  kind: "tx";
  brief: string;
  hint: string;
  init: Record<string, number>;
  steps: string[];
  iso: ["rc" | "rr" | "ser", "rc" | "rr" | "ser"];
  qs: { q: string; options: string[]; answer: number; explain: string; of?: (r: import("@/sql/tx/model").Result) => number }[];
}

/** Exercício de normalização: a partir dos atributos e das dependências funcionais, o aluno calcula fecho, chaves, forma normal ou a decomposição em 3FN. */
export interface NormEx extends Base {
  kind: "norm";
  brief: string;
  hint: string;
  /** os atributos, como letras: "ABCDE" */
  attrs: string;
  /** as dependências: "A->B; B,C->D" */
  fds: string;
  asks: { id: string; label: string; type: "closure" | "keys" | "nf" | "relations"; of?: string }[];
}

export type Item = Lesson | Program | Quiz | Lab | CircuitEx | SqlEx | TxEx | NormEx;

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
