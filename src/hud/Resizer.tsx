import { useRef, useState } from "react";

interface Props {
  /** `x` arrasta na horizontal (largura), `y` na vertical (altura) */
  axis: "x" | "y";
  /** em qual borda do painel a alça fica (só para `x`) */
  edge?: "left" | "right";
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}

/** Alça para redimensionar um painel arrastando. Sem animação; vira azul ao passar o mouse. */
export function Resizer({ axis, edge = "right", value, min, max, onChange }: Props) {
  const start = useRef<{ p: number; v: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const clamp = (v: number) => Math.round(Math.min(max, Math.max(min, v)));
  return (
    <div
      className={`rz ${axis} ${axis === "x" ? edge : ""} ${drag ? "drag" : ""}`}
      role="separator"
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuenow={value}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { p: axis === "x" ? e.clientX : e.clientY, v: value };
        setDrag(true);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        const d = (axis === "x" ? e.clientX : e.clientY) - s.p;
        // arrastar a borda direita para a direita aumenta; a borda esquerda e a de cima, ao contrário
        const sign = axis === "x" && edge === "right" ? 1 : -1;
        onChange(clamp(s.v + sign * d));
      }}
      onPointerUp={() => {
        start.current = null;
        setDrag(false);
      }}
      onDoubleClick={() => onChange(clamp(axis === "x" ? 264 : 300))}
    />
  );
}
