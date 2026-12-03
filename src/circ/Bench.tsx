// A bancada: monte o circuito arrastando componentes da paleta, ligue com fios, edite os valores e veja a simulação.
import { PanelLeft, Eraser, FlipHorizontal2, Redo2, RotateCw, Trash2, Undo2, Cable, MousePointer2, Eye, ZoomIn } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, DEFS, GROUPS, presetFor, type PartDef, type PropDef } from "./catalog";
import { COLORS, LineChart, type Series } from "./charts";
import { boxOf, connect, parseCir, pinsOf, serialize, type Doc, type Part, type Rot, type Wire } from "./doc";
import { fmtEng, fmtUnit as fmtUnit4, parseNum } from "./num";
const fmtUnit = (x: number, unit: string, comma = true): string => fmtUnit4(x, unit, 4, comma);
import { Session, problemText } from "./session";
import { Symbol } from "./symbols";
import { useL, useLang } from "./useL";

const S = 20; // pixels por passo da grade, em zoom 1
const snap = (v: number): number => Math.round(v);

type Sel = { parts: Set<string>; wires: Set<number> };
const noSel = (): Sel => ({ parts: new Set(), wires: new Set() });

type Drag =
  | { k: "pan"; x: number; y: number; ox: number; oy: number }
  | { k: "move"; gx: number; gy: number; base: Doc; dx: number; dy: number }
  | { k: "wire"; from: [number, number]; to: [number, number]; click: boolean }
  | { k: "marquee"; x0: number; y0: number; x1: number; y1: number; add: boolean }
  | null;

function nextRef(doc: Doc, def: PartDef): string {
  let n = 1;
  const ids = new Set(doc.parts.map((p) => p.id));
  while (ids.has(`${def.ref}${n}`)) n++;
  return `${def.ref}${n}`;
}


function distSeg(px: number, py: number, w: Wire): number {
  const dx = w.x2 - w.x1;
  const dy = w.y2 - w.y1;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - w.x1) * dx + (py - w.y1) * dy) / l2));
  return Math.hypot(px - (w.x1 + t * dx), py - (w.y1 + t * dy));
}

/** Move as peças e leva junto os fios presos aos pinos delas (o fio vira um cotovelo se deixar de ser reto). */
function moveParts(doc: Doc, ids: Set<string>, dx: number, dy: number): Doc {
  if (dx === 0 && dy === 0) return doc;
  const moved = new Map<string, [number, number]>();
  for (const p of doc.parts) if (ids.has(p.id)) for (const q of pinsOf(p)) moved.set(`${q.x},${q.y}`, [q.x + dx, q.y + dy]);
  const wires: Wire[] = [];
  for (const w of doc.wires) {
    const a = moved.get(`${w.x1},${w.y1}`);
    const b = moved.get(`${w.x2},${w.y2}`);
    if (!a && !b) {
      wires.push(w);
      continue;
    }
    const p1: [number, number] = a ?? [w.x1, w.y1];
    const p2: [number, number] = b ?? [w.x2, w.y2];
    if (p1[0] === p2[0] || p1[1] === p2[1]) {
      if (p1[0] !== p2[0] || p1[1] !== p2[1]) wires.push({ x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] });
      continue;
    }
    // cotovelo: parte do ponto que ficou parado
    const fixed = a ? p2 : p1;
    const mv = a ? p1 : p2;
    wires.push({ x1: fixed[0], y1: fixed[1], x2: mv[0], y2: fixed[1] }, { x1: mv[0], y1: fixed[1], x2: mv[0], y2: mv[1] });
  }
  return { ...doc, parts: doc.parts.map((p) => (ids.has(p.id) ? { ...p, x: p.x + dx, y: p.y + dy } : p)), wires };
}

function labelOf(p: Part, lang: "pt" | "en"): string {
  const def = DEFS.get(p.type);
  const v = p.p.value;
  if (p.type === "LBL" || p.type === "GND") return "";
  const bits: string[] = [p.id];
  if (typeof v === "number" && def?.unit) bits.push(fmtUnit(v, def.unit, lang === "pt"));
  else if (typeof v === "number") bits.push(fmtEng(v, 4, lang === "pt"));
  if (p.type === "VG") bits.push(`${fmtEng(Number(p.p.amp), 3, lang === "pt")} V ${fmtEng(Number(p.p.freq), 3, lang === "pt")}Hz`);
  if (typeof p.p.model === "string" && !["simple", "ideal", "const07", "generic", "custom"].includes(p.p.model)) bits.push(p.p.model);
  if (p.type === "LED") bits.push(String(p.p.color));
  return bits.join("  ");
}

export interface BenchProps {
  text: string;
  onChange: (t: string) => void;
  /** só olhar */
  readOnly?: boolean;
  /** limita a paleta aos tipos pedidos (exercício de projeto) */
  allowed?: string[];
  /** libera os resultados (voltímetros, tabela, gráficos) */
  reveal?: boolean;
  resetKey: string;
}

export function Bench({ text, onChange, readOnly, allowed, reveal = true, resetKey }: BenchProps) {
  const L = useL();
  const lang = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const parsed = useMemo(() => parseCir(text), [text]);
  const doc = parsed.doc;
  const [draft, setDraft] = useState<Doc | null>(null);
  const shown = draft ?? doc;
  const [view, setView] = useState({ ox: 60, oy: 100, z: 1 });
  const [sel, setSel] = useState<Sel>(noSel);
  const [drag, setDrag] = useState<Drag>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [tool, setTool] = useState<"select" | "wire">("select");
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [ghost, setGhost] = useState<{ type: string; x: number; y: number } | null>(null);
  const [volts, setVolts] = useState(true);
  const [palOpen, setPalOpen] = useState(true);
  const [tab, setTab] = useState<"dc" | "tran" | "ac">("dc");
  const [hist, setHist] = useState<{ u: string[]; r: string[] }>({ u: [], r: [] });
  const clip = useRef<Doc | null>(null);

  /** Ajusta o zoom e a posição para o circuito caber na tela. */
  const fit = (d: Doc) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r || r.width < 50) return;
    if (d.parts.length + d.wires.length === 0) return setView({ ox: 60, oy: 100, z: 1 });
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const p of d.parts) {
      const b = boxOf(p);
      x0 = Math.min(x0, b[0]);
      y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[2]);
      y1 = Math.max(y1, b[3]);
    }
    for (const w of d.wires) {
      x0 = Math.min(x0, w.x1, w.x2);
      x1 = Math.max(x1, w.x1, w.x2);
      y0 = Math.min(y0, w.y1, w.y2);
      y1 = Math.max(y1, w.y1, w.y2);
    }
    // sobra à direita e em cima para os nomes e valores escritos ao lado das peças
    const padL = 2.5;
    const padR = 7;
    const padT = 3.5;
    const padB = 2.5;
    const bw = x1 - x0 + padL + padR;
    const bh = y1 - y0 + padT + padB;
    const z = Math.max(0.4, Math.min(1.8, r.width / (bw * S), r.height / (bh * S)));
    setView({ z, ox: (r.width - bw * S * z) / 2 + (padL - x0) * S * z, oy: (r.height - bh * S * z) / 2 + (padT - y0) * S * z });
  };
  // ao abrir (ou trocar) o circuito, ajusta a tela uma vez
  const fitted = useRef("");
  useEffect(() => {
    if (fitted.current === resetKey) return;
    const h = setTimeout(() => {
      fitted.current = resetKey;
      fit(parseCir(text).doc);
    }, 60);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const commit = (d: Doc) => {
    if (readOnly) return;
    const t = serialize(d);
    if (t === text) return;
    setHist((h) => ({ u: [...h.u.slice(-199), text], r: [] }));
    onChange(t);
  };
  const doUndo = () => {
    const t = hist.u[hist.u.length - 1];
    if (t === undefined) return;
    setHist({ u: hist.u.slice(0, -1), r: [...hist.r, text] });
    onChange(t);
  };
  const doRedo = () => {
    const t = hist.r[hist.r.length - 1];
    if (t === undefined) return;
    setHist({ u: [...hist.u, text], r: hist.r.slice(0, -1) });
    onChange(t);
  };

  /* ───── simulação ───── */
  const [simText, setSimText] = useState(text);
  useEffect(() => {
    const h = setTimeout(() => setSimText(text), 160);
    return () => clearTimeout(h);
  }, [text]);
  const session = useMemo(() => new Session(parseCir(simText).doc), [simText]);
  const op = useMemo(() => (reveal ? session.op() : null), [session, reveal]);
  const conn = useMemo(() => connect(shown), [shown]);
  const problem = problemText(session, lang);
  const tranData = useMemo(() => (reveal && tab === "tran" && session.built.instruments.some((i) => i.type === "SCOPE") ? session.tran() : null), [session, reveal, tab]);
  const acData = useMemo(() => {
    if (!reveal || tab !== "ac") return null;
    const b = session.built.instruments.find((i) => i.type === "BODE");
    if (!b) return null;
    const fs = session.sweep();
    return { fs, res: session.acAt(fs), inN: b.nodes[0] as number, outN: b.nodes[1] as number };
  }, [session, reveal, tab]);

  /* ───── coordenadas ───── */
  const toGrid = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return [0, 0];
    return [(e.clientX - r.left - view.ox) / (S * view.z), (e.clientY - r.top - view.oy) / (S * view.z)];
  };

  const hitPart = (gx: number, gy: number): Part | null => {
    for (let k = shown.parts.length - 1; k >= 0; k--) {
      const p = shown.parts[k] as Part;
      const b = boxOf(p);
      if (gx >= b[0] - 0.2 && gx <= b[2] + 0.2 && gy >= b[1] - 0.2 && gy <= b[3] + 0.2) return p;
    }
    return null;
  };
  const hitPin = (gx: number, gy: number): [number, number] | null => {
    let best: [number, number] | null = null;
    let bd = 0.45;
    const test = (x: number, y: number) => {
      const d = Math.hypot(gx - x, gy - y);
      if (d < bd) {
        bd = d;
        best = [x, y];
      }
    };
    for (const p of shown.parts) for (const q of pinsOf(p)) test(q.x, q.y);
    for (const w of shown.wires) {
      test(w.x1, w.y1);
      test(w.x2, w.y2);
    }
    return best;
  };
  const hitWire = (gx: number, gy: number): number => {
    let bi = -1;
    let bd = 0.3;
    shown.wires.forEach((w, k) => {
      const d = distSeg(gx, gy, w);
      if (d < bd) {
        bd = d;
        bi = k;
      }
    });
    return bi;
  };

  /* ───── edição ───── */
  const place = (type: string, x: number, y: number) => {
    const def = DEFS.get(type);
    if (!def || readOnly) return;
    const part: Part = { id: nextRef(doc, def), type, x, y, rot: 0, mir: false, p: { ...def.def } };
    commit({ ...doc, parts: [...doc.parts, part] });
    setSel({ parts: new Set([part.id]), wires: new Set() });
  };
  const deleteSel = () => {
    if (readOnly || (sel.parts.size === 0 && sel.wires.size === 0)) return;
    commit({ ...doc, parts: doc.parts.filter((p) => !sel.parts.has(p.id)), wires: doc.wires.filter((_, k) => !sel.wires.has(k)) });
    setSel(noSel());
  };
  /** Gira (R) ou espelha (F) as peças em torno do centro dos pinos, sem arrastar os fios: girar duas vezes ou espelhar
   *  inverte o sentido de uma peça sem desligá-la do circuito. */
  const rotateSel = (mirror: boolean) => {
    if (readOnly || sel.parts.size === 0) return;
    const center = (p: Part): [number, number] => {
      const ps = pinsOf(p);
      const xs = ps.map((q) => q.x);
      const ys = ps.map((q) => q.y);
      return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    };
    const parts = doc.parts.map((p) => {
      if (!sel.parts.has(p.id)) return p;
      const c0 = center(p);
      const np: Part = { ...p, ...(mirror ? { mir: !p.mir } : { rot: ((p.rot + 1) % 4) as Rot }) };
      const c1 = center(np);
      return { ...np, x: np.x + Math.round(c0[0] - c1[0]), y: np.y + Math.round(c0[1] - c1[1]) };
    });
    commit({ ...doc, parts });
  };
  const copySel = () => {
    if (sel.parts.size === 0) return;
    clip.current = { ...doc, parts: doc.parts.filter((p) => sel.parts.has(p.id)), wires: [] };
  };
  const paste = () => {
    const c = clip.current;
    if (!c || readOnly) return;
    const ids = new Set<string>();
    const add: Part[] = [];
    let cur: Doc = { ...doc };
    for (const p of c.parts) {
      const def = DEFS.get(p.type) as PartDef;
      const np: Part = { ...p, id: nextRef(cur, def), x: p.x + 2, y: p.y + 2, p: { ...p.p } };
      cur = { ...cur, parts: [...cur.parts, np] };
      add.push(np);
      ids.add(np.id);
    }
    commit(cur);
    setSel({ parts: ids, wires: new Set() });
  };

  /** Fio em L entre dois pontos: horizontal e depois vertical. */
  const wiresBetween = (a: [number, number], b: [number, number]): Wire[] => {
    if (a[0] === b[0] && a[1] === b[1]) return [];
    if (a[0] === b[0] || a[1] === b[1]) return [{ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }];
    return [
      { x1: a[0], y1: a[1], x2: b[0], y2: a[1] },
      { x1: b[0], y1: a[1], x2: b[0], y2: b[1] },
    ];
  };

  /* ───── ponteiro ───── */
  const onPointerDown = (e: React.PointerEvent) => {
    wrap.current?.focus();
    if (e.pointerType === "pen" && e.button === 5) return;
    const [rx, ry] = toGrid(e);
    const gx = snap(rx);
    const gy = snap(ry);
    if (e.button === 1 || e.button === 2 || (e.button === 0 && e.altKey)) {
      setDrag({ k: "pan", x: e.clientX, y: e.clientY, ox: view.ox, oy: view.oy });
      svg.current?.setPointerCapture(e.pointerId);
      return;
    }
    if (e.button !== 0) return;
    svg.current?.setPointerCapture(e.pointerId);
    if (drag?.k === "wire" && drag.click) {
      const to: [number, number] = [gx, gy];
      const ws = wiresBetween(drag.from, to);
      if (ws.length) commit({ ...doc, wires: [...doc.wires, ...ws] });
      const ends = hitPin(rx, ry) !== null && (to[0] !== drag.from[0] || to[1] !== drag.from[1]);
      setDrag(ends ? null : ws.length ? { k: "wire", from: to, to, click: true } : null);
      return;
    }
    if (armed && !readOnly) {
      place(armed, gx, gy);
      return;
    }
    if (readOnly) {
      const p = hitPart(rx, ry);
      setSel(p ? { parts: new Set([p.id]), wires: new Set() } : noSel());
      if (!p) setDrag({ k: "pan", x: e.clientX, y: e.clientY, ox: view.ox, oy: view.oy });
      return;
    }
    const pin = hitPin(rx, ry);
    if (tool === "wire" || pin) {
      const from: [number, number] = pin ?? [gx, gy];
      setDrag({ k: "wire", from, to: from, click: false });
      return;
    }
    const part = hitPart(rx, ry);
    if (part) {
      const keep = sel.parts.has(part.id) && !e.shiftKey;
      const next = keep ? sel : { parts: new Set(e.shiftKey ? [...sel.parts, part.id] : [part.id]), wires: new Set<number>(e.shiftKey ? sel.wires : []) };
      if (e.shiftKey && sel.parts.has(part.id)) next.parts.delete(part.id);
      setSel(next);
      setDrag({ k: "move", gx, gy, base: doc, dx: 0, dy: 0 });
      return;
    }
    const wi = hitWire(rx, ry);
    if (wi >= 0) {
      setSel({ parts: e.shiftKey ? sel.parts : new Set(), wires: new Set(e.shiftKey ? [...sel.wires, wi] : [wi]) });
      return;
    }
    setDrag({ k: "marquee", x0: rx, y0: ry, x1: rx, y1: ry, add: e.shiftKey });
    if (!e.shiftKey) setSel(noSel());
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const [rx, ry] = toGrid(e);
    const gx = snap(rx);
    const gy = snap(ry);
    setHover([gx, gy]);
    if (armed) setGhost({ type: armed, x: gx, y: gy });
    if (!drag) return;
    if (drag.k === "pan") setView({ ...view, ox: drag.ox + e.clientX - drag.x, oy: drag.oy + e.clientY - drag.y });
    else if (drag.k === "wire") {
      const pin = hitPin(rx, ry);
      setDrag({ ...drag, to: pin ?? [gx, gy] });
    } else if (drag.k === "move") {
      const dx = gx - drag.gx;
      const dy = gy - drag.gy;
      if (dx !== drag.dx || dy !== drag.dy) {
        setDrag({ ...drag, dx, dy });
        setDraft(moveParts(drag.base, sel.parts, dx, dy));
      }
    } else if (drag.k === "marquee") setDrag({ ...drag, x1: rx, y1: ry });
  };

  const onPointerUp = () => {
    if (!drag) return;
    if (drag.k === "move") {
      if (draft) commit(draft);
      setDraft(null);
      setDrag(null);
    } else if (drag.k === "wire") {
      const same = drag.to[0] === drag.from[0] && drag.to[1] === drag.from[1];
      if (same) {
        if (!drag.click) setDrag({ ...drag, click: true });
        return;
      }
      commit({ ...doc, wires: [...doc.wires, ...wiresBetween(drag.from, drag.to)] });
      setDrag(null);
    } else if (drag.k === "marquee") {
      const x0 = Math.min(drag.x0, drag.x1);
      const x1 = Math.max(drag.x0, drag.x1);
      const y0 = Math.min(drag.y0, drag.y1);
      const y1 = Math.max(drag.y0, drag.y1);
      const parts = new Set(drag.add ? sel.parts : []);
      const wires = new Set(drag.add ? sel.wires : []);
      for (const p of doc.parts) {
        const b = boxOf(p);
        if (b[0] >= x0 - 0.3 && b[2] <= x1 + 0.3 && b[1] >= y0 - 0.3 && b[3] <= y1 + 0.3) parts.add(p.id);
      }
      doc.wires.forEach((w, k) => {
        if (Math.min(w.x1, w.x2) >= x0 && Math.max(w.x1, w.x2) <= x1 && Math.min(w.y1, w.y2) >= y0 && Math.max(w.y1, w.y2) <= y1) wires.add(k);
      });
      setSel({ parts, wires });
      setDrag(null);
    } else setDrag(null);
  };

  const onWheel = (e: React.WheelEvent) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= 1) {
      const z = Math.min(3, Math.max(0.4, view.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1)));
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      setView({ z, ox: mx - ((mx - view.ox) / view.z) * z, oy: my - ((my - view.oy) / view.z) * z });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    const k = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (mod && k === "z") {
      e.preventDefault();
      if (e.shiftKey) doRedo();
      else doUndo();
    } else if (mod && k === "y") {
      e.preventDefault();
      doRedo();
    } else if (mod && k === "c") copySel();
    else if (mod && k === "v") {
      e.preventDefault();
      paste();
    } else if (mod && k === "a") {
      e.preventDefault();
      setSel({ parts: new Set(doc.parts.map((p) => p.id)), wires: new Set(doc.wires.map((_, i) => i)) });
    } else if (k === "delete" || k === "backspace") {
      e.preventDefault();
      deleteSel();
    } else if (k === "r" && !mod) rotateSel(false);
    else if ((k === "f" || k === "m") && !mod) rotateSel(true);
    else if (k === "w" && !mod) setTool(tool === "wire" ? "select" : "wire");
    else if (k === "escape") {
      setArmed(null);
      setGhost(null);
      setDrag(null);
      setDraft(null);
      setTool("select");
      setSel(noSel());
    }
  };

  /* ───── paleta (arrastar e soltar por ponteiro) ───── */
  const palDrag = useRef<{ type: string; x: number; y: number; moved: boolean } | null>(null);
  const startPalette = (e: React.PointerEvent, type: string) => {
    if (readOnly) return;
    e.preventDefault();
    palDrag.current = { type, x: e.clientX, y: e.clientY, moved: false };
    const mv = (ev: PointerEvent) => {
      const d = palDrag.current;
      if (!d) return;
      if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 5) d.moved = true;
      if (d.moved) {
        const r = svg.current?.getBoundingClientRect();
        if (r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          setGhost({ type: d.type, x: snap((ev.clientX - r.left - view.ox) / (S * view.z)), y: snap((ev.clientY - r.top - view.oy) / (S * view.z)) });
        } else setGhost(null);
      }
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      const d = palDrag.current;
      palDrag.current = null;
      if (!d) return;
      const r = svg.current?.getBoundingClientRect();
      if (d.moved && r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
        place(d.type, snap((ev.clientX - r.left - view.ox) / (S * view.z)), snap((ev.clientY - r.top - view.oy) / (S * view.z)));
        setArmed(null);
        setGhost(null);
      } else if (!d.moved) {
        setArmed((a) => (a === d.type ? null : d.type));
        setTool("select");
      } else setGhost(null);
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
  };

  /* ───── propriedades ───── */
  const one = sel.parts.size === 1 ? doc.parts.find((p) => sel.parts.has(p.id)) : undefined;
  const setProp = (id: string, key: string, v: number | string | boolean) => {
    const parts = doc.parts.map((p) => {
      if (p.id !== id) return p;
      const np = { ...p, p: { ...p.p, [key]: v } };
      if (key === "model") {
        const pre = presetFor(p.type, String(v));
        if (pre) {
          // ao trocar de modelo, traz os valores do modelo para os campos editáveis
          for (const k of ["vt", "k", "lambda", "idss", "vp"] as const) if (typeof pre[k] === "number") np.p[k] = pre[k] as number;
        }
      }
      return np;
    });
    commit({ ...doc, parts });
  };
  const rename = (id: string, name: string) => {
    const nm = name.trim().replace(/\s+/g, "_");
    if (!nm || nm === id || doc.parts.some((p) => p.id === nm)) return;
    commit({ ...doc, parts: doc.parts.map((p) => (p.id === id ? { ...p, id: nm } : p)) });
    setSel({ parts: new Set([nm]), wires: new Set() });
  };

  const palette = useMemo(() => CATALOG.filter((d) => !allowed || allowed.includes(d.type) || d.type === "GND"), [allowed]);

  /* ───── desenho ───── */
  const vAt = useMemo(() => {
    if (!op || !volts) return [];
    const seen = new Set<number>();
    const out: { x: number; y: number; v: number }[] = [];
    // nó com um só ponto ligado é um pino solto: não mostra tensão
    const uses = new Map<number, number>();
    for (const n of conn.nodeAt.values()) uses.set(n, (uses.get(n) ?? 0) + 1);
    const keys = [...conn.nodeAt.entries()].sort(([a], [b]) => {
      const [ax, ay] = a.split(",").map(Number) as [number, number];
      const [bx, by] = b.split(",").map(Number) as [number, number];
      return ay - by || ax - bx;
    });
    // um selo por nó, num ponto livre de pino (em um fio), senão no primeiro ponto
    for (const [k, n] of keys) {
      if (seen.has(n) || n === 0 || (uses.get(n) ?? 0) < 2) continue;
      seen.add(n);
      const [x, y] = k.split(",").map(Number) as [number, number];
      out.push({ x, y, v: op.v[n] ?? 0 });
    }
    return out;
  }, [op, volts, conn]);

  const instrumentValue = (p: Part): string | null => {
    if (!reveal) return "—";
    const pins = pinsOf(p);
    if (p.type === "VM") {
      const a = conn.nodeAt.get(`${pins[0]?.x},${pins[0]?.y}`);
      const b = conn.nodeAt.get(`${pins[1]?.x},${pins[1]?.y}`);
      if (!op || a === undefined || b === undefined) return null;
      return fmtUnit((op.v[a] ?? 0) - (op.v[b] ?? 0), "V", lang === "pt");
    }
    if (p.type === "AM") {
      const i = session.current(p.id);
      return i === null ? null : fmtUnit(i, "A", lang === "pt");
    }
    return null;
  };

  const ghostDef = ghost ? DEFS.get(ghost.type) : undefined;

  const panel = (
    <div className="circ-bench-panel">
      <div className="circ-tabs" role="tablist">
        {(
          [
            ["dc", L("Pontos de operação", "Operating point")],
            ["tran", L("Osciloscópio", "Oscilloscope")],
            ["ac", L("Bode", "Bode")],
          ] as const
        ).map(([k, label]) => (
          <button key={k} role="tab" className={tab === k ? "cur" : ""} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="circ-results">
        {problem && <div className="note bad">{problem}</div>}
        {!problem && !reveal && <div className="note">{L("Os instrumentos ficam travados até você conferir sua resposta: primeiro faça a conta no caderno.", "The instruments stay locked until you check your answer: do the maths in the notebook first.")}</div>}
        {!problem && reveal && tab === "dc" && <DcTable session={session} />}
        {!problem && reveal && tab === "tran" && <ScopePane session={session} data={tranData} />}
        {!problem && reveal && tab === "ac" && <BodePane session={session} data={acData} />}
        {reveal && session.warnings.length > 0 && !problem && <div className="note">{session.warnings.map((w) => w.replace(/^floating:/, L("Nó solto: ", "Floating node: "))).join(" · ")}</div>}
        {parsed.errors.length > 0 && <div className="note bad">{parsed.errors[0]?.[lang]}</div>}
      </div>
    </div>
  );

  return (
    <div className="circ-bench" ref={wrap} tabIndex={0} onKeyDown={onKeyDown}>
      <div className="circ-toolbar">
        {!readOnly && (
          <button className={palOpen ? "on" : ""} onClick={() => setPalOpen(!palOpen)} title={L("Paleta de componentes", "Component palette")}><PanelLeft size={15} /></button>
        )}
        <button className={tool === "select" && !armed ? "on" : ""} onClick={() => { setTool("select"); setArmed(null); }} title={L("Selecionar", "Select")}><MousePointer2 size={15} /></button>
        <button className={tool === "wire" ? "on" : ""} disabled={readOnly} onClick={() => setTool(tool === "wire" ? "select" : "wire")} title={L("Fio (W)", "Wire (W)")}><Cable size={15} /></button>
        <span className="sep" />
        <button disabled={readOnly || sel.parts.size === 0} onClick={() => rotateSel(false)} title={L("Girar (R)", "Rotate (R)")}><RotateCw size={15} /></button>
        <button disabled={readOnly || sel.parts.size === 0} onClick={() => rotateSel(true)} title={L("Espelhar (F)", "Mirror (F)")}><FlipHorizontal2 size={15} /></button>
        <button disabled={readOnly || (sel.parts.size === 0 && sel.wires.size === 0)} onClick={deleteSel} title={L("Apagar (Del)", "Delete (Del)")}><Trash2 size={15} /></button>
        <span className="sep" />
        <button disabled={readOnly || hist.u.length === 0} onClick={doUndo} title={L("Desfazer (Ctrl+Z)", "Undo (Ctrl+Z)")}><Undo2 size={15} /></button>
        <button disabled={readOnly || hist.r.length === 0} onClick={doRedo} title={L("Refazer (Ctrl+Y)", "Redo (Ctrl+Y)")}><Redo2 size={15} /></button>
        <button disabled={readOnly || doc.parts.length + doc.wires.length === 0} onClick={() => { commit({ ...doc, parts: [], wires: [] }); setSel(noSel()); }} title={L("Limpar tudo", "Clear all")}><Eraser size={15} /></button>
        <span className="sep" />
        <button className={volts ? "on" : ""} disabled={!reveal} onClick={() => setVolts(!volts)} title={L("Mostrar as tensões dos nós", "Show node voltages")}><Eye size={15} /></button>
        <button onClick={() => fit(doc)} title={L("Ajustar à tela", "Fit to screen")}><ZoomIn size={15} /></button>
        <span className="hint">{armed ? L("Clique no quadro para colocar · Esc para parar", "Click the board to place · Esc to stop") : tool === "wire" ? L("Arraste de um pino a outro para ligar", "Drag from pin to pin to wire") : hover ? `${hover[0]}, ${hover[1]}` : ""}</span>
      </div>
      <div className="circ-body">
        {!readOnly && palOpen && (
          <aside className="circ-palette">
            {GROUPS.map((g) => {
              const items = palette.filter((d) => d.group === g.id && d.type !== "LBL");
              if (items.length === 0) return null;
              return (
                <details key={g.id} open={g.id === "basic" || g.id === "source"}>
                  <summary>{g.label[lang === "pt" ? 0 : 1]}</summary>
                  <div className="circ-pal-grid">
                    {items.map((d) => (
                      <button key={d.type} className={`circ-pal-item ${armed === d.type ? "armed" : ""}`} onPointerDown={(e) => startPalette(e, d.type)} title={d.name[lang === "pt" ? 0 : 1]}>
                        <svg viewBox="-0.6 -2.4 6.8 7.6" width="44" height="44" className="sym" strokeWidth="0.12" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                          <Symbol part={{ id: "", type: d.type, x: 0, y: 0, rot: 0, mir: false, p: d.def }} />
                        </svg>
                        <span>{d.name[lang === "pt" ? 0 : 1].replace(/ \(.*\)$/, "")}</span>
                      </button>
                    ))}
                    {g.id === "basic" && (
                      <button className={`circ-pal-item ${armed === "LBL" ? "armed" : ""}`} onPointerDown={(e) => startPalette(e, "LBL")} title={L("Rótulo de nó", "Net label")}>
                        <svg viewBox="-0.6 -1.4 3.6 2.8" width="44" height="44" className="sym" strokeWidth="0.12" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                          <Symbol part={{ id: "", type: "LBL", x: 0, y: 0, rot: 0, mir: false, p: { name: "a" } }} />
                        </svg>
                        <span>{L("Rótulo", "Label")}</span>
                      </button>
                    )}
                  </div>
                </details>
              );
            })}
          </aside>
        )}
        <div className="circ-canvas-col">
          <svg
            ref={svg}
            className={`circ-canvas ${tool === "wire" || armed ? "crosshair" : ""}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={() => { setHover(null); if (!armed) setGhost(null); }}
            onWheel={onWheel}
            onContextMenu={(e) => e.preventDefault()}
          >
            <defs>
              <pattern id={`g-${resetKey}`} width={S * view.z} height={S * view.z} patternUnits="userSpaceOnUse" x={view.ox} y={view.oy}>
                <circle cx={0} cy={0} r={1.1} className="gdot" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#g-${resetKey})`} />
            <g transform={`translate(${view.ox} ${view.oy}) scale(${S * view.z})`}>
              <g className="wires" strokeWidth={0.1} stroke="currentColor" strokeLinecap="round">
                {shown.wires.map((w, k) => (
                  <line key={k} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} className={sel.wires.has(k) ? "sel" : ""} />
                ))}
              </g>
              {conn.junctions.map(([x, y]) => (
                <circle key={`j${x},${y}`} cx={x} cy={y} r={0.2} className="junction" />
              ))}
              {shown.parts.map((p) => {
                const isSel = sel.parts.has(p.id);
                const b = boxOf(p);
                const lab = labelOf(p, lang);
                const vertical = b[3] - b[1] > b[2] - b[0] + 0.5;
                const val = p.type === "VM" || p.type === "AM" ? instrumentValue(p) : null;
                return (
                  <g key={p.id} className={`part ${isSel ? "sel" : ""}`}>
                    {isSel && <rect x={b[0] - 0.2} y={b[1] - 0.2} width={b[2] - b[0] + 0.4} height={b[3] - b[1] + 0.4} className="selbox" rx={0.2} />}
                    <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot * 90}) scale(${p.mir ? -1 : 1} 1)`} stroke="currentColor" strokeWidth={0.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <Symbol part={p} />
                    </g>
                    {pinsOf(p).map((q) => (
                      <circle key={q.name} cx={q.x} cy={q.y} r={0.14} className="pin" />
                    ))}
                    {lab && (
                      <text x={vertical ? b[2] + 0.4 : (b[0] + b[2]) / 2} y={vertical ? (b[1] + b[3]) / 2 : b[1] - 0.45} fontSize={0.62} textAnchor={vertical ? "start" : "middle"} dominantBaseline="central" className="plabel">
                        {lab}
                      </text>
                    )}
                    {val && (
                      <text x={(b[0] + b[2]) / 2} y={b[3] + 0.7} fontSize={0.7} textAnchor="middle" className="meter">
                        {val}
                      </text>
                    )}
                  </g>
                );
              })}
              {vAt.map((v) => (
                <g key={`v${v.x},${v.y}`} className="vbadge" transform={`translate(${v.x + 0.25} ${v.y - 0.55})`}>
                  <text fontSize={0.55} textAnchor="start" dominantBaseline="central">
                    {fmtUnit(v.v, "V", lang === "pt")}
                  </text>
                </g>
              ))}
              {drag?.k === "wire" && wiresBetween(drag.from, drag.to).map((w, k) => <line key={`pw${k}`} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} className="wire-preview" strokeWidth={0.1} />)}
              {drag?.k === "marquee" && <rect x={Math.min(drag.x0, drag.x1)} y={Math.min(drag.y0, drag.y1)} width={Math.abs(drag.x1 - drag.x0)} height={Math.abs(drag.y1 - drag.y0)} className="marquee" />}
              {ghost && ghostDef && (
                <g transform={`translate(${ghost.x} ${ghost.y})`} stroke="currentColor" strokeWidth={0.1} fill="none" opacity={0.5} strokeLinecap="round">
                  <Symbol part={{ id: "", type: ghost.type, x: 0, y: 0, rot: 0, mir: false, p: ghostDef.def }} />
                </g>
              )}
              {hover && <circle cx={hover[0]} cy={hover[1]} r={0.12} className="cursor-dot" />}
            </g>
            {doc.parts.length === 0 && doc.wires.length === 0 && (
              <text x="50%" y="46%" textAnchor="middle" className="empty-hint">
                {readOnly ? L("Sem circuito aqui.", "No circuit here.") : L("Arraste um componente da paleta para cá", "Drag a component from the palette here")}
              </text>
            )}
          </svg>
          {one && !readOnly ? <Properties key={one.id} part={one} setProp={setProp} rename={rename} session={session} reveal={reveal} lang={lang} /> : null}
          {one && readOnly ? <Properties key={one.id} part={one} setProp={() => undefined} rename={() => undefined} session={session} reveal={reveal} lang={lang} ro /> : null}
        </div>
      </div>
      {panel}
    </div>
  );
}

/* ───────── propriedades ───────── */

function PropField({ def, part, onSet, ro, lang }: { def: PropDef; part: Part; onSet: (v: number | string | boolean) => void; ro?: boolean; lang: "pt" | "en" }) {
  const v = part.p[def.key];
  const [txt, setTxt] = useState<string | null>(null);
  const label = def.label[lang === "pt" ? 0 : 1];
  if (def.when && String(part.p[def.when[0]]) !== def.when[1]) return null;
  if (def.kind === "bool")
    return (
      <label className="prop">
        <span>{label}</span>
        <input type="checkbox" disabled={ro} checked={v === true} onChange={(e) => onSet(e.target.checked)} />
      </label>
    );
  if (def.kind === "choice")
    return (
      <label className="prop">
        <span>{label}</span>
        <select disabled={ro} value={String(v ?? "")} onChange={(e) => onSet(e.target.value)}>
          {def.options?.map((o) => (
            <option key={o.v} value={o.v}>
              {o.label[lang === "pt" ? 0 : 1]}
            </option>
          ))}
        </select>
      </label>
    );
  if (def.kind === "text")
    return (
      <label className="prop">
        <span>{label}</span>
        <input disabled={ro} value={String(v ?? "")} onChange={(e) => onSet(e.target.value)} />
      </label>
    );
  const shown = txt ?? (typeof v === "number" ? fmtEng(v, 5, lang === "pt").replace(" ", "") : "");
  const bad = txt !== null && txt.trim() !== "" && parseNum(txt) === null;
  return (
    <label className="prop">
      <span>
        {label}
        {def.unit ? ` (${def.unit})` : ""}
      </span>
      <input
        disabled={ro}
        className={bad ? "bad" : ""}
        value={shown}
        spellCheck={false}
        onChange={(e) => {
          setTxt(e.target.value);
          const n = parseNum(e.target.value);
          if (n !== null) onSet(n);
        }}
        onBlur={() => setTxt(null)}
      />
    </label>
  );
}

function Properties({ part, setProp, rename, session, reveal, lang, ro }: { part: Part; setProp: (id: string, k: string, v: number | string | boolean) => void; rename: (id: string, n: string) => void; session: Session; reveal: boolean; lang: "pt" | "en"; ro?: boolean }) {
  const L = useL();
  const def = DEFS.get(part.type) as PartDef;
  const [name, setName] = useState(part.id);
  const op = reveal ? session.op() : null;
  const region = reveal && op?.ok ? session.circuit?.region(part.id, op.x) : null;
  const cur = reveal && op?.ok ? session.current(part.id) : null;
  const pw = reveal && op?.ok ? session.power(part.id) : null;
  return (
    <div className="circ-props">
      <div className="prop-head">
        <strong>{def.name[lang === "pt" ? 0 : 1]}</strong>
        <input className="ref" disabled={ro} value={name} spellCheck={false} onChange={(e) => setName(e.target.value)} onBlur={() => rename(part.id, name)} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
      </div>
      <div className="prop-grid">
        {def.props.map((pd) => (
          <PropField key={pd.key} def={pd} part={part} lang={lang} ro={ro} onSet={(v) => setProp(part.id, pd.key, v)} />
        ))}
      </div>
      {(cur !== null || pw !== null || region) && (
        <div className="prop-res">
          {cur !== null && <span>I = {fmtUnit(cur, "A", lang === "pt")}</span>}
          {pw !== null && <span>P = {fmtUnit(pw, "W", lang === "pt")}</span>}
          {region && <span>{L("região", "region")}: {region}</span>}
        </div>
      )}
    </div>
  );
}

/* ───────── resultados ───────── */

function DcTable({ session }: { session: Session }) {
  const L = useL();
  const lang = useLang();
  const op = session.op();
  if (!op) return null;
  const rows = session.names.map((n, k) => ({ n, v: op.v[k] ?? 0 })).filter((r, k) => k > 0 && !r.n.includes("."));
  const parts = session.doc.parts.filter((p) => !["GND", "LBL", "VM", "SCOPE", "BODE"].includes(p.type));
  return (
    <div className="circ-dc">
      <table>
        <thead>
          <tr>
            <th>{L("Nó", "Node")}</th>
            <th>V</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n}>
              <td>{r.n}</td>
              <td>{fmtUnit(r.v, "V", lang === "pt")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table>
        <thead>
          <tr>
            <th>{L("Componente", "Component")}</th>
            <th>I</th>
            <th>P</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => {
            const i = session.current(p.id);
            const w = session.power(p.id);
            return (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{i === null ? "—" : fmtUnit(i, "A", lang === "pt")}</td>
                <td>{w === null ? "—" : fmtUnit(w, "W", lang === "pt")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ScopePane({ session, data }: { session: Session; data: ReturnType<Session["tran"]> }) {
  const L = useL();
  const scope = session.built.instruments.find((i) => i.type === "SCOPE");
  if (!scope) return <div className="note">{L("Coloque um osciloscópio (Instrumentos) e ligue os canais para ver as formas de onda.", "Add an oscilloscope (Instruments) and connect its channels to see waveforms.")}</div>;
  if (!data) return null;
  if (!data.ok) return <div className="note bad">{L("A simulação no tempo não convergiu.", "The time simulation did not converge.")}</div>;
  const series: Series[] = [];
  scope.nodes.forEach((n, k) => {
    if (n === 0 && k === 1) return;
    series.push({ name: `CH${k + 1}`, color: COLORS[k] as string, x: data.t, y: (data.v[n] as number[]) ?? [] });
  });
  return <LineChart series={series} xlabel="s" ylabel="V" />;
}

function BodePane({ session, data }: { session: Session; data: { fs: number[]; res: ReturnType<Session["acAt"]>; inN: number; outN: number } | null }) {
  const L = useL();
  if (!session.built.instruments.some((i) => i.type === "BODE")) return <div className="note">{L("Coloque um analisador de Bode (Instrumentos): entrada no primeiro canal e saída no segundo.", "Add a Bode analyser (Instruments): input on the first channel, output on the second.")}</div>;
  if (!data?.res) return null;
  if (!data.res.ok) return <div className="note bad">{L("A análise AC não convergiu.", "The AC analysis did not converge.")}</div>;
  const { fs, res, inN, outN } = data;
  const mag: number[] = [];
  const ph: number[] = [];
  fs.forEach((_, j) => {
    const or = (res.re[outN] as number[])[j] as number;
    const oi = (res.im[outN] as number[])[j] as number;
    const ir = (res.re[inN] as number[])[j] as number;
    const ii = (res.im[inN] as number[])[j] as number;
    const d = ir * ir + ii * ii || 1e-30;
    const gr = (or * ir + oi * ii) / d;
    const gi = (oi * ir - or * ii) / d;
    mag.push(20 * Math.log10(Math.hypot(gr, gi) || 1e-12));
    ph.push((Math.atan2(gi, gr) * 180) / Math.PI);
  });
  return (
    <div className="circ-bode">
      <LineChart series={[{ name: "dB", color: COLORS[0] as string, x: fs, y: mag }]} xlog xlabel="Hz" ylabel="dB" h={180} />
      <LineChart series={[{ name: "°", color: COLORS[1] as string, x: fs, y: ph }]} xlog xlabel="Hz" ylabel="°" h={160} />
    </div>
  );
}
