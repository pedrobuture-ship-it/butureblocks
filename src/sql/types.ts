import type { DbName } from "./seeds";

export interface SqlErr {
  code: string;
  message: string;
  /** posição (1-based, em caracteres) dentro da instrução */
  position?: number;
  hint?: string;
  detail?: string;
}
export interface Col {
  name: string;
  type: string;
}
export interface StmtResult {
  /** a instrução, como foi enviada */
  sql: string;
  /** onde ela está no texto do editor */
  from: number;
  to: number;
  ms: number;
  /** `rows`: devolveu linhas; `cmd`: só um comando; `error` */
  kind: "rows" | "cmd" | "error";
  tag: string;
  cols: Col[];
  rows: (string | null)[][];
  affected: number;
  error?: SqlErr;
  /** o resultado foi cortado nas primeiras linhas */
  truncated?: boolean;
}

export interface TableInfo {
  name: string;
  kind: "table" | "view" | "matview";
  cols: { name: string; type: string; notNull: boolean; pk: boolean; fk: string | null; unique: boolean }[];
}
export interface SchemaInfo {
  tables: TableInfo[];
  fks: { from: string; fromCols: string[]; to: string; toCols: string[] }[];
  indexes: { name: string; table: string; def: string }[];
  functions: string[];
  roles: string[];
}

/** O que o motor oferece. Há duas implementações: direta (testes) e por Web Worker (o app). */
export interface SqlBackend {
  /** Recria o banco de exemplo (apaga tudo e povoa de novo). */
  reset(db: DbName, variant?: number): Promise<void>;
  run(script: string, opts?: { maxRows?: number }): Promise<StmtResult[]>;
  schema(): Promise<SchemaInfo>;
  /** `EXPLAIN` da instrução, em JSON (com ANALYZE, se pedido). */
  explain(sql: string, analyze: boolean): Promise<unknown>;
}
