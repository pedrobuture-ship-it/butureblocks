// O painel de esquema: tabelas, colunas, chaves e (clicando) o nome entra no editor.
import { Link2, KeyRound, Table2, Eye } from "lucide-react";
import { getEditorView } from "@/editor/viewRef";
import { useLang } from "@/circ/useL";
import { useSql } from "./store";

function insert(text: string): void {
  const v = getEditorView();
  if (!v) return;
  const s = v.state.selection.main;
  v.dispatch({ changes: { from: s.from, to: s.to, insert: text }, selection: { anchor: s.from + text.length } });
  v.focus();
}

export function SchemaPane() {
  const lang = useLang();
  const sc = useSql((s) => s.schema);
  const engine = useSql((s) => s.engine);
  return (
    <aside className="sql-schema panel">
      <h4>{lang === "en" ? "Schema" : "Esquema"}</h4>
      {engine === "loading" && <div className="sql-empty">{lang === "en" ? "Starting PostgreSQL…" : "Iniciando o PostgreSQL…"}</div>}
      {sc && sc.tables.length === 0 && engine !== "loading" && <div className="sql-empty">{lang === "en" ? "No tables yet." : "Ainda não há tabelas."}</div>}
      {sc?.tables.map((t) => (
        <details key={t.name} open={sc.tables.length <= 4}>
          <summary onDoubleClick={() => insert(t.name)}>
            {t.kind === "table" ? <Table2 size={13} /> : <Eye size={13} />} <span>{t.name}</span>
          </summary>
          <ul>
            {t.cols.map((c) => (
              <li key={c.name} onClick={() => insert(c.name)} title={c.fk ? `→ ${c.fk}` : ""}>
                {c.pk ? <KeyRound size={11} className="pk" /> : c.fk ? <Link2 size={11} className="fk" /> : <span className="gap" />}
                <b>{c.name}</b>
                <small>
                  {c.type}
                  {c.notNull && !c.pk ? " · not null" : ""}
                  {c.unique ? " · unique" : ""}
                </small>
              </li>
            ))}
          </ul>
        </details>
      ))}
      {sc && sc.functions.length > 0 && (
        <details>
          <summary>ƒ {lang === "en" ? "functions" : "funções"}</summary>
          <ul>{sc.functions.map((f) => <li key={f}><b>{f}</b></li>)}</ul>
        </details>
      )}
      {sc && sc.roles.length > 0 && (
        <details>
          <summary>{lang === "en" ? "roles" : "papéis"}</summary>
          <ul>{sc.roles.map((f) => <li key={f}><b>{f}</b></li>)}</ul>
        </details>
      )}
    </aside>
  );
}
