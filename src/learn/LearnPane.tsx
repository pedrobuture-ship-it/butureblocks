import { ArrowDown, ArrowUp, Check, FlaskConical, Lightbulb, Play, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import { SqlView } from "@/sql/SqlView";
import { TxView } from "@/sql/tx/TxView";
import { NormView } from "@/sql/er/NormView";
import { CircuitView } from "@/circ/CircuitView";
import { useT } from "@/lib/i18n";
import { useSettings } from "@/store/settings";
import { loc, trackTitle } from "./localize";
import { closeReading, completeItem, confirmLab, finishSynthetic, moduleOf, openItem, runLab, testItem } from "@/store/actions";
import { isChallenge, isReview } from "./synthetic";
import { useApp, type LabPoint } from "@/store/app";
import { useProgress } from "@/store/progress";
import { curveOf } from "./fit";
import { Inline, Markdown } from "./Markdown";
import { trackOf } from "./tracks";
import { COMPLEXITIES, type Item, type Lab, type Program, type Question, type Quiz } from "./types";

/* ───────────── quiz ───────────── */

type Answer = number | string | string[] | undefined;

const scramble = (items: string[]): string[] => (items.length > 1 ? [...items].reverse() : items);

function isRight(q: Question, a: Answer): boolean {
  if (q.type === "choice") return a === q.answer;
  if (q.type === "num") return typeof a === "string" && a.trim() !== "" && Number(a.replace(",", ".")) === q.answer;
  return Array.isArray(a) && a.length === q.items.length && a.every((x, i) => x === q.items[i]);
}

export function QuizView({ quiz }: { quiz: Quiz }) {
  const t = useT();
  const done = useProgress((s) => s.completed.includes(quiz.id));
  const [ans, setAns] = useState<Record<number, Answer>>({});
  const [checked, setChecked] = useState(false);
  const orderOf = (i: number, q: Question): string[] => {
    const a = ans[i];
    return Array.isArray(a) ? a : q.type === "order" ? scramble(q.items) : [];
  };
  const results = quiz.questions.map((q, i) => isRight(q, q.type === "order" ? orderOf(i, q) : ans[i]));
  const all = results.every(Boolean);

  const synthetic = isChallenge(quiz.id) || isReview(quiz.id);
  const right = results.filter(Boolean).length;
  // desafio e revisão valem uma vez por rodada; "de novo" começa outra
  const [scored, setScored] = useState(false);
  const check = () => {
    setChecked(true);
    if (synthetic) {
      if (!scored) {
        setScored(true);
        finishSynthetic(quiz.id, right, quiz.questions.length);
      }
      return;
    }
    useProgress.getState().noteTry(quiz.id);
    if (all) completeItem(quiz.id);
  };
  const reset = () => {
    setAns({});
    setChecked(false);
    setScored(false);
  };
  const move = (i: number, q: Question, from: number, to: number) => {
    const list = [...orderOf(i, q)];
    const [x] = list.splice(from, 1);
    if (x === undefined) return;
    list.splice(to, 0, x);
    setAns({ ...ans, [i]: list });
    setChecked(false);
  };

  return (
    <div className="quiz">
      {quiz.questions.map((q, i) => (
        <div key={i} className={`qcard ${checked ? (results[i] ? "right" : "wrong") : ""}`}>
          <p className="qtext">
            <span className="qn">{i + 1}</span>
            <Inline text={q.q} />
          </p>
          {q.type === "choice" && (
            <div className="qopts">
              {q.options.map((o, j) => (
                <label key={j} className={ans[i] === j ? "sel" : ""}>
                  <input type="radio" name={`q${i}`} checked={ans[i] === j} onChange={() => { setAns({ ...ans, [i]: j }); setChecked(false); }} />
                  <Inline text={o} />
                </label>
              ))}
            </div>
          )}
          {q.type === "num" && (
            <input
              className="qnum"
              inputMode="decimal"
              placeholder="resposta"
              value={typeof ans[i] === "string" ? (ans[i] as string) : ""}
              onChange={(e) => { setAns({ ...ans, [i]: e.target.value }); setChecked(false); }}
            />
          )}
          {q.type === "order" && (
            <ol className="qorder">
              {orderOf(i, q).map((x, j, arr) => (
                <li key={x}>
                  <span>{x}</span>
                  <button className="ibtn" aria-label="subir" disabled={j === 0} onClick={() => move(i, q, j, j - 1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button className="ibtn" aria-label="descer" disabled={j === arr.length - 1} onClick={() => move(i, q, j, j + 1)}>
                    <ArrowDown size={14} />
                  </button>
                </li>
              ))}
            </ol>
          )}
          {checked && (
            <p className="qexp">
              {results[i] ? <Check size={14} /> : <X size={14} />} <Inline text={q.explain} />
            </p>
          )}
        </div>
      ))}
      <div className="qbar">
        <button className="btn primary" onClick={check}>
          <Check size={15} /> {t("learn.check")}
        </button>
        {(checked || done) && (
          <button className="btn" onClick={reset}>
            <RotateCcw size={15} /> {t("learn.again")}
          </button>
        )}
        {checked && synthetic && <span className={all || (isChallenge(quiz.id) && right / quiz.questions.length >= 0.8) ? "ok" : "bad"}>{t("game.score", { r: right, t: quiz.questions.length })}</span>}
        {checked && !synthetic && <span className={all ? "ok" : "bad"}>{all ? t("learn.allRight") : t("learn.someWrong")}</span>}
        {checked && isChallenge(quiz.id) && right / quiz.questions.length < 0.8 && (
          <button className="btn" onClick={() => { const f = moduleOf(quiz.id); const first = f?.track.modules[f.idx]?.items[0]; if (first) openItem(first.id); }}>
            {t("game.reviewGo")}
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────────── exercício ───────────── */

function Results({ id }: { id: string }) {
  const t = useT();
  const run = useApp((s) => s.learnRun);
  if (!run || run.id !== id) return null;
  if (run.status === "running") return <p className="dim">…</p>;
  if (run.compileError) return <p className="bad">{t("mis.compileFirst")}</p>;
  return (
    <>
      {run.passed && <div className="banner good">{t("mis.allPassed")}</div>}
      <ul className="results">
        {run.results.map((r, i) => (
          <li key={i} className={r.ok ? "pass" : "fail"}>
            <span>
              {r.ok ? "✓" : "✕"} #{i + 1} {r.ok ? t("mis.passed") : t("mis.failed")}
            </span>
            {!r.ok && (
              <pre>
                {r.input && `${t("mis.input")}: ${r.input.trim()}\n`}
                {r.timedOut ? t("mis.timeout") : `${t("mis.expected")}: ${r.expected}\n${t("mis.got")}: ${r.got.trim() || "∅"}`}
              </pre>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function ProgramView({ p }: { p: Program }) {
  const t = useT();
  const running = useApp((s) => s.learnRun?.id === p.id && s.learnRun.status === "running");
  return (
    <>
      <p className="brief">
        <Inline text={p.brief} />
      </p>
      {p.perf && <p className="note">{t("learn.perf")}</p>}
      {p.leaks && <p className="note">{t("learn.leaks")}</p>}
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(p.id)}>
        <summary>
          <Lightbulb size={14} /> {t("mis.hint")}
        </summary>
        <p>
          <Inline text={p.hint} />
        </p>
      </details>
      <button className="btn primary wide" disabled={running} onClick={() => void testItem()}>
        <Play size={15} fill="currentColor" /> {t("mis.test")}
      </button>
      <Results id={p.id} />
    </>
  );
}

/* ───────────── laboratório ───────────── */

function LabChart({ points }: { points: LabPoint[] }) {
  const W = 440;
  const H = 240;
  const m = { l: 52, r: 74, t: 14, b: 34 };
  const pts = points.filter((p) => p.ops > 0 && p.n > 0);
  if (pts.length < 2) return null;
  const first = pts[0];
  if (!first) return null;
  const xs = pts.map((p) => Math.log10(p.n));
  const ys = pts.map((p) => Math.log10(p.ops));
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const span = Math.max(Math.max(...ys) - Math.min(...ys), 1);
  const y0 = Math.min(...ys) - span * 0.35;
  const y1 = Math.max(...ys) + span * 0.35;
  const X = (v: number) => m.l + ((v - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
  const Y = (v: number) => H - m.b - ((v - y0) / (y1 - y0 || 1)) * (H - m.t - m.b);
  const lastN = pts[pts.length - 1]?.n ?? 0;
  const curves = COMPLEXITIES.filter((c) => c !== "O(2ⁿ)" || lastN <= 60).map((c) => {
    const f = curveOf(c);
    const base = first.ops / f(first.n);
    const ptsC = pts.map((p) => [X(Math.log10(p.n)), Y(Math.log10(Math.max(base * f(p.n), 1e-9)))] as const);
    return { c, d: ptsC.map(([x, y]) => `${x},${y}`).join(" "), end: ptsC[ptsC.length - 1] ?? ([0, 0] as const) };
  });
  // rótulos no fim de cada curva, afastados entre si para não se sobrepor
  const labels = curves
    .filter(({ end }) => end[1] > m.t && end[1] < H - m.b)
    .sort((p, q) => p.end[1] - q.end[1])
    .reduce<{ c: string; x: number; y: number }[]>((acc, { c, end }) => {
      const prev = acc[acc.length - 1];
      acc.push({ c, x: end[0], y: prev && end[1] - prev.y < 11 ? prev.y + 11 : end[1] });
      return acc;
    }, []);
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico de operações por tamanho de entrada, em escala logarítmica">
      <defs>
        <clipPath id="plot">
          <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} />
        </clipPath>
      </defs>
      <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} className="cplot" />
      <g clipPath="url(#plot)">
        {curves.map(({ c, d }) => (
          <polyline key={c} points={d} className="cref" />
        ))}
      </g>
      <polyline points={pts.map((p) => `${X(Math.log10(p.n))},${Y(Math.log10(p.ops))}`).join(" ")} className="cline" />
      {pts.map((p) => (
        <circle key={p.n} cx={X(Math.log10(p.n))} cy={Y(Math.log10(p.ops))} r={3.5} className="cdot" />
      ))}
      {labels.map(({ c, x, y }) => (
        <text key={c} x={x + 5} y={y + 4} className="clabel">
          {c}
        </text>
      ))}
      {pts.map((p, i) => (i % 2 === 0 || i === pts.length - 1 ? (
        <text key={p.n} x={X(Math.log10(p.n))} y={H - m.b + 15} textAnchor="middle" className="caxis">
          {p.n >= 1000 ? `${p.n / 1000}k` : p.n}
        </text>
      ) : null))}
      <text x={m.l + (W - m.l - m.r) / 2} y={H - 4} textAnchor="middle" className="caxis">
        n (escala log)
      </text>
      <text x={12} y={m.t + (H - m.t - m.b) / 2} textAnchor="middle" className="caxis" transform={`rotate(-90 12 ${m.t + (H - m.t - m.b) / 2})`}>
        operações (log)
      </text>
    </svg>
  );
}

function LabView({ l }: { l: Lab }) {
  const t = useT();
  const run = useApp((s) => (s.learnRun?.id === l.id ? s.learnRun : null));
  const [choice, setChoice] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "bad"; text: string } | null>(null);
  const points = run?.points ?? [];
  const confirm = () => {
    if (points.length === 0 || run?.error) return setMsg({ kind: "bad", text: t("learn.lab.first") });
    const r = confirmLab(choice);
    setMsg(r === "ok" ? { kind: "ok", text: t("learn.lab.ok") } : { kind: "bad", text: r === "choice" ? t("learn.lab.choice") : t("learn.lab.measure") });
  };
  return (
    <>
      <p className="brief">
        <Inline text={l.brief} />
      </p>
      <details className="hint" onToggle={(e) => e.currentTarget.open && useProgress.getState().noteHint(l.id)}>
        <summary>
          <Lightbulb size={14} /> {t("mis.hint")}
        </summary>
        <p>
          <Inline text={l.hint} />
        </p>
      </details>
      <button className="btn primary wide" disabled={run?.status === "running"} onClick={() => { setMsg(null); void runLab(); }}>
        <FlaskConical size={15} /> {t("learn.measure")}
      </button>
      {run?.compileError && <p className="bad">{t("mis.compileFirst")}</p>}
      {run?.error && <p className="bad">{run.error}</p>}
      {points.length > 0 && (
        <>
          <LabChart points={points} />
          <table className="ptable">
            <thead>
              <tr>
                <th>n</th>
                <th>{t("learn.ops")}</th>
                <th>{t("learn.time")}</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.n}>
                  <td>{p.n}</td>
                  <td>{p.ops}</td>
                  <td>{p.ms} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="classify">
            <label>
              {t("learn.classify")}
              <select value={choice} onChange={(e) => setChoice(e.target.value)}>
                <option value="">—</option>
                {COMPLEXITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn primary" disabled={!choice} onClick={confirm}>
              <Check size={15} /> {t("learn.confirm")}
            </button>
          </div>
          {msg && <div className={msg.kind === "ok" ? "banner good" : "note bad"}>{msg.text}</div>}
        </>
      )}
    </>
  );
}

/* ───────────── painel ───────────── */

export function LearnPane({ item: rawItem, full }: { item: Item; full: boolean }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const item = loc(rawItem, lang);
  const done = useProgress((s) => s.completed.includes(item.id));
  const track = useMemo(() => trackOf(item.id), [item.id]);
  return (
    <section className={`learn panel ${full ? "full" : ""}`}>
      <header className="lhead">
        <div>
          <span className="tk">{track ? trackTitle(track, lang) : ""}</span>
          <h2>{item.title}</h2>
        </div>
        <div className="lmeta">
          {done && (
            <span className="ok">
              <Check size={14} /> {t("learn.done")}
            </span>
          )}
          {item.xp > 0 && <span className="chip">+{item.xp} XP</span>}
          {full && (
            <button className="btn small" onClick={closeReading}>
              <X size={14} /> {t("learn.close")}
            </button>
          )}
        </div>
      </header>
      <div className="lbody">
        {item.kind === "lesson" && (
          <>
            <Markdown source={item.body} />
            <button className="btn primary" disabled={done} onClick={() => completeItem(item.id)}>
              <Check size={15} /> {done ? t("learn.read") : t("learn.markRead")}
            </button>
          </>
        )}
        {item.kind === "quiz" && <QuizView key={item.id} quiz={item} />}
        {item.kind === "program" && <ProgramView p={item} />}
        {item.kind === "lab" && <LabView key={item.id} l={item} />}
        {item.kind === "circuit" && <CircuitView key={item.id} ex={item} />}
        {item.kind === "sql" && <SqlView key={item.id} ex={item} />}
        {item.kind === "tx" && <TxView key={item.id} ex={item} />}
        {item.kind === "norm" && <NormView key={item.id} ex={item} />}
      </div>
    </section>
  );
}
