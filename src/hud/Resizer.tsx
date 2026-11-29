import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { beginDrag, endDrag } from "@/lib/dragui";

interface DragOpts {
  axis: "x" | "y";
  /** sentido: +1 quando arrastar para a direita/baixo aumenta; -1 no contrário */
  sign: 1 | -1;
  value: number;
  clamp: (v: number) => number;
  onChange: (v: number) => void;
  /** chamado ao soltar, com o valor "cru" (sem limite) — permite fechar o painel ao puxar até o fim */
  onEnd?: (raw: number, moved: boolean) => void;
  /** só começa a arrastar se isto devolver true (ex.: clique no espaço vazio da barra de abas) */
  accept?: (e: PointerEvent<HTMLElement>) => boolean;
}

/** Arrastar com o mouse: devolve os ouvintes e se está arrastando agora. */
export function useDrag({ axis, sign, value, clamp, onChange, onEnd, accept }: DragOpts) {
  const start = useRef<{ p: number; v: number; moved: boolean } | null>(null);
  const [drag, setDrag] = useState(false);
  const pos = (e: PointerEvent<HTMLElement>) => (axis === "x" ? e.clientX : e.clientY);
  const handlers = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || (accept && !accept(e))) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* evento sintético: sem captura */
      }
      // sem isto o navegador começa a selecionar texto e imagens (o minimapa ficava azul)
      e.preventDefault();
      beginDrag(axis);
      start.current = { p: pos(e), v: value, moved: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const s = start.current;
      if (!s) return;
      const d = pos(e) - s.p;
      // um clique parado não é arrasto (não mexe no tamanho, não atrapalha o clique nas abas)
      if (!s.moved && Math.abs(d) < 4) return;
      if (!s.moved) {
        s.moved = true;
        setDrag(true);
      }
      onChange(clamp(s.v + sign * d));
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const s = start.current;
      start.current = null;
      setDrag(false);
      endDrag();
      if (s) onEnd?.(s.v + sign * (pos(e) - s.p), s.moved);
    },
    onPointerCancel: () => {
      start.current = null;
      setDrag(false);
      endDrag();
    },
  };
  return { handlers, drag };
}

interface Props {
  /** `x` arrasta na horizontal (largura), `y` na vertical (altura) */
  axis: "x" | "y";
  /** em qual borda do painel a alça fica (só para `x`) */
  edge?: "left" | "right";
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  /** duplo clique (padrão: volta ao tamanho de fábrica) */
  onDouble?: () => void;
  /** soltar com o valor cru abaixo disto fecha o painel */
  collapseBelow?: number;
  onCollapse?: () => void;
  label?: string;
}

/**
 * Alça para redimensionar um painel: pílula sempre visível, azul ao passar o mouse, setas do teclado ajustam de 20 em 20 px.
 * Sem animação.
 */
export function Resizer({ axis, edge = "right", value, min, max, onChange, onDouble, collapseBelow, onCollapse, label }: Props) {
  const clamp = (v: number) => Math.round(Math.min(max, Math.max(min, v)));
  const { handlers, drag } = useDrag({
    axis,
    sign: axis === "x" && edge === "right" ? 1 : -1,
    value,
    clamp,
    onChange,
    onEnd: (raw, moved) => {
      if (moved && collapseBelow !== undefined && raw < collapseBelow) onCollapse?.();
    },
  });
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const grow = axis === "y" ? "ArrowUp" : edge === "right" ? "ArrowRight" : "ArrowLeft";
    const shrink = axis === "y" ? "ArrowDown" : edge === "right" ? "ArrowLeft" : "ArrowRight";
    if (e.key !== grow && e.key !== shrink) return;
    e.preventDefault();
    onChange(clamp(value + (e.key === grow ? 20 : -20)));
  };
  return (
    <div
      className={`rz ${axis} ${axis === "x" ? edge : ""} ${drag ? "drag" : ""}`}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      onKeyDown={onKey}
      onDoubleClick={() => (onDouble ? onDouble() : onChange(clamp(axis === "x" ? 264 : 300)))}
      {...handlers}
    />
  );
}
