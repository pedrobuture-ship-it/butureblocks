// Ajudantes para escrever as trilhas de SQL. Cada texto vai nos dois idiomas, lado a lado ([português, inglês]).
import { PY_EN, choice, lesson, mod, num, order, quiz, track, r, type L2, type QL } from "@/learn/py/h";
import type { NormEx, SqlEx, SqlProbe, SqlRule, TxEx } from "@/learn/types";

export { choice, lesson, mod, num, order, quiz, track, r };
export type { L2, QL };

const bt = (s: string): string => s.replace(/¦/g, "`");

export interface SqlOpts {
  db: string;
  brief: L2;
  hint: L2;
  starter: L2 | string;
  solution: string;
  names?: boolean;
  ordered?: boolean;
  state?: string[];
  probes?: { sql: string; ok: boolean; label: L2 }[];
  rules?: { re: string; want: boolean; label: L2 }[];
  plan?: SqlEx["plan"];
  noVariant?: boolean;
  /** a resposta é um modelo `.mer` */
  mer?: boolean;
}

/** Exercício de SQL. `type`: query (consulta), dml (dados), ddl (esquema), plan (plano de execução) ou access (permissões). */
export const sq = (id: string, type: SqlEx["type"], title: L2, xp: number, o: SqlOpts): SqlEx => {
  const brief = [bt(o.brief[0]).replace(/\\n/g, "\n"), bt(o.brief[1]).replace(/\\n/g, "\n")];
  const hint = [bt(o.hint[0]), bt(o.hint[1])];
  const starter: L2 = typeof o.starter === "string" ? [o.starter, o.starter] : o.starter;
  const probes: SqlProbe[] | undefined = o.probes?.map((p) => ({ sql: p.sql, ok: p.ok, label: bt(p.label[0]) }));
  const rules: SqlRule[] | undefined = o.rules?.map((x) => ({ re: x.re, want: x.want, label: bt(x.label[0]) }));
  PY_EN[id] = {
    title: title[1],
    brief: (brief[1] as string).trim(),
    hint: hint[1] as string,
    starter: starter[1],
    checks: [...(o.probes ?? []).map((p) => bt(p.label[1])), ...(o.rules ?? []).map((x) => bt(x.label[1]))],
  };
  return {
    id,
    kind: "sql",
    type,
    title: title[0],
    xp,
    db: o.db,
    brief: (brief[0] as string).trim(),
    hint: hint[0] as string,
    starter: starter[0],
    solution: o.solution,
    ...(o.names ? { names: true } : {}),
    ...(o.ordered ? { ordered: true } : {}),
    ...(o.state ? { state: o.state } : {}),
    ...(probes ? { probes } : {}),
    ...(rules ? { rules } : {}),
    ...(o.plan ? { plan: o.plan } : {}),
    ...(o.noVariant ? { noVariant: true } : {}),
    ...(o.mer ? { mer: true } : {}),
  };
};

export interface TxQ {
  q: L2;
  options: L2[];
  answer: number;
  explain: L2;
  /** calcula a resposta pelo modelo (só os testes usam) */
  of?: NonNullable<TxEx["qs"][number]["of"]>;
}
/** Exercício de transações (duas sessões, passo a passo). `steps`: `1:begin`, `2:update a=a-30`, `1:commit`… */
export const tx = (id: string, title: L2, xp: number, o: { brief: L2; hint: L2; init: Record<string, number>; steps: string[]; iso: TxEx["iso"]; qs: TxQ[] }): TxEx => {
  const brief = [bt(o.brief[0]), bt(o.brief[1])];
  const hint = [bt(o.hint[0]), bt(o.hint[1])];
  PY_EN[id] = {
    title: title[1],
    brief: brief[1] as string,
    hint: hint[1] as string,
    qs: o.qs.map((x) => ({ q: bt(x.q[1]), explain: bt(x.explain[1]), options: x.options.map((p) => bt(p[1])) })),
  };
  return {
    id,
    kind: "tx",
    title: title[0],
    xp,
    brief: brief[0] as string,
    hint: hint[0] as string,
    init: o.init,
    steps: o.steps,
    iso: o.iso,
    qs: o.qs.map((x) => ({ q: bt(x.q[0]), options: x.options.map((p) => bt(p[0])), answer: x.answer, explain: bt(x.explain[0]), ...(x.of ? { of: x.of } : {}) })),
  };
};

/** Exercício de normalização. `type`: closure (fecho de `of`), keys (chaves candidatas), nf (a forma normal mais alta) ou relations (decomposição em 3FN). */
export const norm = (id: string, title: L2, xp: number, o: { brief: L2; hint: L2; attrs: string; fds: string; asks: { id: string; label: L2; type: NormEx["asks"][number]["type"]; of?: string }[] }): NormEx => {
  const brief = [bt(o.brief[0]), bt(o.brief[1])];
  const hint = [bt(o.hint[0]), bt(o.hint[1])];
  PY_EN[id] = { title: title[1], brief: brief[1] as string, hint: hint[1] as string, asks: o.asks.map((a) => bt(a.label[1])) };
  return { id, kind: "norm", title: title[0], xp, brief: brief[0] as string, hint: hint[0] as string, attrs: o.attrs, fds: o.fds, asks: o.asks.map((a) => ({ id: a.id, label: bt(a.label[0]), type: a.type, ...(a.of ? { of: a.of } : {}) })) };
};
