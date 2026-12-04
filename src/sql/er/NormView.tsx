// O exercício de normalização: as dependências funcionais e os campos de resposta, corrigidos pelo algoritmo.
import { Check, Lightbulb, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Markdown } from "@/learn/Markdown";
import type { NormEx } from "@/learn/types";
import { useL } from "@/circ/useL";
import { completeItem } from "@/store/actions";
import { useProgress } from "@/store/progress";
import { closure, fmtFd, keys, normalForm, parseFds, sameList, sameSet, synth3nf } from "./norm";

export function answerOf(ex: NormEx, a: NormEx["asks"][number]): string | string[] {
  const fds = parseFds(ex.fds);
  if (a.type === "closure") return closure((a.of ?? "").replace(/[^A-Za-z]/g, ""), fds);
  if (a.type === "keys") return keys(ex.attrs, fds);
  if (a.type === "nf") return normalForm(ex.attrs, fds);
  return synth3nf(ex.attrs, fds);
}
export function isRight(ex: NormEx, a: NormEx["asks"][number], v: string): boolean {
  const want = answerOf(ex, a);
  if (a.type === "closure") return sameSet(v, want as string);
  if (a.type === "nf") return v.trim().toUpperCase() === want;
  return sameList(v, want as string[]);
}
const show = (w: string | string[]): string => (Array.isArray(w) ? w.join("; ") : w);

export function NormView({ ex }: { ex: NormEx }) {
  const L = useL();
  const done = useProgress((s) => s.completed.includes(ex.id));
  const fds = useMemo(() => parseFds(ex.fds), [ex.fds]);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [res, setRes] = useState<Record<string, boolean> | null>(null);
  const [shown, setShown] = useState(false);
  const check = () => {
    useProgress.getState().noteTry(ex.id);
    const r = Object.fromEntries(ex.asks.map((a) => [a.id, isRight(ex, a, ans[a.id] ?? "")]));
    setRes(r);
    if (Object.values(r).every(Boolean)) completeItem(ex.id);
  };
  return (
    <>
      <p className="circ-kind">
        <span className="chip">{L("Normalização", "Normalization")}</span>
      </p>
      <Markdown source={ex.brief} />
      <div className="norm-box">
        <div>R({ex.attrs.split("").join(", ")})</div>
        {fds.map((f, i) => (
          <div key={i}>{fmtFd(f)}</div>
        ))}
      </div>
      <div className="circ-asks">
        {ex.asks.map((a) => (
          <div key={a.id} className={`circ-ask ${res ? (res[a.id] ? "ok" : "bad") : ""}`}>
            <label>
              <span className="lbl">{a.label}</span>
              <span className="field">
                {a.type === "nf" ? (
                  <select value={ans[a.id] ?? ""} onChange={(e) => setAns({ ...ans, [a.id]: e.target.value })}>
                    <option value="">—</option>
                    {["1FN", "2FN", "3FN", "FNBC"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={ans[a.id] ?? ""}
                    spellCheck={false}
                    placeholder={a.type === "closure" ? L("letras, ex.: ABD", "letters, e.g. ABD") : L("separe com ; ex.: AB; CD", "separate with ; e.g. AB; CD")}
                    onChange={(e) => setAns({ ...ans, [a.id]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && check()}
                  />
                )}
              </span>
            </label>
            {res && (
              <div className="res">
                {res[a.id] ? <Check size={14} /> : <X size={14} />} {res[a.id] ? L("Certo.", "Correct.") : L("Não bate. Reveja as dependências.", "That does not match. Recheck the dependencies.")}
                {shown && !res[a.id] && <span className="want"> {L("Resposta", "Answer")}: {show(answerOf(ex, a))}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(ex.id)}>
        <summary>
          <Lightbulb size={14} /> {L("Dica", "Hint")}
        </summary>
        <Markdown source={ex.hint} />
      </details>
      <div className="circ-actions">
        <button className="btn primary" disabled={done} onClick={check}>
          <Check size={15} /> {done ? L("Concluído", "Done") : L("Conferir", "Check")}
        </button>
        {!done && (
          <button className="btn" onClick={() => { useProgress.getState().noteHint(ex.id); setShown(true); if (!res) setRes({}); }}>
            {L("Ver respostas", "Show answers")}
          </button>
        )}
      </div>
    </>
  );
}
