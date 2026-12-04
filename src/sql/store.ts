import { create } from "zustand";
import type { Grade } from "./grade";
import type { DbName } from "./seeds";
import type { SchemaInfo, StmtResult } from "./types";

export type ResultTab = "result" | "msg" | "plan" | "er";
const KEY = "buture.sql.db";

interface SqlState {
  /** o banco de exemplo escolhido para as abas livres */
  db: DbName;
  /** o que está carregado no motor agora, com a variante */
  loaded: string | null;
  engine: "idle" | "loading" | "ready" | "fail";
  busy: boolean;
  results: StmtResult[];
  pick: number;
  tab: ResultTab;
  plan: unknown;
  planErr: string | null;
  schema: SchemaInfo | null;
  grade: Grade | null;
  set: (p: Partial<SqlState>) => void;
}

const loadDb = (): DbName => {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "loja" || v === "escola" || v === "clinica" || v === "vazio" || v === "vendas") return v;
  } catch {
    /* ignore */
  }
  return "loja";
};
export const saveDb = (d: DbName): void => {
  try {
    localStorage.setItem(KEY, d);
  } catch {
    /* ignore */
  }
};

export const useSql = create<SqlState>((set) => ({
  db: loadDb(),
  loaded: null,
  engine: "idle",
  busy: false,
  results: [],
  pick: 0,
  tab: "result",
  plan: null,
  planErr: null,
  schema: null,
  grade: null,
  set: (p) => set(p),
}));
