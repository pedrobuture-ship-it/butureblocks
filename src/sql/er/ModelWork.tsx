// O modo de modelagem: o texto `.mer` à esquerda e o diagrama (Chen, pé de galinha ou SQL) à direita.
import { useMemo, useState } from "react";
import { Editor } from "@/editor/Editor";
import { useL } from "@/circ/useL";
import { newTab } from "@/store/actions";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";
import { ChenDiagram } from "./ChenDiagram";
import { CrowDiagram } from "./CrowDiagram";
import { mapModel, toDdl } from "./map";
import { parseMer, setPos } from "./mer";

type View = "chen" | "crow" | "sql";

export function ModelWork({ tabId, text, onChange }: { tabId: string; text: string; onChange: (t: string) => void }) {
  const L = useL();
  const lang = useSettings((s) => (s.lang === "en" ? "en" : "pt"));
  const [view, setView] = useState<View>("chen");
  const model = useMemo(() => parseMer(text), [text]);
  const mapped = useMemo(() => (model.errors.length ? null : mapModel(model, lang)), [model, lang]);
  const ddl = useMemo(() => (mapped ? toDdl(mapped.logical, mapped.cascade) : ""), [mapped]);
  void tabId;
  const tabs: [View, string][] = [["chen", L("Conceitual (Chen)", "Conceptual (Chen)")], ["crow", L("Lógico (pé de galinha)", "Logical (crow's foot)")], ["sql", "SQL"]];
  return (
    <div className="mer-work">
      <div className="editor-col panel">
        <div className="editor-wrap">
          <Editor />
        </div>
      </div>
      <div className="mer-right panel">
        <div className="sql-rtabs">
          {tabs.map(([k, label]) => (
            <button key={k} className={view === k ? "on" : ""} onClick={() => setView(k)}>
              {label}
            </button>
          ))}
          <span className="grow" />
          {mapped && (
            <button className="sql-link" onClick={() => { newTab(ddl, "modelo.sql", undefined, "sql"); useApp.getState().set({ mode: "sql" }); }}>
              {L("Abrir como .sql", "Open as .sql")}
            </button>
          )}
        </div>
        <div className="sql-rbody er-wrap">
          {view === "chen" && <ChenDiagram model={model} onMove={(n, x, y) => onChange(setPos(text, n, x, y))} />}
          {view === "crow" && (mapped ? <CrowDiagram model={mapped.logical} /> : <div className="sql-empty">{L("Corrija os erros do modelo.", "Fix the model's errors.")}</div>)}
          {view === "sql" && <pre className="mer-ddl">{ddl || L("-- corrija os erros do modelo", "-- fix the model's errors")}</pre>}
          {!model.entities.length && <div className="sql-empty">{L("Escreva entidades e relacionamentos à esquerda.", "Write entities and relationships on the left.")}</div>}
        </div>
        {model.errors.length > 0 && <div className="mer-err">{model.errors.map((e) => (e.line ? `${L("linha", "line")} ${e.line}: ${e.msg}` : e.msg)).join(" · ")}</div>}
        {view === "crow" && mapped && (
          <ol className="mer-steps">
            {mapped.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
