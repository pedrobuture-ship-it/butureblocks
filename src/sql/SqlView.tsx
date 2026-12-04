// O painel do exercício de SQL: enunciado, dica, solução e a conferência.
import { Check, Database, Eye, Lightbulb, X } from "lucide-react";
import { useState } from "react";
import { Markdown } from "@/learn/Markdown";
import type { SqlEx } from "@/learn/types";
import { useL } from "@/circ/useL";
import { useProgress } from "@/store/progress";
import { checkSql, restoreDb } from "./actions";
import { useSql } from "./store";

const KIND: Record<SqlEx["type"], [string, string]> = {
  query: ["Consulta", "Query"],
  dml: ["Alterar dados", "Change data"],
  ddl: ["Criar esquema", "Create schema"],
  plan: ["Plano de execução", "Execution plan"],
  access: ["Acesso", "Access"],
};

export function SqlView({ ex }: { ex: SqlEx }) {
  const L = useL();
  const done = useProgress((s) => s.completed.includes(ex.id));
  const grade = useSql((s) => s.grade);
  const busy = useSql((s) => s.busy);
  const [shown, setShown] = useState(false);
  const k = KIND[ex.type];
  return (
    <>
      <p className="circ-kind">
        <span className="chip">{L(k[0], k[1])}</span> <span className="chip">{ex.db}</span>
      </p>
      <Markdown source={ex.brief} />
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(ex.id)}>
        <summary>
          <Lightbulb size={14} /> {L("Dica", "Hint")}
        </summary>
        <Markdown source={ex.hint} />
      </details>
      <div className="circ-actions">
        <button className="btn primary" disabled={busy} onClick={() => void checkSql()}>
          <Check size={15} /> {L("Conferir", "Check")}
        </button>
        <button className="btn" disabled={busy} onClick={() => void restoreDb()}>
          <Database size={15} /> {L("Restaurar banco", "Restore database")}
        </button>
        {!done && (
          <button
            className="btn"
            title={L("Mostra a solução (conta como dica)", "Shows the solution (counts as a hint)")}
            onClick={() => {
              useProgress.getState().noteHint(ex.id);
              setShown(true);
            }}
          >
            <Eye size={15} /> {L("Ver solução", "Show solution")}
          </button>
        )}
      </div>
      {grade && (grade.ok ? <div className="banner good">{L("Certo! Sua resposta bate com a esperada, também numa base com outros dados.", "Correct! Your answer matches, also on a database with different data.")}</div> : (
        <ul className="circ-checks sql-bad">
          {grade.msgs.map((m, i) => (
            <li key={i} className="bad">
              <X size={14} />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      ))}
      {(shown || done) && (
        <details className="hint" open={shown}>
          <summary>{L("Uma solução", "A solution")}</summary>
          <pre className="sql-sol">{ex.solution.trim()}</pre>
        </details>
      )}
    </>
  );
}
