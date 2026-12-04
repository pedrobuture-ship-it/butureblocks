// O exercício de transações: duas sessões lado a lado, passo a passo, e as perguntas sobre o que acontece.
import { Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Markdown } from "@/learn/Markdown";
import type { TxEx } from "@/learn/types";
import { useL } from "@/circ/useL";
import { completeItem } from "@/store/actions";
import { useSettings } from "@/store/settings";
import { useProgress } from "@/store/progress";
import { parseStep, run, type Iso } from "./model";

const ISO: Record<Iso, string> = { rc: "READ COMMITTED", rr: "REPEATABLE READ", ser: "SERIALIZABLE" };

export function TxView({ ex }: { ex: TxEx }) {
  const L = useL();
  const done = useProgress((s) => s.completed.includes(ex.id));
  const [iso, setIso] = useState<[Iso, Iso]>(ex.iso);
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const steps = useMemo(() => ex.steps.map(parseStep), [ex.steps]);
  const lang = useSettings((s) => s.lang);
  const res = useMemo(() => run(steps, iso, ex.init, lang), [steps, iso, ex.init, lang]);
  const frame = at >= 0 ? res.frames[at] : null;
  const shown = at >= 0 ? res.events.filter((e) => e.step <= at) : [];
  const keys = Object.keys(ex.init).concat(Object.keys(frame?.committed ?? {}).filter((k) => !(k in ex.init)), Object.keys(frame?.pending ?? {}).filter((k) => !(k in ex.init) && !(k in (frame?.committed ?? {}))));
  const allRight = ex.qs.length > 0 && ex.qs.every((q, i) => picked[i] === q.answer);

  const check = () => {
    useProgress.getState().noteTry(ex.id);
    setChecked(true);
    if (allRight) completeItem(ex.id);
  };
  return (
    <>
      <p className="circ-kind">
        <span className="chip">{L("Transações", "Transactions")}</span>
      </p>
      <Markdown source={ex.brief} />
      <div className="tx-iso">
        {([0, 1] as const).map((i) => (
          <label key={i}>
            T{i + 1}
            <select value={iso[i]} onChange={(e) => { const n: [Iso, Iso] = [...iso]; n[i] = e.target.value as Iso; setIso(n); setChecked(false); }}>
              {(Object.keys(ISO) as Iso[]).map((k) => (
                <option key={k} value={k}>{ISO[k]}</option>
              ))}
            </select>
          </label>
        ))}
        <button className="btn small" onClick={() => { setIso(ex.iso); setAt(-1); }} title={L("Volta ao isolamento original", "Back to the original isolation")}>
          <RotateCcw size={13} />
        </button>
      </div>
      <table className="tx-grid">
        <thead>
          <tr>
            <th>#</th>
            <th>T1</th>
            <th>T2</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((s, i) => (
            <tr key={i} className={i === at ? "cur" : i > at ? "later" : ""}>
              <td>{i + 1}</td>
              <td>{s.s === 1 ? <code>{s.text}</code> : ""}</td>
              <td>{s.s === 2 ? <code>{s.text}</code> : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tx-ctl">
        <button className="btn small" disabled={at < 0} onClick={() => setAt(at - 1)}>
          <ChevronLeft size={14} /> {L("Voltar", "Back")}
        </button>
        <span>{at < 0 ? L("início", "start") : `${L("passo", "step")} ${at + 1}/${steps.length}`}</span>
        <button className="btn small primary" disabled={at >= steps.length - 1} onClick={() => setAt(at + 1)}>
          {L("Avançar", "Next")} <ChevronRight size={14} />
        </button>
      </div>
      <div className="tx-state">
        <table>
          <thead>
            <tr>
              <th>{L("linha", "row")}</th>
              <th>{L("confirmado", "committed")}</th>
              <th>{L("ainda não confirmado", "uncommitted")}</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const c = at < 0 ? ex.init[k] : frame?.committed[k];
              const p = frame?.pending[k];
              return (
                <tr key={k}>
                  <td><b>{k}</b></td>
                  <td>{c ?? "∅"}</td>
                  <td>{p ? `T${p.s}: ${p.val}` : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {frame && (
          <div className="tx-st">
            T1: {frame.state[0]}{frame.waiting.includes(1) ? " ⏳" : ""} · T2: {frame.state[1]}{frame.waiting.includes(2) ? " ⏳" : ""}
          </div>
        )}
      </div>
      <ul className="tx-log">
        {shown.map((e, i) => (
          <li key={i} className={e.kind}>
            <b>T{e.s}</b> {e.text}
          </li>
        ))}
      </ul>
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(ex.id)}>
        <summary>
          <Lightbulb size={14} /> {L("Dica", "Hint")}
        </summary>
        <Markdown source={ex.hint} />
      </details>
      {ex.qs.map((q, i) => (
        <div key={i} className={`tx-q ${checked ? (picked[i] === q.answer ? "ok" : "bad") : ""}`}>
          <p><b>{i + 1}.</b> {q.q}</p>
          {q.options.map((o, j) => (
            <label key={j}>
              <input type="radio" name={`${ex.id}-${i}`} checked={picked[i] === j} onChange={() => { setPicked({ ...picked, [i]: j }); setChecked(false); }} /> {o}
            </label>
          ))}
          {checked && (
            <div className="res">
              {picked[i] === q.answer ? <Check size={14} /> : <X size={14} />} {picked[i] === q.answer ? q.explain : L("Não é essa. Avance os passos e olhe o log.", "Not that one. Step through and read the log.")}
            </div>
          )}
        </div>
      ))}
      <div className="circ-actions">
        {ex.qs.length > 0 ? (
          <button className="btn primary" disabled={done || Object.keys(picked).length < ex.qs.length} onClick={check}>
            <Check size={15} /> {done ? L("Concluído", "Done") : L("Conferir", "Check")}
          </button>
        ) : (
          <button className="btn primary" disabled={done || at < steps.length - 1} onClick={() => completeItem(ex.id)}>
            <Check size={15} /> {done ? L("Concluído", "Done") : L("Vi o cenário inteiro", "I saw the whole scenario")}
          </button>
        )}
      </div>
      {checked && allRight && <div className="banner good">{L("Certo! Troque o isolamento acima e veja como o resultado muda.", "Correct! Change the isolation above and see how the result changes.")}</div>}
    </>
  );
}
