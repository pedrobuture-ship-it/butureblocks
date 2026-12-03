// A área de trabalho do modo Circuitos: o caderno de um lado e a bancada do outro.
import { useMemo, useRef, useState } from "react";
import { getItem } from "@/learn/tracks";
import { activeTab, useApp } from "@/store/app";
import { setDoc } from "@/store/actions";
import { Bench } from "./Bench";
import { Notebook } from "./Notebook";
import { useCircRun } from "./exercise";
import { parseCir } from "./doc";
import { Session } from "./session";
import "./circ.css";

const SPLIT_KEY = "buture.circ.split";
const loadSplit = (): number => {
  const n = Number(localStorage.getItem(SPLIT_KEY));
  return Number.isFinite(n) && n >= 0.25 && n <= 0.75 ? n : 0.42;
};

export function CircWork() {
  const [frac, setFrac] = useState(loadSplit);
  const box = useRef<HTMLDivElement>(null);
  /** Arrasta a divisória entre o caderno e a bancada. */
  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    let last = frac;
    const move = (ev: PointerEvent) => {
      last = Math.max(0.25, Math.min(0.75, (ev.clientX - r.left) / r.width));
      setFrac(last);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      localStorage.setItem(SPLIT_KEY, String(last));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const tab = useApp((s) => activeTab(s));
  const item = getItem(tab.learnId);
  const ex = item?.kind === "circuit" ? item : null;
  const revealed = useCircRun((s) => (ex ? !!s.revealed[ex.id] : true));
  const analyze = ex?.type === "analyze";
  const session = useMemo(() => new Session(parseCir(tab.doc).doc), [tab.doc]);
  return (
    <div className="circ-work" ref={box} style={{ gridTemplateColumns: `minmax(0, ${frac}fr) 6px minmax(0, ${1 - frac}fr)` }}>
      <div className="circ-half circ-left">
        <Notebook key={tab.learnId ?? tab.id} nbKey={tab.learnId ?? `tab-${tab.id}`} session={session} locked={analyze && !revealed} />
      </div>
      <div className="circ-split" onPointerDown={startDrag} onDoubleClick={() => { setFrac(0.42); localStorage.removeItem(SPLIT_KEY); }} role="separator" aria-orientation="vertical" title="Arraste para redimensionar" />
      <div className="circ-half circ-right">
        <Bench key={tab.id} text={tab.doc} onChange={(t) => setDoc(tab.id, t)} readOnly={analyze} allowed={ex?.allowed} reveal={!analyze || revealed} resetKey={tab.id} />
      </div>
    </div>
  );
}
