// O corretor dos exercícios de SQL: roda a resposta e a solução no mesmo banco (e numa variante) e compara o que ficou.
import type { SqlEx } from "@/learn/types";
import { merToDdl } from "./er/map";
import { friendlyError } from "./errors";
import type { DbName } from "./seeds";
import { splitSql, stripSql } from "./split";
import type { SqlBackend, StmtResult } from "./types";

export interface Grade {
  ok: boolean;
  msgs: string[];
}
type Lang = "pt" | "en";

const cell = (v: string | null): string => {
  if (v === null) return "␀NULL";
  const t = v.trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return String(Math.round(Number(t) * 1e6) / 1e6);
  return v;
};
const key = (row: (string | null)[]): string => row.map(cell).join("\u0001");
const show = (row: (string | null)[]): string => row.map((c) => (c === null ? "NULL" : c)).join(" | ");

function table(rs: StmtResult[]): StmtResult | null {
  return [...rs].reverse().find((r) => r.kind === "rows") ?? null;
}

/** Compara duas tabelas de resultado. Devolve as mensagens do que difere (vazio = iguais). */
export function diffTables(got: StmtResult | null, want: StmtResult, o: { names?: boolean; ordered?: boolean }, lang: Lang): string[] {
  const pt = lang === "pt";
  if (!got) return [pt ? "Sua resposta não devolveu um resultado. Termine com um SELECT." : "Your answer returned no result. End with a SELECT."];
  if (got.cols.length !== want.cols.length) {
    return [pt ? `O resultado esperado tem ${want.cols.length} coluna(s); o seu tem ${got.cols.length}.` : `The expected result has ${want.cols.length} column(s); yours has ${got.cols.length}.`];
  }
  const out: string[] = [];
  if (o.names) {
    const a = got.cols.map((c) => c.name.toLowerCase());
    const b = want.cols.map((c) => c.name.toLowerCase());
    if (a.some((n, i) => n !== b[i])) out.push(pt ? `Os nomes das colunas devem ser: ${want.cols.map((c) => c.name).join(", ")}.` : `The column names must be: ${want.cols.map((c) => c.name).join(", ")}.`);
  }
  const g = got.rows.map(key);
  const w = want.rows.map(key);
  const bag = (xs: string[]) => {
    const m = new Map<string, number>();
    for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
    return m;
  };
  const gb = bag(g);
  const wb = bag(w);
  const missing = want.rows.filter((r) => {
    const k = key(r);
    const n = gb.get(k) ?? 0;
    if (n > 0) gb.set(k, n - 1);
    return n === 0;
  });
  const extra = got.rows.filter((r) => {
    const k = key(r);
    const n = wb.get(k) ?? 0;
    if (n > 0) wb.set(k, n - 1);
    return n === 0;
  });
  if (got.rows.length !== want.rows.length) {
    out.push(pt ? `Seu resultado tem ${got.rows.length} linha(s); o esperado tem ${want.rows.length}.` : `Your result has ${got.rows.length} row(s); the expected one has ${want.rows.length}.`);
  }
  if (missing.length) out.push(pt ? `Falta${missing.length > 1 ? "m" : ""} ${missing.length} linha(s) esperada(s), por exemplo: ${show(missing[0] as (string | null)[])}` : `${missing.length} expected row(s) missing, for example: ${show(missing[0] as (string | null)[])}`);
  if (extra.length) out.push(pt ? `Sobra${extra.length > 1 ? "m" : ""} ${extra.length} linha(s) que não deveria(m) estar, por exemplo: ${show(extra[0] as (string | null)[])}` : `${extra.length} row(s) should not be there, for example: ${show(extra[0] as (string | null)[])}`);
  if (!out.length && o.ordered) {
    const at = g.findIndex((k, i) => k !== w[i]);
    if (at >= 0) out.push(pt ? `As linhas estão certas, mas fora de ordem (a partir da linha ${at + 1}).` : `The rows are right, but out of order (from row ${at + 1}).`);
  }
  return out;
}

async function stateOf(be: SqlBackend, queries: string[]): Promise<(StmtResult | null)[]> {
  const out: (StmtResult | null)[] = [];
  for (const q of queries) out.push(table(await be.run(q, { maxRows: 5000 })));
  return out;
}

async function once(be: SqlBackend, ex: SqlEx, student: string, variant: number, lang: Lang): Promise<string[]> {
  const pt = lang === "pt";
  const db = ex.db as DbName;
  await be.reset(db, variant);
  const mine = await be.run(student, { maxRows: 5000 });
  const bad = mine.find((r) => r.kind === "error");
  if (bad?.error) {
    const f = friendlyError(bad.error, lang);
    return [(pt ? "Seu código deu erro: " : "Your code failed: ") + f.title + (f.tip ? ` ${f.tip}` : "")];
  }
  const mineState = ex.state ? await stateOf(be, ex.state) : [];
  const out: string[] = [];
  if (variant === 0) {
    for (const p of ex.probes ?? []) {
      await be.run("rollback");
      await be.run("begin");
      const r = await be.run(p.sql);
      await be.run("rollback");
      const ok = !r.some((x) => x.kind === "error");
      if (ok !== p.ok) out.push(`${p.ok ? (pt ? "Deveria funcionar" : "Should work") : pt ? "Deveria ser recusado" : "Should be refused"}: ${p.label}`);
    }
  }
  if (ex.type === "plan") {
    const q = ex.plan?.query ?? splitSql(student).at(-1)?.sql ?? "";
    let planText: string;
    try {
      planText = JSON.stringify(await be.explain(q, false));
    } catch (e) {
      return [(pt ? "Não deu para gerar o plano: " : "Could not build the plan: ") + String((e as Error).message ?? e)];
    }
    for (const re of ex.plan?.has ?? []) if (!new RegExp(re, "i").test(planText)) out.push(pt ? `O plano de execução ainda não usa o que se pede (${re.replace(/\\/g, "")}). Veja a aba Plano.` : `The execution plan does not use what is asked yet (${re.replace(/\\/g, "")}). See the Plan tab.`);
    for (const re of ex.plan?.not ?? []) if (new RegExp(re, "i").test(planText)) out.push(pt ? `O plano ainda contém algo que deveria sumir (${re.replace(/\\/g, "")}).` : `The plan still contains something that should be gone (${re.replace(/\\/g, "")}).`);
  }
  const code = stripSql(student);
  for (const r of ex.rules ?? []) {
    const has = new RegExp(r.re, "i").test(code);
    if (has !== r.want) out.push(r.label);
  }
  await be.reset(db, variant);
  const ref = await be.run(ex.solution, { maxRows: 5000 });
  const refBad = ref.find((r) => r.kind === "error");
  if (refBad?.error) return [`[solução de referência com erro] ${refBad.error.message}`];
  if (ex.type === "query" || (ex.type === "plan" && !ex.plan?.query)) {
    const want = table(ref);
    if (want) out.push(...diffTables(table(mine), want, { names: ex.names, ordered: ex.ordered }, lang));
  }
  if (ex.state) {
    const refState = await stateOf(be, ex.state);
    refState.forEach((w, i) => {
      if (!w) return;
      const d = diffTables(mineState[i] ?? null, w, { ordered: ex.ordered }, lang);
      if (d.length) out.push(`${pt ? "Conferência" : "Check"} ${i + 1}: ${d.join(" ")}`);
    });
  }
  return out;
}

/** Confere a resposta. Termina deixando o banco restaurado. */
export async function gradeSql(be: SqlBackend, ex0: SqlEx, student0: string, lang: Lang): Promise<Grade> {
  let ex = ex0;
  let student = student0;
  if (ex0.mer) {
    const a = merToDdl(student0);
    if (a.errors.length) return { ok: false, msgs: a.errors };
    student = a.ddl;
    ex = { ...ex0, solution: merToDdl(ex0.solution).ddl, mer: false };
  }
  const variants = ex.noVariant || ex.type !== "query" ? [0] : [0, 1];
  try {
    for (const v of variants) {
      const msgs = await once(be, ex, student, v, lang);
      if (msgs.length) {
        const note = v === 1 ? [lang === "pt" ? "Funcionou no banco de exemplo, mas não em outro com os mesmos dados de outro jeito: não escreva valores fixos, use as colunas." : "It worked on the sample database, but not on another with different data: do not hard-code values, use the columns."] : [];
        return { ok: false, msgs: [...note, ...msgs] };
      }
    }
    return { ok: true, msgs: [] };
  } finally {
    await be.reset(ex.db as DbName, 0).catch(() => undefined);
  }
}
