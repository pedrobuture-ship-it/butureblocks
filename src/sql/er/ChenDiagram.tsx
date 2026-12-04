// O diagrama conceitual (notação de Chen): entidades, atributos, relacionamentos com (mín,máx) e especialização.
import { useMemo, useRef } from "react";
import type { Attr, Model } from "./mer";

const U = 20;
const EW = 110;
const EH = 40;
const R = 62;

interface P {
  x: number;
  y: number;
}

export function autoPos(m: Model): Record<string, P> {
  const out: Record<string, P> = {};
  const cols = Math.max(2, Math.ceil(Math.sqrt(m.entities.length + 1)));
  m.entities.forEach((e, i) => {
    const p = m.pos[e.name];
    out[e.name] = p ? { x: p[0] * U, y: p[1] * U } : { x: 150 + (i % cols) * 330, y: 190 + Math.floor(i / cols) * 300 };
  });
  return out;
}

const flatAttrs = (a: Attr): { a: Attr; sub: boolean }[] => [{ a, sub: false }, ...(a.parts ?? []).map((p) => ({ a: p, sub: true }))];

export function ChenDiagram({ model, onMove }: { model: Model; onMove?: (name: string, x: number, y: number) => void }) {
  const base = useMemo(() => autoPos(model), [model]);
  const drag = useRef<{ name: string; dx: number; dy: number; x: number; y: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cur = (name: string): P => base[name] ?? { x: 100, y: 100 };
  const width = Math.max(...Object.values(base).map((p) => p.x), 300) + 260;
  const height = Math.max(...Object.values(base).map((p) => p.y), 200) + 200;
  if (!model.entities.length) return null;

  const pt = (e: React.PointerEvent): P => {
    const r = svg.current?.getBoundingClientRect();
    const sx = (r?.width ?? 1) / width;
    return { x: (e.clientX - (r?.left ?? 0)) / sx, y: (e.clientY - (r?.top ?? 0)) / sx };
  };
  const down = (name: string) => (e: React.PointerEvent) => {
    if (!onMove) return;
    const p = pt(e);
    drag.current = { name, dx: p.x - cur(name).x, dy: p.y - cur(name).y, x: cur(name).x, y: cur(name).y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = pt(e);
    d.x = p.x - d.dx;
    d.y = p.y - d.dy;
    const g = e.currentTarget.querySelector(`[data-ent="${d.name}"]`);
    if (g) (g as SVGGElement).style.transform = `translate(${Math.round(d.x - cur(d.name).x)}px, ${Math.round(d.y - cur(d.name).y)}px)`;
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d && onMove) onMove(d.name, Math.round(d.x / U), Math.round(d.y / U));
  };

  const entityNodes = model.entities.map((e) => {
    const c = cur(e.name);
    const attrs = e.attrs.flatMap(flatAttrs);
    const n = attrs.length;
    return { e, c, attrs, n };
  });
  const relNodes = model.rels.map((r, idx) => {
    const a = cur(r.a.entity);
    const b = cur(r.b.entity);
    const same = model.rels.filter((q, j) => j < idx && [q.a.entity, q.b.entity].sort().join() === [r.a.entity, r.b.entity].sort().join()).length;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 + (r.a.entity === r.b.entity ? -110 : 0);
    const off = same * 70 * (idx % 2 ? 1 : -1);
    const horiz = Math.abs(a.x - b.x) >= Math.abs(a.y - b.y);
    return { r, a, b, x: mx + (horiz ? 0 : off), y: my + (horiz ? off : 0) };
  });

  return (
    <svg ref={svg} className="er-svg chen" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" onPointerMove={move} onPointerUp={up}>
      {/* linhas de relacionamento */}
      {relNodes.map(({ r, a, b, x, y }, i) => (
        <g key={`r${i}`} className="chen-rel-lines">
          {[
            [a, r.a],
            [b, r.b],
          ].map(([p, end], k) => {
            const pp = p as P;
            const ee = end as typeof r.a;
            const lx = (pp.x + x) / 2;
            const ly = (pp.y + y) / 2;
            return (
              <g key={k}>
                <line x1={pp.x} y1={pp.y} x2={x} y2={y} />
                <text x={lx + 5} y={ly - 5} className="er-card">
                  ({ee.min},{ee.max})
                </text>
              </g>
            );
          })}
        </g>
      ))}
      {/* especialização */}
      {model.specs.map((s, i) => {
        const p = cur(s.parent);
        const tx = p.x;
        const ty = p.y + 95;
        return (
          <g key={`s${i}`}>
            <line x1={p.x} y1={p.y + EH / 2} x2={tx} y2={ty - 16} strokeWidth={s.total ? 3 : 1.4} />
            <polygon points={`${tx},${ty - 16} ${tx - 18},${ty + 12} ${tx + 18},${ty + 12}`} className="er-fill" />
            <text x={tx} y={ty + 6} textAnchor="middle" className="er-card">{s.disjoint ? "d" : "o"}</text>
            {s.children.map((c) => (
              <line key={c} x1={tx} y1={ty + 12} x2={cur(c).x} y2={cur(c).y - EH / 2} />
            ))}
          </g>
        );
      })}
      {/* atributos */}
      {entityNodes.map(({ e, c, attrs, n }) =>
        attrs.map(({ a, sub }, i) => {
          const ang = n === 1 ? -Math.PI / 2 : Math.PI + ((i + 0.5) / n) * Math.PI;
          const rr = sub ? R + 62 : R + 8;
          const ax = c.x + Math.cos(ang) * rr * 1.5;
          const ay = c.y + Math.sin(ang) * rr;
          const owner = sub ? attrs.find((q) => !q.sub && q.a.parts?.includes(a))?.a : null;
          const oi = owner ? attrs.findIndex((q) => q.a === owner) : -1;
          const oang = oi >= 0 ? Math.PI + ((oi + 0.5) / n) * Math.PI : 0;
          const fx = owner ? c.x + Math.cos(oang) * (R + 8) * 1.5 : c.x;
          const fy = owner ? c.y + Math.sin(oang) * (R + 8) : c.y;
          return (
            <g key={`${e.name}.${a.name}.${i}`} data-ent-attr={e.name}>
              <line x1={owner ? fx : c.x} y1={owner ? fy : c.y} x2={ax} y2={ay} />
              <ellipse cx={ax} cy={ay} rx={Math.max(34, a.name.length * 4.2 + 12)} ry={14} className="er-fill" strokeDasharray={a.derived ? "4 3" : undefined} />
              {a.multi && <ellipse cx={ax} cy={ay} rx={Math.max(34, a.name.length * 4.2 + 12) - 4} ry={10} fill="none" />}
              <text x={ax} y={ay + 4} textAnchor="middle" className={`er-attr ${a.pk ? "pk" : ""}`}>
                {a.name}
              </text>
              {a.partial && <line x1={ax - a.name.length * 3.4} y1={ay + 7} x2={ax + a.name.length * 3.4} y2={ay + 7} strokeDasharray="3 2" />}
            </g>
          );
        }),
      )}
      {/* relacionamentos (losangos) */}
      {relNodes.map(({ r, x, y }, i) => (
        <g key={`d${i}`}>
          <polygon points={`${x},${y - 28} ${x + 54},${y} ${x},${y + 28} ${x - 54},${y}`} className="er-fill" />
          <text x={x} y={y + 4} textAnchor="middle" className="er-attr">{r.name}</text>
          {r.attrs.map((a, k) => (
            <g key={a.name}>
              <line x1={x} y1={y + 28} x2={x + (k - (r.attrs.length - 1) / 2) * 90} y2={y + 70} />
              <ellipse cx={x + (k - (r.attrs.length - 1) / 2) * 90} cy={y + 84} rx={Math.max(32, a.name.length * 4.2 + 10)} ry={14} className="er-fill" />
              <text x={x + (k - (r.attrs.length - 1) / 2) * 90} y={y + 88} textAnchor="middle" className="er-attr">{a.name}</text>
            </g>
          ))}
        </g>
      ))}
      {/* entidades (por cima) */}
      {entityNodes.map(({ e, c }) => (
        <g key={e.name} data-ent={e.name} className={onMove ? "er-drag" : ""} onPointerDown={down(e.name)}>
          <rect x={c.x - EW / 2} y={c.y - EH / 2} width={EW} height={EH} className="er-ent" />
          {e.weak && <rect x={c.x - EW / 2 + 4} y={c.y - EH / 2 + 4} width={EW - 8} height={EH - 8} fill="none" />}
          <text x={c.x} y={c.y + 5} textAnchor="middle" className="er-title">{e.name}</text>
        </g>
      ))}
    </svg>
  );
}
