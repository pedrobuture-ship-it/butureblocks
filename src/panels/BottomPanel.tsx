import { BookOpen, Bug, Cpu, Gauge, SquareTerminal, TriangleAlert, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Term } from "@/terminal/Term";
import { summarize } from "@/errors/diagnostics";
import { Resizer } from "@/hud/Resizer";
import { useApp, type BottomTab } from "@/store/app";
import { useSettings } from "@/store/settings";
import { DebugPanel } from "./DebugPanel";
import { Problems } from "./Problems";
import { Profile } from "./Profile";
import { AsmView } from "./AsmView";
import { Reference } from "./Reference";

export function BottomPanel() {
  const t = useT();
  const tab = useApp((s) => s.bottomTab);
  const set = useApp((s) => s.set);
  const diagnostics = useApp((s) => s.diagnostics);
  const dbg = useApp((s) => s.debug.status);
  const mode = useApp((s) => s.mode);
  // no modo Assembly a depuração precisa de mais altura: registradores, flags, pilha e memória lado a lado
  const bottomH = useSettings((s) => s.bottomH);
  const tall = mode === "asm" && dbg !== "off" && tab === "debug";
  const { errors, warnings } = summarize(diagnostics);
  const tabs: [BottomTab, string, string | undefined, LucideIcon][] = [
    ["terminal", t("tab.terminal"), undefined, SquareTerminal],
    ["problems", t("tab.problems"), errors + warnings > 0 ? `${errors} · ${warnings}` : undefined, TriangleAlert],
    ["debug", t("tab.debug"), dbg !== "off" ? "●" : undefined, Bug],
    ["profile", t("tab.profile"), undefined, Gauge],
    mode === "asm" ? ["ref", t("tab.ref"), undefined, BookOpen] : ["asmview", t("tab.asmview"), undefined, Cpu],
  ];
  return (
    <div className="bottom panel" style={{ height: tall ? Math.max(bottomH, 380) : bottomH }}>
      <Resizer axis="y" value={bottomH} min={120} max={620} onChange={(v) => useSettings.getState().set({ bottomH: v })} />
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
        {tab === "asmview" && mode === "c" && (
          <div className="bpane">
            <AsmView />
          </div>
        )}
        {tab === "ref" && mode === "asm" && (
          <div className="bpane">
            <Reference />
          </div>
        )}
      </div>
    </div>
  );
}
