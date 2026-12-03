// O painel do exercício de circuito: enunciado, campos de resposta (ou lista de exigências do projeto) e a conferência.
import { Check, Dices, Lightbulb, LockOpen, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Inline, Markdown } from "@/learn/Markdown";
import type { CircuitEx } from "@/learn/types";
import { activeTab, useApp } from "@/store/app";
import { completeItem } from "@/store/actions";
import { useProgress } from "@/store/progress";
import { fmtUnit } from "./num";
import { fill, gradeAsks, gradeChecks, instantiate, useCircRun } from "./exercise";
import { useSheetVars } from "./notes";
import { useL, useLang } from "./useL";

export function CircuitView({ ex }: { ex: CircuitEx }) {
  const L = useL();
  const lang = useLang();
  const done = useProgress((s) => s.completed.includes(ex.id));
  const seed = useCircRun((s) => s.seeds[ex.id] ?? s.seed(ex.id));
  const revealed = useCircRun((s) => !!s.revealed[ex.id]);
  const last = useCircRun((s) => s.last[ex.id]);
  const inst = useMemo(() => instantiate(ex, seed), [ex, seed]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const comma = lang === "pt";
  const open = revealed || done;

  const check = () => {
    useProgress.getState().noteTry(ex.id);
    const sheet = useSheetVars.getState().vars;
    const asks = ex.asks?.length ? gradeAsks(ex, inst, answers, sheet, open) : [];
    const doc = activeTab(useApp.getState()).doc;
    const checks = ex.checks?.length ? gradeChecks(ex, inst.values, doc) : [];
    useCircRun.getState().setLast(ex.id, { asks, checks });
    const all = asks.every((a) => a.ok) && checks.every((c) => c.ok) && asks.length + checks.length > 0;
    if (all) {
      useCircRun.getState().reveal(ex.id);
      completeItem(ex.id);
    }
  };
  const showAnswers = () => {
    useProgress.getState().noteHint(ex.id);
    useCircRun.getState().reveal(ex.id);
    if (ex.asks?.length) useCircRun.getState().setLast(ex.id, { asks: gradeAsks(ex, inst, answers, useSheetVars.getState().vars, true), checks: [] });
  };
  const again = () => {
    const n = useCircRun.getState().reroll(ex.id);
    const next = instantiate(ex, n);
    const id = useApp.getState().tabs.find((t) => t.learnId === ex.id)?.id;
    if (id) useApp.getState().updateTab(id, { doc: next.cir, saved: "" });
    setAnswers({});
  };

  const brief = fill(ex.brief, inst.values, comma);
  const kind = ex.type === "analyze" ? L("Análise", "Analysis") : ex.type === "design" ? L("Projeto", "Design") : L("Conserto", "Repair");
  const askRes = new Map((last?.asks ?? []).map((a) => [a.id, a]));
  const anyRes = (last?.asks.length ?? 0) + (last?.checks.length ?? 0) > 0;
  const allOk = anyRes && (last?.asks.every((a) => a.ok) ?? true) && (last?.checks.every((c) => c.ok) ?? true);

  return (
    <>
      <p className="circ-kind">
        <span className="chip">{kind}</span>
      </p>
      <Markdown source={brief} />
      {ex.asks && ex.asks.length > 0 && (
        <div className="circ-asks">
          {ex.asks.map((a) => {
            const r = askRes.get(a.id);
            return (
              <div key={a.id} className={`circ-ask ${r ? (r.ok ? "ok" : "bad") : ""}`}>
                <label>
                  <span className="lbl">
                    <Inline text={fill(a.label, inst.values, comma)} />
                  </span>
                  <span className="field">
                    <input
                      value={answers[a.id] ?? ""}
                      spellCheck={false}
                      inputMode="decimal"
                      placeholder={L("sua resposta, ex.: 4,7m ou = Ic", "your answer, e.g. 4.7m or = Ic")}
                      onChange={(e) => setAnswers({ ...answers, [a.id]: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && check()}
                    />
                    <b>{a.unit}</b>
                  </span>
                </label>
                {r && (
                  <div className="res">
                    {r.ok ? <Check size={14} /> : <X size={14} />}
                    {r.err ? r.err[lang] : r.ok ? L("Certo.", "Correct.") : L("Não bate. Reveja a conta (cuidado com as unidades e os prefixos).", "That does not match. Recheck the maths (mind the units and prefixes).")}
                    {r.want !== null && !r.ok && <span className="want"> {L("Valor correto", "Correct value")}: {fmtUnit(r.want, a.unit, 4, comma)}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {ex.checks && ex.checks.length > 0 && (
        <ul className="circ-checks">
          {ex.checks.map((c, i) => {
            const r = last?.checks[i];
            return (
              <li key={c.label} className={r ? (r.ok ? "ok" : "bad") : ""}>
                {r ? r.ok ? <Check size={14} /> : <X size={14} /> : <span className="dotl" />}
                <span>
                  <Inline text={fill(c.label, inst.values, comma)} />
                  {r?.value != null && <em> — {L("medi", "measured")}: {fmtUnit(r.value, ex.checks?.[i]?.expr.startsWith("i") ? "A" : ex.checks?.[i]?.expr.startsWith("p") ? "W" : "", 4, comma).trim()}</em>}
                  {r?.err && <em className="bad"> — {r.err[lang]}</em>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(ex.id)}>
        <summary>
          <Lightbulb size={14} /> {L("Dica", "Hint")}
        </summary>
        <p>
          <Inline text={fill(ex.hint, inst.values, comma)} />
        </p>
      </details>
      <div className="circ-actions">
        <button className="btn primary" onClick={check}>
          <Check size={15} /> {ex.type === "analyze" ? L("Conferir respostas", "Check answers") : L("Testar o circuito", "Test the circuit")}
        </button>
        {ex.type === "analyze" && !open && (
          <button className="btn" onClick={showAnswers} title={L("Mostra os valores certos e destrava os instrumentos (conta como dica)", "Shows the right values and unlocks the instruments (counts as a hint)")}>
            <LockOpen size={15} /> {L("Ver os instrumentos", "Show instruments")}
          </button>
        )}
        {ex.vars && open && (
          <button className="btn" onClick={again}>
            <Dices size={15} /> {L("Novo sorteio", "New values")}
          </button>
        )}
      </div>
      {allOk && <div className="banner good">{L("Tudo certo! Os instrumentos estão liberados: confira com a simulação.", "All correct! The instruments are unlocked: compare with the simulation.")}</div>}
    </>
  );
}
