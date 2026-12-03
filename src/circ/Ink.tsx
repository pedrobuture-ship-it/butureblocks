// A camada de caneta do caderno: traços em vetor, com pressão, borracha (botão da caneta ou modo) e ponta de mouse/dedo.
import { useEffect, useRef, useState } from "react";
import type { Stroke } from "./notes";

const PALETTE = ["#4aa3ff", "#ff7a59", "#4cc77d", "#e6b84b", "currentColor"];

function drawStroke(g: CanvasRenderingContext2D, s: Stroke, color: string): void {
  const pts = s.p;
  const n = pts.length / 3;
  if (n === 0) return;
  g.strokeStyle = s.c === "currentColor" ? color : s.c;
  g.fillStyle = g.strokeStyle;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (n === 1) {
    g.beginPath();
    g.arc(pts[0] as number, pts[1] as number, (s.w * ((pts[2] as number) || 0.5) * 1.2) / 2 + 0.3, 0, Math.PI * 2);
    g.fill();
    return;
  }
  // segmentos curtos com largura que acompanha a pressão
  for (let i = 1; i < n; i++) {
    const x0 = pts[(i - 1) * 3] as number;
    const y0 = pts[(i - 1) * 3 + 1] as number;
    const x1 = pts[i * 3] as number;
    const y1 = pts[i * 3 + 1] as number;
    const pr = ((pts[(i - 1) * 3 + 2] as number) + (pts[i * 3 + 2] as number)) / 2;
    g.lineWidth = s.w * (0.35 + 0.9 * pr);
    g.beginPath();
    g.moveTo(x0, y0);
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    g.quadraticCurveTo(x0, y0, mx, my);
    g.lineTo(x1, y1);
    g.stroke();
  }
}

export interface InkProps {
  strokes: Stroke[];
  onChange: (s: Stroke[]) => void;
  /** a caneta está escolhida: o canvas recebe os ponteiros */
  active: boolean;
  tool: "pen" | "eraser";
  width: number;
  color: string;
  height: number;
}

export function InkLayer({ strokes, onChange, active, tool, width, color, height }: InkProps) {
  const cv = useRef<HTMLCanvasElement>(null);
  const cur = useRef<Stroke | null>(null);
  const [size, setSize] = useState({ w: 600, h: height });
  const wrap = useRef<HTMLDivElement>(null);
  const strokesRef = useRef(strokes);
  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: Math.max(el.clientHeight, height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);

  const redraw = () => {
    const c = cv.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const dpr = window.devicePixelRatio || 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    const ink = getComputedStyle(c).color;
    for (const s of strokesRef.current) drawStroke(g, s, ink);
    if (cur.current) drawStroke(g, cur.current, ink);
  };
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = size.w * dpr;
    c.height = size.h * dpr;
    redraw();
  });

  const pos = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = cv.current?.getBoundingClientRect();
    return r ? [e.clientX - r.left, e.clientY - r.top] : [0, 0];
  };
  const eraseAt = (x: number, y: number) => {
    const r = 10;
    const keep = strokesRef.current.filter((s) => {
      for (let i = 0; i < s.p.length; i += 3) if (Math.hypot((s.p[i] as number) - x, (s.p[i + 1] as number) - y) < r + s.w) return false;
      return true;
    });
    if (keep.length !== strokesRef.current.length) onChange(keep);
  };

  const down = (e: React.PointerEvent) => {
    if (!active) return;
    // o botão de borracha da caneta (buttons & 32) apaga mesmo com a caneta escolhida
    const erasing = tool === "eraser" || (e.buttons & 32) !== 0 || e.button === 5;
    cv.current?.setPointerCapture(e.pointerId);
    e.preventDefault();
    const [x, y] = pos(e);
    if (erasing) {
      cur.current = null;
      eraseAt(x, y);
      (cv.current as HTMLCanvasElement).dataset.erasing = "1";
      return;
    }
    const pr = e.pointerType === "pen" ? e.pressure || 0.5 : 0.5;
    cur.current = { p: [x, y, pr], w: width, c: color };
    redraw();
  };
  const move = (e: React.PointerEvent) => {
    if (!active) return;
    const c = cv.current as HTMLCanvasElement;
    if (c.dataset.erasing === "1") {
      if (e.buttons) eraseAt(...pos(e));
      return;
    }
    const s = cur.current;
    if (!s) return;
    const evs = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? [e.nativeEvent as PointerEvent];
    for (const ev of evs.length ? evs : [e.nativeEvent as PointerEvent]) {
      const [x, y] = pos(ev);
      const pr = ev.pointerType === "pen" ? ev.pressure || 0.5 : 0.5;
      const n = s.p.length;
      if (n >= 3 && Math.hypot(x - (s.p[n - 3] as number), y - (s.p[n - 2] as number)) < 1.2) continue;
      s.p.push(x, y, pr);
    }
    redraw();
  };
  const up = () => {
    const c = cv.current as HTMLCanvasElement;
    if (c.dataset.erasing === "1") {
      delete c.dataset.erasing;
      return;
    }
    const s = cur.current;
    cur.current = null;
    if (s && s.p.length >= 3) onChange([...strokesRef.current, { ...s, p: s.p.map((v, i) => (i % 3 === 2 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10)) }]);
  };

  return (
    <div ref={wrap} className={`ink-layer ${active ? "on" : ""}`} style={{ minHeight: height }}>
      <canvas ref={cv} style={{ width: size.w, height: size.h, touchAction: active ? "none" : "auto" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    </div>
  );
}

export { PALETTE };
