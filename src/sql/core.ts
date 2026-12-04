// O núcleo do motor SQL: um PostgreSQL (PGlite) com o banco de exemplo atual. Roda no Web Worker do app e, direto, nos testes.
import type { PGlite } from "@electric-sql/pglite";
import { splitSql } from "./split";
import { seedSql, type DbName } from "./seeds";
import type { Col, SchemaInfo, SqlBackend, SqlErr, StmtResult } from "./types";

const TYPES: Record<number, string> = {
  16: "boolean", 17: "bytea", 18: "char", 19: "name", 20: "bigint", 21: "smallint", 23: "integer", 25: "text", 26: "oid", 114: "json", 700: "real", 701: "double precision",
  1042: "char", 1043: "varchar", 1082: "date", 1083: "time", 1114: "timestamp", 1184: "timestamptz", 1186: "interval", 1700: "numeric", 2950: "uuid", 3802: "jsonb",
  1007: "integer[]", 1009: "text[]", 1016: "bigint[]", 1015: "varchar[]",
};
/** Tipos que ficam como texto, para não perder precisão nem sofrer com fuso horário. */
const AS_TEXT = [20, 1082, 1083, 1114, 1184, 1186, 1700, 114, 3802];
const PARSERS = Object.fromEntries(AS_TEXT.map((o) => [o, (s: string) => s]));

function show(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "string") return v;
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "t" : "f";
  if (Array.isArray(v)) return `{${v.map((x) => show(x) ?? "NULL").join(",")}}`;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function errOf(e: unknown): SqlErr {
  const x = e as { code?: string; message?: string; position?: string | number; hint?: string; detail?: string };
  return {
    code: x.code ?? "XX000",
    message: (x.message ?? String(e)).replace(/^error: /i, ""),
    ...(x.position ? { position: Number(x.position) } : {}),
    ...(x.hint ? { hint: x.hint } : {}),
    ...(x.detail ? { detail: x.detail } : {}),
  };
}

const tagOf = (sql: string): string => {
  const w = sql.replace(/^\s*(\(|with\b[\s\S]*?\)\s*(?=(insert|update|delete)))/i, "").trim().split(/\s+/);
  const a = (w[0] ?? "").toUpperCase();
  const b = (w[1] ?? "").toUpperCase();
  if (["CREATE", "DROP", "ALTER"].includes(a)) return `${a} ${b === "OR" ? (w[3] ?? "").toUpperCase() : b === "UNIQUE" || b === "MATERIALIZED" || b === "TEMP" || b === "TEMPORARY" ? (w[2] ?? "").toUpperCase() : b}`;
  if (a === "SET" || a === "RESET" || a === "GRANT" || a === "REVOKE") return a;
  return a;
};

export class SqlCore implements SqlBackend {
  constructor(private db: PGlite) {}

  async reset(db: DbName, variant = 0): Promise<void> {
    await this.db.exec("rollback; reset role; reset all;").catch(() => undefined);
    await this.db.exec(`
      drop schema if exists public cascade; create schema public; grant usage on schema public to public;
      do $$ declare r record; begin
        for r in select rolname from pg_roles where rolname not like 'pg\\_%' and rolname <> 'postgres' loop
          execute format('drop owned by %I cascade', r.rolname);
          execute format('drop role %I', r.rolname);
        end loop; end $$;`);
    const sql = seedSql(db, variant);
    if (sql) await this.db.exec(sql);
  }

  async run(script: string, opts: { maxRows?: number } = {}): Promise<StmtResult[]> {
    const max = opts.maxRows ?? 2000;
    const out: StmtResult[] = [];
    for (const st of splitSql(script)) {
      const t0 = performance.now();
      const base = { sql: st.sql, from: st.from, to: st.to };
      try {
        const r = await this.db.query<unknown[]>(st.sql, [], { rowMode: "array", parsers: PARSERS });
        const ms = performance.now() - t0;
        const cols: Col[] = r.fields.map((f) => ({ name: f.name, type: TYPES[f.dataTypeID] ?? "?" }));
        const affected = r.affectedRows ?? 0;
        const tag = tagOf(st.sql);
        if (cols.length) {
          const rows = r.rows.slice(0, max).map((row) => row.map(show));
          out.push({ ...base, ms, kind: "rows", tag: "SELECT", cols, rows, affected: r.rows.length, ...(r.rows.length > max ? { truncated: true } : {}) });
        } else {
          out.push({ ...base, ms, kind: "cmd", tag: /^(INSERT|UPDATE|DELETE|MERGE|COPY)$/.test(tag) ? `${tag} ${tag === "INSERT" ? "0 " : ""}${affected}` : tag, cols: [], rows: [], affected });
        }
      } catch (e) {
        out.push({ ...base, ms: performance.now() - t0, kind: "error", tag: "ERROR", cols: [], rows: [], affected: 0, error: errOf(e) });
        break;
      }
    }
    return out;
  }

  async explain(sql: string, analyze: boolean): Promise<unknown> {
    const clean = sql.trim().replace(/;+\s*$/, "");
    const r = await this.db.query<{ "QUERY PLAN": unknown }>(`explain (${analyze ? "analyze, " : ""}format json) ${clean}`);
    const v = r.rows[0]?.["QUERY PLAN"];
    return Array.isArray(v) ? v[0] : v;
  }

  async schema(): Promise<SchemaInfo> {
    const one = async <T>(sql: string): Promise<T[]> => (await this.db.query<T>(sql)).rows;
    const tabs = await one<{ name: string; kind: string }>(
      `select c.relname as name, case c.relkind when 'v' then 'view' when 'm' then 'matview' else 'table' end as kind
       from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r','v','m','p') order by c.relname`,
    );
    const cols = await one<{ t: string; name: string; type: string; nn: boolean }>(
      `select c.relname as t, a.attname as name, format_type(a.atttypid, a.atttypmod) as type, a.attnotnull as nn
       from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind in ('r','v','m','p') and a.attnum > 0 and not a.attisdropped order by c.relname, a.attnum`,
    );
    const cons = await one<{ t: string; ct: string; cols: string[]; ft: string | null; fcols: string[] | null }>(
      `select c.relname as t, k.contype as ct,
         (select array_agg(a.attname order by x.ord) from unnest(k.conkey) with ordinality x(n, ord) join pg_attribute a on a.attrelid = k.conrelid and a.attnum = x.n) as cols,
         f.relname as ft,
         (select array_agg(a.attname order by x.ord) from unnest(k.confkey) with ordinality x(n, ord) join pg_attribute a on a.attrelid = k.confrelid and a.attnum = x.n) as fcols
       from pg_constraint k join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace left join pg_class f on f.oid = k.confrelid
       where n.nspname = 'public' and k.contype in ('p','f','u')`,
    );
    const idx = await one<{ name: string; table: string; def: string }>(`select indexname as name, tablename as "table", indexdef as def from pg_indexes where schemaname = 'public' order by indexname`);
    const fns = await one<{ n: string }>(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1`);
    const roles = await one<{ r: string }>(`select rolname as r from pg_roles where rolname not like 'pg\\_%' and rolname <> 'postgres' order by 1`);
    const tables = tabs.map((t) => ({
      name: t.name,
      kind: t.kind as "table" | "view" | "matview",
      cols: cols
        .filter((c) => c.t === t.name)
        .map((c) => {
          const has = (ct: string) => cons.some((k) => k.t === t.name && k.ct === ct && k.cols.length === 1 && k.cols[0] === c.name);
          const inPk = cons.some((k) => k.t === t.name && k.ct === "p" && k.cols.includes(c.name));
          const fk = cons.find((k) => k.t === t.name && k.ct === "f" && k.cols.includes(c.name));
          return { name: c.name, type: c.type, notNull: c.nn, pk: inPk, fk: fk ? `${fk.ft}.${fk.fcols?.[fk.cols.indexOf(c.name)] ?? ""}` : null, unique: has("u") };
        }),
    }));
    const fks = cons.filter((k) => k.ct === "f").map((k) => ({ from: k.t, fromCols: k.cols, to: k.ft as string, toCols: k.fcols ?? [] }));
    return { tables, fks, indexes: idx, functions: fns.map((f) => f.n), roles: roles.map((r) => r.r) };
  }
}
