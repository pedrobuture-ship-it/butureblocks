// Ajudantes para escrever as trilhas de Python. Cada texto é escrito nos dois idiomas lado a lado
// ([português, inglês]); o inglês vai para o registro `PY_EN`, que o `localize.ts` usa por cima do original.
import type { Complexity, Item, Lab, Lesson, Module, Program, Question, TestCase, Track } from "../types";
import BOOK_EXPECTED from "../../library/expected.json";
import EXPECTED from "./expected.json";

/** [português, inglês] */
export type L2 = [string, string];

/** Para escrever textos sem brigar com o acento grave: `¦` vira "`" (código em linha e blocos de código). */
const bt = (s: string): string => s.replace(/¦/g, "`");
const L = (x: L2): L2 => [bt(x[0]), bt(x[1])];
/** Nos enunciados, `\n` escrito num texto bruto (r`…`) é quebra de linha. */
const para = (x: L2): L2 => [x[0].replace(/\\n/g, "\n"), x[1].replace(/\\n/g, "\n")];
/** Texto bruto: as barras invertidas do Python (como "\n") ficam como estão. */
export const r = String.raw;

interface QTr {
  q: string;
  explain: string;
  options?: string[];
  items?: string[];
}
export interface ItemTr {
  title: string;
  body?: string;
  brief?: string;
  hint?: string;
  c?: string[];
  qs?: QTr[];
  /** exercícios de circuito: rótulos das perguntas e das exigências */
  asks?: string[];
  checks?: string[];
  /** exercícios de SQL: o código inicial em inglês */
  starter?: string;
}
export interface MetaTr {
  title: string;
  blurb: string;
  modules: Record<string, string>;
}

/** Tradução em inglês dos itens de Python, por id. */
export const PY_EN: Record<string, ItemTr> = {};
/** Tradução em inglês dos títulos de trilhas e módulos de Python, por id da trilha. */
export const PY_META: Record<string, MetaTr> = {};

/** Onde começa o comentário (`#`) de uma linha de Python, ignorando o `#` dentro de textos. -1 se não houver. */
export function pyCommentStart(line: string): number {
  let q = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i] as string;
    if (q) {
      if (c === "\\") i++;
      else if (c === q) q = "";
    } else if (c === '"' || c === "'") q = c;
    else if (c === "#") return i;
  }
  return -1;
}

const commentText = (line: string): string => {
  const i = pyCommentStart(line);
  return i < 0 ? "" : line.slice(i + 1).replace(/^ /, "");
};

/** Os comentários (só o texto) de um código Python, na ordem. */
export const commentsOf = (code: string): string[] => code.split("\n").map(commentText).filter((t) => t !== "");

/** Troca, na ordem, os comentários do código inicial pelos traduzidos (só o texto do comentário muda). */
export function translatePyComments(code: string, cs: string[] | undefined): string {
  if (!cs?.length) return code;
  let k = 0;
  return code
    .split("\n")
    .map((line) => {
      const old = commentText(line);
      if (old === "") return line;
      const t = cs[k++];
      if (t === undefined) return line;
      const i = pyCommentStart(line);
      return line.slice(0, i + 1) + (line[i + 1] === " " ? " " : "") + t;
    })
    .join("\n");
}

const expectedFor = (id: string, i: number): string => ((EXPECTED as Record<string, string[]>)[id] ?? (BOOK_EXPECTED as Record<string, string[]>)[id])?.[i] ?? "";

export const lesson = (id: string, title: L2, body0: L2, xp = 10): Lesson => {
  const body = L(body0);
  PY_EN[id] = { title: title[1], body: body[1].trim() };
  return { id, kind: "lesson", title: title[0], xp, body: body[0].trim() };
};

export interface ProgOpts {
  /** Código Python acrescentado depois do código do aluno (chama as funções dele). */
  harness?: string;
  /** Limite de tempo por teste, em ms. */
  ms?: number;
}

/**
 * Exercício. `inputs` são as entradas dos testes; a saída esperada vem de `expected.json`,
 * que é gerado rodando a solução de referência no CPython (nunca escrita à mão).
 */
export const prog = (id: string, title: L2, xp: number, brief0: L2, hint0: L2, starter: L2, inputs: string[], o: ProgOpts = {}): Program => {
  const brief = para(L(brief0));
  const hint = L(hint0);
  const cs = commentsOf(starter[1]);
  PY_EN[id] = { title: title[1], brief: brief[1].trim(), hint: hint[1], c: cs };
  const tests: TestCase[] = inputs.map((input, i) => ({ input, expected: expectedFor(id, i), ...(o.ms ? { ms: o.ms } : {}) }));
  return { id, kind: "program", title: title[0], xp, brief: brief[0].trim(), hint: hint[0], starter: starter[0], tests, harness: o.harness };
};

/** Laboratório de complexidade: o programa lê n e imprime quantas operações fez. */
export const lab = (id: string, title: L2, xp: number, o0: { brief: L2; hint: L2; starter: L2; ns: number[]; answer: Complexity }): Lab => {
  const o = { ...o0, brief: para(L(o0.brief)), hint: L(o0.hint) };
  PY_EN[id] = { title: title[1], brief: o.brief[1].trim(), hint: o.hint[1], c: commentsOf(o.starter[1]) };
  return { id, kind: "lab", title: title[0], xp, brief: o.brief[0].trim(), hint: o.hint[0], starter: o.starter[0], ns: o.ns, answer: o.answer };
};

/** Pergunta de um quiz, nos dois idiomas. As alternativas que são iguais nos dois (código, números) podem ser texto simples. */
export type QL =
  | { type: "choice"; q: L2; options: (string | L2)[]; answer: number; explain: L2 }
  | { type: "num"; q: L2; answer: number; explain: L2 }
  | { type: "order"; q: L2; items: (string | L2)[]; explain: L2 };

const pick = (xs: (string | L2)[], k: 0 | 1): string[] => xs.map((x) => bt(typeof x === "string" ? x : x[k]));

export const choice = (q: L2, options: (string | L2)[], answer: number, explain: L2): QL => ({ type: "choice", q, options, answer, explain });
export const num = (q: L2, answer: number, explain: L2): QL => ({ type: "num", q, answer, explain });
export const order = (q: L2, items: (string | L2)[], explain: L2): QL => ({ type: "order", q, items, explain });

export const quiz = (id: string, title: L2, qs0: QL[], xp = 40): Item => {
  const qs = qs0.map((x) => ({ ...x, q: L(x.q), explain: L(x.explain) }) as QL);
  const questions: Question[] = qs.map((x) => {
    if (x.type === "choice") return { type: "choice", q: x.q[0], options: pick(x.options, 0), answer: x.answer, explain: x.explain[0] };
    if (x.type === "order") return { type: "order", q: x.q[0], items: pick(x.items, 0), explain: x.explain[0] };
    return { type: "num", q: x.q[0], answer: x.answer, explain: x.explain[0] };
  });
  PY_EN[id] = {
    title: title[1],
    qs: qs.map((x) => ({ q: x.q[1], explain: x.explain[1], ...(x.type === "choice" ? { options: pick(x.options, 1) } : x.type === "order" ? { items: pick(x.items, 1) } : {}) })),
  };
  return { id, kind: "quiz", title: title[0], xp, questions };
};

export const mod = (id: string, title: L2, items: Item[]): Module & { en: string } => ({ id, title: title[0], items, en: title[1] });

export const track = (id: string, title: L2, blurb: L2, modules: (Module & { en: string })[]): Track => {
  PY_META[id] = { title: title[1], blurb: blurb[1], modules: Object.fromEntries(modules.map((m) => [m.id, m.en])) };
  return { id, title: title[0], blurb: blurb[0], modules: modules.map(({ id: mid, title: t, items }) => ({ id: mid, title: t, items })) };
};
