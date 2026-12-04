// A área de trabalho do modo SQL: editor, esquema e resultados.
import { Database, Gauge, ListStart, Play, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Editor } from "@/editor/Editor";
import { useL } from "@/circ/useL";
import { getItem } from "@/learn/tracks";
import { activeTab, useApp } from "@/store/app";
import { setDoc } from "@/store/actions";
import { chooseDb, dbOfTab, ensureDb, explainSql, restoreDb, runSql } from "./actions";
import { ModelWork } from "./er/ModelWork";
import { ResultPane } from "./ResultPane";
import { SchemaPane } from "./SchemaPane";
import { DB_LABEL, DB_NAMES, type DbName } from "./seeds";
import { useSql } from "./store";
import "./sql.css";

export function SqlWork() {
  const L = useL();
  const tab = useApp((s) => activeTab(s));
  const it = getItem(tab.learnId);
  const fixed = it?.kind === "sql";
  const db = useSql((s) => s.db);
  const busy = useSql((s) => s.busy);
  const engine = useSql((s) => s.engine);
  const isMer = /\.mer$/i.test(tab.name);
  const lang = L("pt", "en");
  useEffect(() => {
    if (!isMer) void ensureDb(dbOfTab());
  }, [tab.id, tab.learnId, isMer]);
  if (isMer) return <ModelWork tabId={tab.id} text={tab.doc} onChange={(t) => setDoc(tab.id, t)} />;
  return (
    <div className="sql-work">
      <div className="sql-bar panel">
        <button className="btn primary small" disabled={busy} onClick={() => void runSql("all")} title="F5">
          <Play size={14} /> {L("Executar", "Run")}
        </button>
        <button className="btn small" disabled={busy} onClick={() => void runSql("stmt")} title="Ctrl+Enter">
          <ListStart size={14} /> {L("Instrução", "Statement")}
        </button>
        <button className="btn small" disabled={busy} onClick={() => void explainSql(false)}>
          <Gauge size={14} /> {L("Explicar", "Explain")}
        </button>
        <button className="btn small" disabled={busy} onClick={() => void explainSql(true)} title="EXPLAIN ANALYZE">
          {L("Analisar", "Analyze")}
        </button>
        <span className="grow" />
        <Database size={14} />
        {fixed ? (
          <span className="chip">{it.db}</span>
        ) : (
          <select value={db} onChange={(e) => chooseDb(e.target.value as DbName)} aria-label={L("Banco de dados", "Database")}>
            {DB_NAMES.map((n) => (
              <option key={n} value={n}>
                {DB_LABEL[n][lang === "pt" ? "pt" : "en"]}
              </option>
            ))}
          </select>
        )}
        <button className="btn small" disabled={busy} onClick={() => void restoreDb()} title={L("Apaga o que você criou e volta ao banco original", "Discards what you created and returns to the original database")}>
          <RotateCcw size={14} /> {L("Restaurar", "Restore")}
        </button>
        <span className={`sql-engine ${engine}`}>{engine === "loading" ? L("iniciando…", "starting…") : engine === "fail" ? L("falhou", "failed") : "PostgreSQL 17"}</span>
      </div>
      <div className="sql-top">
        <div className="editor-col panel">
          <div className="editor-wrap">
            <Editor />
          </div>
        </div>
        <SchemaPane />
      </div>
      <ResultPane />
    </div>
  );
}
