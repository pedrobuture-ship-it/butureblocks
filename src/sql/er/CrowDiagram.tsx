// O diagrama lógico (DER) em pé de galinha, desenhado em SVG. O layout é automático, em grade.
import { useMemo } from "react";
import { edgesOf, type LTable, type Logical } from "./logical";

const W = 190;
const HEAD = 26;
const ROW = 18;
const GAP_X = 90;
const GAP_Y = 50;

interface Box {
  t: LTable;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Ordena as tabelas por ligação (as mais ligadas no centro) e põe em grade. */
export function layout(l: Logical, cols = 3): Box[] {
  const edges = edgesOf(l);
  const deg = new Map<string, number>();
  for (const e of edges) {
    deg.set(e.from, (deg.get(e.from) ?? 0) + 1);
    deg.set(e.to, (deg.get(e.to) ?? 0) + 1);
  }
  const order = [...l.tables].sort((a, b) => (deg.get(b.name) ?? 0) - (deg.get(a.name) ?? 0));
  const placed: Box[] = [];
  const rowsH: number[] = [];
  order.forEach((t, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const h = HEAD + t.cols.length * ROW + 6;
    rowsH[r] = Math.max(rowsH[r] ?? 0, h);
    placed.push({ t, x: 20 + c * (W + GAP_X), y: 0, w: W, h });
  });
  const ys: number[] = [];
  let y = 20;
  rowsH.forEach((h, r) => {
    ys[r] = y;
    y += h + GAP_Y;
  });
  placed.forEach((b, i) => (b.y = ys[Math.floor(i / cols)] as number));
  return placed;
}

type Side = "l" | "r" | "t" | "b";
const anchor = (b: Box, s: Side, row?: number): [number, number] => (s === "l" ? [b.x, row !== undefined ? b.y + HEAD + row * ROW + ROW / 2 : b.y + b.h / 2] : s === "r" ? [b.x + b.w, row !== undefined ? b.y + HEAD + row * ROW + ROW / 2 : b.y + b.h / 2] : s === "t" ? [b.x + b.w / 2, b.y] : [b.x + b.w / 2, b.y + b.h]);

/** Símbolo de "muitos" (pé de galinha) ou "um" na ponta (x, y) olhando para o lado `s`. */
function Mark({ x, y, s, many, opt }: { x: number; y: number; s: Side; many: boolean; opt: boolean }) {
  const d = s === "l" ? [-1, 0] : s === "r" ? [1, 0] : s === "t" ? [0, -1] : [0, 1];
  const px = -(d[1] as number);
  const py = d[0] as number;
  const dx = d[0] as number;
  const dy = d[1] as number;
  const at = (a: number, b: number): [number, number] => [x + dx * a + px * b, y + dy * a + py * b];
  const els: React.ReactElement[] = [];
  if (many) {
    const [bx, by] = at(12, 0);
    for (const k of [-6, 0, 6]) {
      const [ex, ey] = at(0, k);
      els.push(<line key={`c${k}`} x1={bx} y1={by} x2={ex} y2={ey} />);
    }
  } else {
    const [a1x, a1y] = at(8, -6);
    const [a2x, a2y] = at(8, 6);
    els.push(<line key="one" x1={a1x} y1={a1y} x2={a2x} y2={a2y} />);
  }
  if (opt) {
    const [cx, cy] = at(many ? 18 : 15, 0);
    els.push(<circle key="o" cx={cx} cy={cy} r={4} fill="var(--surface)" />);
  } else {
    const [a1x, a1y] = at(many ? 17 : 13, -6);
    const [a2x, a2y] = at(many ? 17 : 13, 6);
    els.push(<line key="bar" x1={a1x} y1={a1y} x2={a2x} y2={a2y} />);
  }
  return <g>{els}</g>;
}

export function CrowDiagram({ model }: { model: Logical }) {
  const boxes = useMemo(() => layout(model), [model]);
  const by = new Map(boxes.map((b) => [b.t.name, b]));
  const edges = edgesOf(model);
  const width = Math.max(...boxes.map((b) => b.x + b.w), 300) + 20;
  const height = Math.max(...boxes.map((b) => b.y + b.h), 120) + 20;
  if (!model.tables.length) return null;
  return (
    <svg className="er-svg" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img">
      <g className="er-edges">
        {edges.map((e, i) => {
          const a = by.get(e.from);
          const b = by.get(e.to);
          if (!a || !b) return null;
          const horiz = Math.abs(a.x - b.x) > 5;
          const sa: Side = !horiz ? (a.y < b.y ? "b" : "t") : a.x < b.x ? "r" : "l";
          const sb: Side = !horiz ? (a.y < b.y ? "t" : "b") : a.x < b.x ? "l" : "r";
          const [x1, y1] = anchor(a, sa);
          const [x2, y2] = anchor(b, sb);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const path = horiz ? `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
          void my;
          return (
            <g key={i}>
              <path d={path} fill="none" />
              <Mark x={x1} y={y1} s={sa} many={!e.one} opt={false} />
              <Mark x={x2} y={y2} s={sb} many={false} opt={e.optional} />
            </g>
          );
        })}
      </g>
      {boxes.map((b) => (
        <g key={b.t.name} transform={`translate(${b.x},${b.y})`}>
          <rect width={b.w} height={b.h} rx={6} className="er-box" />
          <rect width={b.w} height={HEAD} rx={6} className="er-head" />
          <text x={b.w / 2} y={17} textAnchor="middle" className="er-title">
            {b.t.name}
          </text>
          {b.t.cols.map((c, i) => (
            <g key={c.name} transform={`translate(0,${HEAD + i * ROW})`}>
              <text x={8} y={13} className={`er-col ${c.pk ? "pk" : ""}`}>
                {c.pk ? "PK " : c.fk ? "FK " : "   "}
                {c.name}
              </text>
              <text x={b.w - 8} y={13} textAnchor="end" className="er-type">
                {c.type.replace("character varying", "varchar").replace("timestamp without time zone", "timestamp")}
              </text>
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
