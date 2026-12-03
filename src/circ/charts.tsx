// Gráficos simples em SVG: o osciloscópio (tempo) e o diagrama de Bode (frequência).
import { useRef, useState } from "react";
import { fmtEng } from "./num";

export interface Series {
  name: string;
  color: string;
  x: number[];
  y: number[];
}
export const COLORS = ["#4aa3ff", "#ff7a59", "#4cc77d", "#e6b84b", "#b48cff"];

function niceTicks(lo: number, hi: number, n = 5): number[] {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

export function LineChart({ series, xlog = false, xlabel, ylabel, w = 560, h = 220, comma = true }: { series: Series[]; xlog?: boolean; xlabel: string; ylabel: string; w?: number; h?: number; comma?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [cur, setCur] = useState<number | null>(null);
  const m = { l: 56, r: 12, t: 10, b: 30 };
  const all = series.flatMap((s) => s.y.filter(Number.isFinite));
  const xs = series.flatMap((s) => s.x);
  if (all.length === 0 || xs.length === 0) return <div className="circ-chart-empty">—</div>;
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  let y0 = Math.min(...all);
  let y1 = Math.max(...all);
  if (y1 - y0 < 1e-12) {
    y0 -= 1;
    y1 += 1;
  }
  const pad = (y1 - y0) * 0.08;
  y0 -= pad;
  y1 += pad;
  const fx = (x: number): number => m.l + ((xlog ? Math.log10(x) - Math.log10(x0) : x - x0) / (xlog ? Math.log10(x1) - Math.log10(x0) || 1 : x1 - x0 || 1)) * (w - m.l - m.r);
  const fy = (y: number): number => m.t + (1 - (y - y0) / (y1 - y0)) * (h - m.t - m.b);
  const yt = niceTicks(y0, y1);
  const xt = xlog
    ? Array.from({ length: Math.floor(Math.log10(x1)) - Math.ceil(Math.log10(x0)) + 1 }, (_, k) => 10 ** (Math.ceil(Math.log10(x0)) + k))
    : niceTicks(x0, x1, 6);
  const path = (s: Series): string => {
    let d = "";
    s.x.forEach((x, k) => {
      const y = s.y[k] as number;
      if (!Number.isFinite(y)) return;
      d += `${d ? "L" : "M"}${fx(x).toFixed(1)},${fy(y).toFixed(1)}`;
    });
    return d;
  };
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const px = ((e.clientX - r.left) / r.width) * w;
    const t = (px - m.l) / (w - m.l - m.r);
    if (t < 0 || t > 1) return setCur(null);
    setCur(xlog ? 10 ** (Math.log10(x0) + t * (Math.log10(x1) - Math.log10(x0))) : x0 + t * (x1 - x0));
  };
  const valAt = (s: Series, x: number): number | null => {
    let best = 0;
    let bd = Infinity;
    s.x.forEach((v, k) => {
      const d = Math.abs(v - x);
      if (d < bd) {
        bd = d;
        best = k;
      }
    });
    const y = s.y[best];
    return y === undefined || !Number.isFinite(y) ? null : y;
  };
  return (
    <svg ref={ref} className="circ-chart" viewBox={`0 0 ${w} ${h}`} onPointerMove={onMove} onPointerLeave={() => setCur(null)}>
      {yt.map((t) => (
        <g key={`y${t}`}>
          <line x1={m.l} x2={w - m.r} y1={fy(t)} y2={fy(t)} className="grid" />
          <text x={m.l - 6} y={fy(t)} textAnchor="end" dominantBaseline="central">
            {fmtEng(t, 3, comma)}
          </text>
        </g>
      ))}
      {xt.map((t) => (
        <g key={`x${t}`}>
          <line x1={fx(t)} x2={fx(t)} y1={m.t} y2={h - m.b} className="grid" />
          <text x={fx(t)} y={h - m.b + 14} textAnchor="middle">
            {fmtEng(t, 3, comma)}
          </text>
        </g>
      ))}
      <rect x={m.l} y={m.t} width={w - m.l - m.r} height={h - m.t - m.b} className="frame" />
      {series.map((s) => (
        <path key={s.name} d={path(s)} stroke={s.color} className="line" />
      ))}
      {cur !== null && (
        <g>
          <line x1={fx(cur)} x2={fx(cur)} y1={m.t} y2={h - m.b} className="cursor" />
          {series.map((s, k) => {
            const v = valAt(s, cur);
            return v === null ? null : (
              <text key={s.name} x={Math.min(fx(cur) + 6, w - 90)} y={m.t + 12 + k * 13} fill={s.color} className="read">
                {s.name} = {fmtEng(v, 4, comma)}
              </text>
            );
          })}
          <text x={fx(cur)} y={h - 2} textAnchor="middle" className="read">
            {fmtEng(cur, 4, comma)}
            {xlabel}
          </text>
        </g>
      )}
      <text x={12} y={m.t + 4} className="ylab" transform={`rotate(-90 12 ${(h - m.b + m.t) / 2})`} textAnchor="middle" dominantBaseline="central">
        {ylabel}
      </text>
      <text x={w - m.r} y={h - 2} textAnchor="end" className="xlab">
        {xlabel}
      </text>
    </svg>
  );
}
