// Os símbolos (ANSI) desenhados em SVG, na grade local de cada componente: 1 unidade = 1 passo da grade.
import type { ReactNode } from "react";
import type { Part } from "./doc";

const L = (x1: number, y1: number, x2: number, y2: number, k?: string): ReactNode => <line key={k ?? `${x1},${y1},${x2},${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
const poly = (pts: [number, number][], k?: string): ReactNode => <polyline key={k} points={pts.map((p) => p.join(",")).join(" ")} fill="none" />;
const T = (x: number, y: number, s: string, size = 0.7, anchor: "start" | "middle" | "end" = "middle"): ReactNode => (
  <text key={`${x},${y},${s}`} x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="central" stroke="none" fill="currentColor" style={{ fontFamily: "var(--font-mono)" }}>
    {s}
  </text>
);
const arrowHead = (x: number, y: number, ux: number, uy: number, s = 0.32): ReactNode => {
  const nx = -uy;
  const ny = ux;
  return <polygon key={`ah${x},${y}`} points={`${x},${y} ${x - ux * s * 1.6 + nx * s},${y - uy * s * 1.6 + ny * s} ${x - ux * s * 1.6 - nx * s},${y - uy * s * 1.6 - ny * s}`} fill="currentColor" stroke="none" />;
};

/** Diodo ao longo do segmento P→Q (condução de P para Q), com tamanho `s`. */
function diodeOn(px: number, py: number, qx: number, qy: number, s = 0.35, k = ""): ReactNode {
  const mx = (px + qx) / 2;
  const my = (py + qy) / 2;
  const d = Math.hypot(qx - px, qy - py);
  const ux = (qx - px) / d;
  const uy = (qy - py) / d;
  const nx = -uy;
  const ny = ux;
  const ax = mx - ux * s;
  const ay = my - uy * s;
  const bx = mx + ux * s;
  const by = my + uy * s;
  return (
    <g key={`d${k}${mx},${my}`}>
      <polygon points={`${ax + nx * s},${ay + ny * s} ${ax - nx * s},${ay - ny * s} ${bx},${by}`} fill="none" />
      {L(bx + nx * s, by + ny * s, bx - nx * s, by - ny * s, `bar${k}`)}
    </g>
  );
}

function coilH(x0: number, y: number, n: number, w: number): ReactNode {
  let d = `M${x0},${y}`;
  for (let i = 0; i < n; i++) d += ` a${w / 2},${w / 2} 0 0 1 ${w},0`;
  return <path d={d} fill="none" />;
}
function coilV(x: number, y0: number, n: number, h: number, side: 0 | 1): ReactNode {
  let d = `M${x},${y0}`;
  for (let i = 0; i < n; i++) d += ` a${h / 2},${h / 2} 0 0 ${side} 0,${h}`;
  return <path d={d} fill="none" />;
}

function circle(cx: number, cy: number, r: number): ReactNode {
  return <circle key={`c${cx},${cy}`} cx={cx} cy={cy} r={r} fill="none" />;
}

function bjt(pnp: boolean, darl: boolean): ReactNode[] {
  const out: ReactNode[] = [L(0, 2, 1, 2), L(1, 1, 1, 3), poly([[1, 1.5], [2, 0.6], [2, 0]], "c"), poly([[1, 2.5], [2, 3.4], [2, 4]], "e")];
  // seta no emissor: NPN para fora, PNP para dentro
  const ex = 1.7;
  const ey = 3.13;
  const ux = 1 / Math.hypot(1, 0.9);
  const uy = 0.9 / Math.hypot(1, 0.9);
  if (pnp) out.push(arrowHead(1.18, 2.66 - 0.04, -ux, -uy));
  else out.push(arrowHead(ex + 0.12, ey + 0.02, ux, uy));
  out.push(circle(1.3, 2, 1.75));
  if (darl) out.push(T(0.55, 3.6, "D", 0.55));
  return out;
}

function mos(pol: boolean): ReactNode[] {
  const out: ReactNode[] = [L(0, 2, 0.7, 2), L(0.7, 1, 0.7, 3), L(1.1, 0.7, 1.1, 1.4), L(1.1, 1.7, 1.1, 2.3), L(1.1, 2.6, 1.1, 3.3), poly([[1.1, 1], [2, 1], [2, 0]], "d"), poly([[1.1, 3], [2, 3], [2, 4]], "s"), L(1.1, 2, 2, 2), L(2, 2, 2, 3)];
  out.push(pol ? arrowHead(1.1, 2, -1, 0) : arrowHead(1.9, 2, 1, 0));
  return out;
}

function jfet(pol: boolean): ReactNode[] {
  const out: ReactNode[] = [L(0, 2, 1.1, 2), L(1.1, 0.6, 1.1, 3.4), poly([[1.1, 1], [2, 1], [2, 0]], "d"), poly([[1.1, 3], [2, 3], [2, 4]], "s")];
  out.push(pol ? arrowHead(1.1, 2, 1, 0) : arrowHead(0.5, 2, -1, 0));
  return out;
}

const SYM: Record<string, (p: Part) => ReactNode[]> = {
  R: () => [L(0, 0, 1, 0), poly([[1, 0], [1.25, -0.6], [1.75, 0.6], [2.25, -0.6], [2.75, 0.6], [3, 0]], "z"), L(3, 0, 4, 0)],
  POT: () => [L(0, 0, 1, 0), poly([[1, 0], [1.25, -0.6], [1.75, 0.6], [2.25, -0.6], [2.75, 0.6], [3, 0]], "z"), L(3, 0, 4, 0), L(2, -2, 2, -0.9), arrowHead(2, -0.45, 0, 1)],
  C: () => [L(0, 0, 1.8, 0), L(2.2, 0, 4, 0), L(1.8, -0.9, 1.8, 0.9), L(2.2, -0.9, 2.2, 0.9)],
  CP: () => [L(0, 0, 1.8, 0), L(2.2, 0, 4, 0), L(1.8, -0.9, 1.8, 0.9), <path key="cp" d="M2.5,-0.9 Q2.15,0 2.5,0.9" fill="none" />, T(1.3, -0.8, "+", 0.7)],
  L: () => [L(0, 0, 1, 0), coilH(1, 0, 4, 0.5), L(3, 0, 4, 0)],
  T: () => [L(0, 0, 1, 0), L(0, 4, 1, 4), coilV(1, 0, 4, 1, 0), L(3, 0, 4, 0), L(3, 4, 4, 4), coilV(3, 0, 4, 1, 1), L(1.9, 0, 1.9, 4), L(2.1, 0, 2.1, 4)],
  TC: () => [L(0, 0, 1, 0), L(0, 4, 1, 4), coilV(1, 0, 4, 1, 0), L(3, 0, 4, 0), L(3, 4, 4, 4), L(3, 2, 4, 2), coilV(3, 0, 4, 1, 1), L(1.9, 0, 1.9, 4), L(2.1, 0, 2.1, 4)],
  SW: (p) => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(1, 0, 0.12), circle(3, 0, 0.12), p.p.closed === false ? L(1.1, -0.05, 2.8, -0.95) : L(1.1, 0, 2.9, 0)],
  GND: () => [L(0, 0, 0, 0.6), L(-0.7, 0.6, 0.7, 0.6), L(-0.45, 0.95, 0.45, 0.95), L(-0.2, 1.3, 0.2, 1.3)],
  LBL: (p) => {
    const name = String(p.p.name ?? "");
    const hw = Math.max(0.9, name.length * 0.19 + 0.35);
    const pts = [[0, -0.55], [-hw + 0.3, -0.55], [-hw, -0.95], [-hw + 0.3, -1.35], [hw - 0.3, -1.35], [hw, -0.95], [hw - 0.3, -0.55], [0, -0.55]];
    return [L(0, 0, 0, -0.55), <polygon key="f" points={pts.map((q) => q.join(",")).join(" ")} fill="var(--surface)" />, T(0, -0.95, name, 0.5)];
  },
  V: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(2, 0, 1), L(0.55, -0.45, 0.55, -0.45), T(1.5, -0.4, "+", 0.6), T(2.5, -0.4, "−", 0.6)],
  VG: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(2, 0, 1), <path key="sn" d="M1.4,0 Q1.7,-0.7 2,0 T2.6,0" fill="none" />],
  I: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(2, 0, 1), L(1.3, 0, 2.5, 0), arrowHead(2.7, 0, 1, 0)],
  E: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), L(0, 4, 1, 4), L(3, 4, 4, 4), poly([[2, 0.2], [3, 2], [2, 3.8], [1, 2], [2, 0.2]], "dm"), T(2, 2, "μ", 0.7), T(3.5, 0.8, "+", 0.5), T(3.5, 3.2, "−", 0.5), L(1, 0, 1.4, 0.9), L(1, 4, 1.4, 3.1), L(3, 0, 2.6, 0.9), L(3, 4, 2.6, 3.1)],
  G: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), L(0, 4, 1, 4), L(3, 4, 4, 4), poly([[2, 0.2], [3, 2], [2, 3.8], [1, 2], [2, 0.2]], "dm"), L(2, 1.2, 2, 2.8), arrowHead(2, 2.95, 0, 1), L(1, 0, 1.4, 0.9), L(1, 4, 1.4, 3.1), L(3, 0, 2.6, 0.9), L(3, 4, 2.6, 3.1)],
  H: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), poly([[2, -1], [3, 0], [2, 1], [1, 0], [2, -1]], "dm"), T(2, 0, "H", 0.6)],
  F: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), poly([[2, -1], [3, 0], [2, 1], [1, 0], [2, -1]], "dm"), T(2, 0, "F", 0.6)],
  D: () => [L(0, 0, 1.5, 0), L(2.7, 0, 4, 0), diodeOn(1.5, 0, 2.7, 0, 0.6, "a")],
  SD: () => [L(0, 0, 1.5, 0), L(2.7, 0, 4, 0), <polygon key="t" points="1.5,-0.7 1.5,0.7 2.7,0" fill="none" />, poly([[2.4, -0.95], [2.7, -0.95], [2.7, 0.95], [3, 0.95]], "sb")],
  LED: () => [L(0, 0, 1.5, 0), L(2.7, 0, 4, 0), <polygon key="t" points="1.5,-0.7 1.5,0.7 2.7,0" fill="none" />, L(2.7, -0.7, 2.7, 0.7), L(2.2, -1.1, 2.9, -1.8), arrowHead(2.9, -1.8, 0.7, -0.7, 0.22), L(2.8, -0.75, 3.5, -1.45), arrowHead(3.5, -1.45, 0.7, -0.7, 0.22)],
  Z: () => [L(0, 0, 1.5, 0), L(2.7, 0, 4, 0), <polygon key="t" points="1.5,-0.7 1.5,0.7 2.7,0" fill="none" />, poly([[2.4, -0.95], [2.7, -0.7], [2.7, 0.7], [3, 0.95]], "zb")],
  BR: () => [L(0, 2, 0.5, 2), L(3.5, 2, 4, 2), L(2, 0, 2, 0.5), L(2, 3.5, 2, 4), poly([[0.5, 2], [2, 0.5], [3.5, 2], [2, 3.5], [0.5, 2]], "dia"), diodeOn(0.5, 2, 2, 0.5, 0.25, "1"), diodeOn(3.5, 2, 2, 0.5, 0.25, "2"), diodeOn(2, 3.5, 0.5, 2, 0.25, "3"), diodeOn(2, 3.5, 3.5, 2, 0.25, "4")],
  Q: () => bjt(false, false),
  QP: () => bjt(true, false),
  DARL: () => bjt(false, true),
  M: () => mos(true),
  MP: () => mos(false),
  J: () => jfet(true),
  JP: () => jfet(false),
  OA: () => [L(0, 1, 0.6, 1), L(0, 3, 0.6, 3), poly([[0.6, 0], [0.6, 4], [3.6, 2], [0.6, 0]], "tri"), L(3.6, 2, 4, 2), T(1, 1, "−", 0.7), T(1, 3, "+", 0.7)],
  REG: () => [L(0, 0, 0.6, 0), L(3.4, 0, 4, 0), L(2, 1.4, 2, 2), <rect key="b" x={0.6} y={-0.6} width={2.8} height={2} fill="none" />, T(2, 0.4, "78xx", 0.6)],
  N555: () => {
    const out: ReactNode[] = [<rect key="b" x={1} y={0.6} width={4} height={4.8} fill="none" />, T(3, 3, "555", 0.9)];
    const left: [number, string][] = [[1, "TRIG"], [3, "THR"], [5, "CTRL"]];
    const right: [number, string][] = [[1, "OUT"], [3, "DIS"], [5, "RST"]];
    for (const [y, n] of left) out.push(L(0, y, 1, y, `l${y}`), T(1.2, y, n, 0.42, "start"));
    for (const [y, n] of right) out.push(L(5, y, 6, y, `r${y}`), T(4.8, y, n, 0.42, "end"));
    out.push(L(3, 0, 3, 0.6, "vt"), T(3, 1.05, "VCC", 0.42), L(3, 5.4, 3, 6, "gb"), T(3, 4.95, "GND", 0.42));
    return out;
  },
  VM: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(2, 0, 1), T(2, 0, "V", 0.9)],
  AM: () => [L(0, 0, 1, 0), L(3, 0, 4, 0), circle(2, 0, 1), T(2, 0, "A", 0.9)],
  SCOPE: () => [L(0, 1, 0.5, 1), L(0, 3, 0.5, 3), <rect key="b" x={0.5} y={0} width={3.5} height={4} rx={0.3} fill="none" />, <path key="w" d="M1,2 Q1.6,0.6 2.2,2 T3.4,2" fill="none" />, T(1.1, 0.8, "1", 0.45), T(1.1, 3.2, "2", 0.45)],
  BODE: () => [L(0, 1, 0.5, 1), L(0, 3, 0.5, 3), <rect key="b" x={0.5} y={0} width={3.5} height={4} rx={0.3} fill="none" />, poly([[1, 1], [2.2, 1], [3.4, 3]], "bd"), T(1.1, 3.4, "dB", 0.45)],
};

/** O desenho de um componente no sistema local (antes de girar). */
export function Symbol({ part }: { part: Part }) {
  const f = SYM[part.type];
  if (!f) return null;
  return (
    <>
      {f(part).map((n, i) => (
        <g key={i}>{n}</g>
      ))}
    </>
  );
}
