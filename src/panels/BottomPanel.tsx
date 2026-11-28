import { Bug, Gauge, SquareTerminal, TriangleAlert, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Term } from "@/terminal/Term";
import { summarize } from "@/errors/diagnostics";
import { useApp, type BottomTab } from "@/store/app";
import { DebugPanel } from "./DebugPanel";
import { Problems } from "./Problems";
import { Profile } from "./Profile";

export function BottomPanel() {
  const t = useT();
  const tab = useApp((s) => s.bottomTab);
  const set = useApp((s) => s.set);
  const diagnostics = useApp((s) => s.diagnostics);
  const dbg = useApp((s) => s.debug.status);
  const { errors, warnings } = summarize(diagnostics);
  const tabs: [BottomTab, string, string | undefined, LucideIcon][] = [
    ["terminal", t("tab.terminal"), undefined, SquareTerminal],
    ["problems", t("tab.problems"), errors + warnings > 0 ? `${errors} · ${warnings}` : undefined, TriangleAlert],
    ["debug", t("tab.debug"), dbg !== "off" ? "●" : undefined, Bug],
    ["profile", t("tab.profile"), undefined, Gauge],
  ];
  return (
    <div className="bottom panel">
      <div className="btabs">
        {tabs.map(([id, label, badge, Icon]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => set({ bottomTab: id })}>
            <Icon size={15} />
            {label}
            {badge && <span className={`badge ${errors > 0 && id === "problems" ? "bad" : ""}`}>{badge}</span>}
          </button>
        ))}
      </div>
      <div className="bbody">
        <div className="bpane" hidden={tab !== "terminal"}>
          <Term />
        </div>
        <div className="bpane" hidden={tab !== "problems"}>
          <Problems />
        </div>
        <div className="bpane" hidden={tab !== "debug"}>
          <DebugPanel />
        </div>
        <div className="bpane" hidden={tab !== "profile"}>
          <Profile />
        </div>
      </div>
    </div>
  );
}
