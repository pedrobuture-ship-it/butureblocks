import { Plus, Trophy, X } from "lucide-react";
import { activateTab, closeTab, newTab } from "@/store/actions";
import { isDirty, useApp } from "@/store/app";

export function TabBar() {
  const all = useApp((s) => s.tabs);
  const mode = useApp((s) => s.mode);
  const activeId = useApp((s) => s.activeId);
  const tabs = all.filter((t) => t.mode === mode);
  return (
    <div className="tabbar">
      {tabs.map((t) => (
        <div
          key={t.id}
          className={`tab ${t.id === activeId ? "on" : ""}`}
          onClick={() => activateTab(t.id)}
          onAuxClick={(e) => e.button === 1 && void closeTab(t.id)}
          title={t.path ?? t.name}
        >
          <span className={`tfi ${/\.h$/i.test(t.name) ? "h" : t.mode === "asm" ? "s" : "c"}`}>{/\.h$/i.test(t.name) ? "H" : t.mode === "asm" ? "S" : "C"}</span>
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
