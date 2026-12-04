// A área de resultados: grade, mensagens e plano (e o diagrama do banco).
import { useMemo } from "react";
import { useLang } from "@/circ/useL";
import { useSettings } from "@/store/settings";
import { friendlyError } from "./errors";
import { PlanTree } from "./PlanTree";
import { SchemaDiagram } from "./er/SchemaDiagram";
import { useSql, type ResultTab } from "./store";
import type { StmtResult } from "./types";

const NUMERIC = new Set(["integer", "bigint", "smallint", "numeric", "real", "double precision"]);
const SHOW = 500;

function Grid({ r }: { r: StmtResult }) {
  const lang = useLang();
  const rows = r.rows.slice(0, SHOW);
  return (
    <div className="sql-grid-wrap">
      <table className="sql-grid">
        <thead>
          <tr>
            <th className="rn">#</th>
            {r.cols.map((c, i) => (
              <th key={i}>
                {c.name}
                <small>{c.type}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="rn">{i + 1}</td>
              {row.map((v, j) => (
                <td key={j} className={`${v === null ? "null" : ""} ${NUMERIC.has(r.cols[j]?.type ?? "") ? "num" : ""}`}>
                  {v === null ? "NULL" : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {(r.affected > SHOW || r.truncated) && <div className="sql-more">{lang === "en" ? `Showing the first ${SHOW} of ${r.affected} rows.` : `Mostrando as ${SHOW} primeiras de ${r.affected} linhas.`}</div>}
    </div>
  );
}

export function copyCsv(r: StmtResult): string {
  const esc = (v: string | null) => (v === null ? "" : /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [r.cols.map((c) => esc(c.name)).join(","), ...r.rows.map((row) => row.map(esc).join(","))].join("\n");
}

export function ResultPane() {
  const lang = useLang();
  const s = useSql();
  const t = (pt: string, en: string) => (lang === "en" ? en : pt);
  const rowsIdx = useMemo(() => s.results.map((r, i) => (r.kind === "rows" ? i : -1)).filter((i) => i >= 0), [s.results]);
  const cur = s.results[s.pick]?.kind === "rows" ? (s.results[s.pick] as StmtResult) : null;
  const total = s.results.reduce((a, r) => a + r.ms, 0);
  const tabs: [ResultTab, string][] = [["result", t("Resultado", "Result")], ["msg", t("Mensagens", "Messages")], ["plan", t("Plano", "Plan")], ["er", t("Diagrama", "Diagram")]];
  void useSettings;
  return (
    <div className="sql-results panel">
      <div className="sql-rtabs">
        {tabs.map(([k, label]) => (
          <button key={k} className={s.tab === k ? "on" : ""} onClick={() => s.set({ tab: k })}>
            {label}
            {k === "msg" && s.results.some((r) => r.kind === "error") && <span className="rbad">●</span>}
          </button>
        ))}
        <span className="grow" />
        {s.tab === "result" && rowsIdx.length > 1 && (
          <span className="sql-pick">
            {rowsIdx.map((i, n) => (
              <button key={i} className={s.pick === i ? "on" : ""} onClick={() => s.set({ pick: i })}>
                {n + 1}
              </button>
            ))}
          </span>
        )}
        {cur && (
          <>
            <span className="sql-stat">
              {cur.affected} {t("linhas", "rows")} · {cur.ms.toFixed(1)} ms
            </span>
            <button className="sql-link" onClick={() => void navigator.clipboard?.writeText(copyCsv(cur))}>
              CSV
            </button>
          </>
        )}
        {s.busy && <span className="sql-stat">…</span>}
      </div>
      <div className="sql-rbody">
        {s.tab === "result" &&
          (cur ? <Grid r={cur} /> : <div className="sql-empty">{s.results.length ? t("Nenhuma consulta devolveu linhas. Veja Mensagens.", "No query returned rows. See Messages.") : t("Escreva uma consulta e execute (F5; Ctrl+Enter roda só a instrução do cursor).", "Write a query and run it (F5; Ctrl+Enter runs just the statement at the cursor).")}</div>)}
        {s.tab === "msg" && (
          <div className="sql-msgs">
            {s.results.length === 0 && <div className="sql-empty">{t("Sem mensagens ainda.", "No messages yet.")}</div>}
            {s.results.map((r, i) => {
              const f = r.error ? friendlyError(r.error, lang) : null;
              return (
                <div key={i} className={`sql-msg ${r.kind}`}>
                  <code>{r.sql.replace(/\s+/g, " ").slice(0, 110)}</code>
                  {f ? (
                    <div>
                      <b>{f.title}</b>
                      {f.tip && <div className="tip">{f.tip}</div>}
                      {f.title !== r.error?.message && <div className="raw">{r.error?.code} · {r.error?.message}</div>}
                    </div>
                  ) : (
                    <div>
                      {r.kind === "rows" ? `SELECT ${r.affected}` : r.tag} · {r.ms.toFixed(1)} ms
                    </div>
                  )}
                </div>
              );
            })}
            {s.results.length > 1 && <div className="sql-foot">{t("Total", "Total")}: {total.toFixed(1)} ms</div>}
          </div>
        )}
        {s.tab === "plan" && (s.planErr ? <div className="sql-msg error">{s.planErr}</div> : <PlanTree plan={s.plan} />)}
        {s.tab === "er" && <SchemaDiagram />}
      </div>
    </div>
  );
}
