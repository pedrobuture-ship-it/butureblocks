// Ajudantes para escrever as trilhas de Circuitos. Cada texto vai nos dois idiomas, lado a lado ([português, inglês]);
// os textos em inglês vão para o registro que o `localize.ts` usa por cima do original.
import { PY_EN, choice, lesson, mod, num, order, quiz, track, r, type L2, type QL } from "@/learn/py/h";
import type { CircAsk, CircCheck, CircUnit, CircuitEx } from "@/learn/types";

export { choice, lesson, mod, num, order, quiz, track, r };
export type { L2, QL };

const bt = (s: string): string => s.replace(/¦/g, "`");

export interface AskL {
  id: string;
  label: L2;
  unit: CircUnit;
  expr: string;
  tol?: number;
  abs?: number;
}
export interface CheckL {
  label: L2;
  expr: string;
  min?: string;
  max?: string;
}
export interface CircOpts {
  brief: L2;
  hint: L2;
  /** o circuito, em `.cir`, com `{R1}` onde o valor é sorteado */
  cir: string;
  vars?: Record<string, number[]>;
  asks?: AskL[];
  checks?: CheckL[];
  allowed?: string[];
  solution?: string | ((v: Record<string, number>) => string);
}

/** Exercício de circuito. `type`: analyze (calcular), design (montar) ou fix (consertar). */
export const circ = (id: string, type: CircuitEx["type"], title: L2, xp: number, o: CircOpts): CircuitEx => {
  const brief = [bt(o.brief[0]).replace(/\\n/g, "\n"), bt(o.brief[1]).replace(/\\n/g, "\n")];
  const hint = [bt(o.hint[0]), bt(o.hint[1])];
  PY_EN[id] = {
    title: title[1],
    brief: (brief[1] as string).trim(),
    hint: hint[1] as string,
    asks: o.asks?.map((a) => bt(a.label[1])),
    checks: o.checks?.map((c) => bt(c.label[1])),
  };
  const asks: CircAsk[] | undefined = o.asks?.map((a) => ({ id: a.id, label: bt(a.label[0]), unit: a.unit, expr: a.expr, ...(a.tol !== undefined ? { tol: a.tol } : {}), ...(a.abs !== undefined ? { abs: a.abs } : {}) }));
  const checks: CircCheck[] | undefined = o.checks?.map((c) => ({ label: bt(c.label[0]), expr: c.expr, ...(c.min !== undefined ? { min: c.min } : {}), ...(c.max !== undefined ? { max: c.max } : {}) }));
  return {
    id,
    kind: "circuit",
    type,
    title: title[0],
    xp,
    brief: (brief[0] as string).trim(),
    hint: hint[0] as string,
    cir: o.cir,
    ...(o.vars ? { vars: o.vars } : {}),
    ...(asks ? { asks } : {}),
    ...(checks ? { checks } : {}),
    ...(o.allowed ? { allowed: o.allowed } : {}),
    ...(o.solution ? { solution: o.solution } : {}),
  };
};
