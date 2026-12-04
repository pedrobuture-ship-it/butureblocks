import { Plus, Trophy, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { activateTab, closeTab, newTab } from "@/store/actions";
import { beginDrag, endDrag } from "@/lib/dragui";
import { isDirty, useApp } from "@/store/app";

export function TabBar() {
  const all = useApp((s) => s.tabs);
  const mode = useApp((s) => s.mode);
  const activeId = useApp((s) => s.activeId);
  const tabs = all.filter((t) => t.mode === mode);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean; id: number } | null>(null);
  const swallowClick = useRef(false);

  // a aba ativa sempre fica visível (sem animação)
  useEffect(() => {
    ref.current?.querySelector(".tab.on")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId, tabs.length]);

  return (
    <div
      ref={ref}
      className="tabbar"
      // arrastar com o mouse rola as abas; um clique sem arrastar continua abrindo a aba
      onPointerDown={(e) => {
        swallowClick.current = false;
        if (e.button !== 0 || !ref.current) return;
        drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false, id: e.pointerId };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const el = ref.current;
        if (!d || !el) return;
        const dx = e.clientX - d.x;
        if (!d.moved && Math.abs(dx) > 5) {
          d.moved = true;
          beginDrag("x");
          el.classList.add("dragging");
          try {
            el.setPointerCapture(d.id);
          } catch {
            /* evento sintético: sem captura */
          }
        }
        if (d.moved) el.scrollLeft = d.left - dx;
      }}
      onPointerUp={() => {
        if (drag.current?.moved) {
          // engole só o clique que vem junto com este soltar (se o navegador não mandar, não pode sobrar para o próximo)
          swallowClick.current = true;
          setTimeout(() => (swallowClick.current = false), 250);
        }
        drag.current = null;
        endDrag();
        ref.current?.classList.remove("dragging");
      }}
      onPointerCancel={() => {
        drag.current = null;
        endDrag();
        ref.current?.classList.remove("dragging");
      }}
      onClickCapture={(e) => {
        if (!swallowClick.current) return;
        swallowClick.current = false;
        e.stopPropagation();
        e.preventDefault();
      }}
      // a rodinha do mouse (vertical) também anda pelas abas
      onWheel={(e) => {
        if (ref.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) ref.current.scrollLeft += e.deltaY;
      }}
    >
      {tabs.map((t) => (
        <div
          key={t.id}
          className={`tab ${t.id === activeId ? "on" : ""}`}
          onClick={() => activateTab(t.id)}
          onAuxClick={(e) => e.button === 1 && void closeTab(t.id)}
          title={t.path ?? t.name}
        >
          <span className={`tfi ${/\.h$/i.test(t.name) ? "h" : t.mode === "asm" ? "s" : t.mode === "py" ? "py" : t.mode === "circ" ? "circ" : t.mode === "sql" ? "sql" : "c"}`}>{/\.h$/i.test(t.name) ? "H" : t.mode === "asm" ? "S" : t.mode === "py" ? "Py" : t.mode === "circ" ? "Ω" : t.mode === "sql" ? "SQL" : "C"}</span>
          {t.learnId && <Trophy size={13} className="tmis" />}
          <span className="tname">{t.name}</span>
          {t.path && isDirty(t) && <span className="tdirty">●</span>}
          <button
            className="tclose"
            onClick={(e) => {
              e.stopPropagation();
              void closeTab(t.id);
            }}
            aria-label="close"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <button className="tadd" onClick={() => newTab()} aria-label="new">
        <Plus size={16} />
      </button>
    </div>
  );
}
