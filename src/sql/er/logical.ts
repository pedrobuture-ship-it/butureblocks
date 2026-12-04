// O modelo lógico: tabelas, colunas e chaves. Vem do mapeamento do MER ou do catálogo do banco.
import type { SchemaInfo } from "../types";

export interface LCol {
  name: string;
  type: string;
  pk: boolean;
  notNull: boolean;
  unique: boolean;
  fk: { table: string; col: string } | null;
}
export interface LTable {
  name: string;
  cols: LCol[];
}
export interface Logical {
  tables: LTable[];
}

export function fromSchema(sc: SchemaInfo): Logical {
  return {
    tables: sc.tables.map((t) => ({
      name: t.name,
      cols: t.cols.map((c) => {
        const fk = c.fk ? { table: c.fk.split(".")[0] as string, col: c.fk.split(".")[1] as string } : null;
        return { name: c.name, type: c.type, pk: c.pk, notNull: c.notNull, unique: c.unique, fk };
      }),
    })),
  };
}

export interface Edge {
  /** a tabela que tem a chave estrangeira (o lado "muitos") */
  from: string;
  /** a tabela referenciada (o lado "um") */
  to: string;
  /** a chave estrangeira aceita NULL (participação opcional) */
  optional: boolean;
  /** 1:1 (a FK também é única ou é a PK inteira) */
  one: boolean;
}

export function edgesOf(l: Logical): Edge[] {
  const out: Edge[] = [];
  const seen = new Set<string>();
  for (const t of l.tables) {
    const pkCols = t.cols.filter((c) => c.pk);
    for (const c of t.cols) {
      if (!c.fk) continue;
      const k = `${t.name}>${c.fk.table}>${c.name}`;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ from: t.name, to: c.fk.table, optional: !c.notNull && !c.pk, one: c.unique || (c.pk && pkCols.length === 1) });
    }
  }
  return out;
}

/** O nome do banco: minúsculas, sem acento, com sublinhado. */
export const snake = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
