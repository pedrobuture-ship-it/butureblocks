// As ações do modo SQL: carregar o banco, executar, explicar, restaurar e conferir um exercício.
import { getEditorView } from "@/editor/viewRef";
import { loc } from "@/learn/localize";
import { getItem } from "@/learn/tracks";
import { useSettings } from "@/store/settings";
import { activeTab, useApp } from "@/store/app";
import { completeItem } from "@/store/actions";
import { useProgress } from "@/store/progress";
import { sqlBackend } from "./client";
import { gradeSql } from "./grade";
import type { DbName } from "./seeds";
import { splitSql, stmtAt } from "./split";
import { saveDb, useSql } from "./store";

const st = () => useSql.getState();

/** O banco que vale para a aba ativa: o do exercício, ou o escolhido na barra. */
export function dbOfTab(): DbName {
  const tab = activeTab(useApp.getState());
  const it = getItem(tab.learnId);
  return (it?.kind === "sql" ? it.db : st().db) as DbName;
}

export async function refreshSchema(): Promise<void> {
  try {
    st().set({ schema: await sqlBackend().schema() });
  } catch {
    /* o motor ainda não está pronto */
  }
}

/** Garante que o motor está de pé com o banco pedido. `force` recria mesmo que já esteja carregado. */
export async function ensureDb(db: DbName, force = false): Promise<boolean> {
  const key = `${db}:0`;
  if (!force && st().loaded === key && st().engine === "ready") return true;
  st().set({ engine: "loading" });
  try {
    await sqlBackend().reset(db, 0);
    st().set({ engine: "ready", loaded: key });
    await refreshSchema();
    return true;
  } catch (e) {
    st().set({ engine: "fail" });
    useApp.getState().toast(`SQL: ${e instanceof Error ? e.message : String(e)}`, "bad");
    return false;
  }
}

export function chooseDb(db: DbName): void {
  saveDb(db);
  st().set({ db, results: [], plan: null, grade: null });
  void ensureDb(db, true);
}

export async function restoreDb(): Promise<void> {
  st().set({ results: [], plan: null, planErr: null, grade: null });
  await ensureDb(dbOfTab(), true);
  useApp.getState().toast(useSettings.getState().lang === "en" ? "Database restored." : "Banco restaurado.", "good");
}

/** Executa o script inteiro, a seleção ou só a instrução do cursor. */
export async function runSql(what: "all" | "stmt" = "all"): Promise<void> {
  if (st().busy) return;
  const tab = activeTab(useApp.getState());
  const view = getEditorView();
  let text = tab.doc;
  let offset = 0;
  if (view) {
    const sel = view.state.selection.main;
    if (!sel.empty) {
      text = view.state.sliceDoc(sel.from, sel.to);
      offset = sel.from;
    } else if (what === "stmt") {
      const s = stmtAt(view.state.doc.toString(), sel.head);
      if (s) {
        text = s.sql;
        offset = s.from;
      }
    }
  }
  if (!(await ensureDb(dbOfTab()))) return;
  st().set({ busy: true, grade: null });
  try {
    const rs = await sqlBackend().run(text);
    const shifted = rs.map((r) => ({ ...r, from: r.from + offset, to: r.to + offset }));
    const firstRows = shifted.findIndex((r) => r.kind === "rows");
    const err = shifted.findIndex((r) => r.kind === "error");
    st().set({ results: shifted, pick: Math.max(0, firstRows >= 0 ? shifted.length - 1 - [...shifted].reverse().findIndex((r) => r.kind === "rows") : 0), tab: err >= 0 || firstRows < 0 ? "msg" : "result", planErr: null });
    await refreshSchema();
  } finally {
    st().set({ busy: false });
  }
}

/** O plano de execução da instrução do cursor. */
export async function explainSql(analyze: boolean): Promise<void> {
  const tab = activeTab(useApp.getState());
  const view = getEditorView();
  const text = view ? (stmtAt(view.state.doc.toString(), view.state.selection.main.head)?.sql ?? tab.doc) : (splitSql(tab.doc).at(-1)?.sql ?? tab.doc);
  if (!(await ensureDb(dbOfTab()))) return;
  st().set({ busy: true, tab: "plan", planErr: null });
  try {
    st().set({ plan: await sqlBackend().explain(text, analyze) });
  } catch (e) {
    st().set({ plan: null, planErr: e instanceof Error ? e.message : String(e) });
  } finally {
    st().set({ busy: false });
  }
}

/** Confere a resposta do exercício aberto. */
export async function checkSql(): Promise<void> {
  const tab = activeTab(useApp.getState());
  const raw = getItem(tab.learnId);
  if (raw?.kind !== "sql" || st().busy) return;
  const lang = useSettings.getState().lang;
  const it = loc(raw, lang) as typeof raw;
  st().set({ busy: true, grade: null });
  try {
    useProgress.getState().noteTry(it.id);
    const g = await gradeSql(sqlBackend(), it, tab.doc, lang);
    st().set({ grade: g, loaded: `${it.db}:0`, engine: "ready", results: [], plan: null });
    if (g.ok) completeItem(it.id);
    await refreshSchema();
  } catch (e) {
    st().set({ grade: { ok: false, msgs: [e instanceof Error ? e.message : String(e)] } });
  } finally {
    st().set({ busy: false });
  }
}
