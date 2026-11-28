import type { Item, Lab, Lesson, Module, Program, Quiz, Question, TestCase } from "../types";

export const stub = (comment: string, extra = ""): string =>
  `#include <stdio.h>\n${extra}\nint main(void) {\n    // ${comment}\n\n    return 0;\n}\n`;

export const lesson = (id: string, title: string, body: string, xp = 10): Lesson => ({ id, kind: "lesson", title, xp, body: body.trim() });

type T = [string, string] | TestCase;
const tc = (t: T): TestCase => (Array.isArray(t) ? { input: t[0], expected: t[1] } : t);

export interface ProgOpts {
  harness?: string;
  wrapMain?: boolean;
  leaks?: boolean;
  files?: boolean;
  perf?: boolean;
  /** Vários testes com o mesmo limite de tempo. */
  ms?: number;
}

export const prog = (id: string, title: string, xp: number, brief: string, hint: string, starter: string, tests: T[], o: ProgOpts = {}): Program => ({
  id,
  kind: "program",
  title,
  xp,
  brief: brief.trim(),
  hint,
  starter,
  tests: tests.map((t) => {
    const c = tc(t);
    return o.ms && !c.ms ? { ...c, ms: o.ms } : c;
  }),
  harness: o.harness,
  wrapMain: o.wrapMain,
  leaks: o.leaks,
  files: o.files,
  perf: o.perf,
});

export const quiz = (id: string, title: string, questions: Question[], xp = 40): Quiz => ({ id, kind: "quiz", title, xp, questions });

export const lab = (id: string, title: string, xp: number, o: Omit<Lab, "id" | "kind" | "title" | "xp">): Lab => ({ id, kind: "lab", title, xp, ...o });

export const mod = (id: string, title: string, items: Item[]): Module => ({ id, title, items });

export const choice = (q: string, options: string[], answer: number, explain: string): Question => ({ type: "choice", q, options, answer, explain });
export const num = (q: string, answer: number, explain: string): Question => ({ type: "num", q, answer, explain });
export const order = (q: string, items: string[], explain: string): Question => ({ type: "order", q, items, explain });
