import { BookOpen, Bug, Cpu, Expand, FileCode2, Gauge, Maximize2, Minimize2, Shrink, SquareTerminal, TriangleAlert, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { Term } from "@/terminal/Term";
import { summarize } from "@/errors/diagnostics";
import { Resizer, useDrag } from "@/hud/Resizer";
import { useEffect, useRef, useState } from "react";
import { labelFor } from "@/lib/keys";
import { toggleTermFull } from "@/store/actions";
import { useApp, type BottomTab } from "@/store/app";
import { useSettings } from "@/store/settings";
import { DebugPanel } from "./DebugPanel";
import { Problems } from "./Problems";
import { Profile } from "./Profile";
import { AsmView } from "./AsmView";
import { PyC } from "./PyC";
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
  const maximized = useSettings((s) => s.bottomMax);
  const termFull = useApp((s) => s.termFull);
  const scheme = useSettings((s) => s.keyScheme);
  const fsKey = labelFor(scheme, "termFullscreen") ?? "";
  const running = useApp((s) => s.running);
  const termFont = useSettings((s) => s.termFont);
  const tall = mode === "asm" && dbg !== "off" && tab === "debug";
  // o painel nunca engole o editor: o máximo acompanha a altura da janela
  // (mede a coluna onde o painel mora; sobra pelo menos o editor com a barra de navegação)
  const ref = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(() => window.innerHeight - 140);
  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const measure = () => setAvail(host.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);
  const maxH = Math.max(160, avail - 150);
  const minH = 120;
  const base = maximized ? maxH : tall ? Math.max(bottomH, 380) : bottomH;
  const height = Math.min(maxH, Math.max(minH, base));
  const st = useSettings.getState;
  const setHeight = (v: number) => st().set({ bottomH: v, bottomMax: false });
  const toggleMax = () => st().set(maximized ? { bottomMax: false } : { bottomMax: true });
  const collapse = () => st().set({ bottomOpen: false, bottomMax: false, bottomH: Math.max(bottomH, 200) });
  // arrastar o espaço vazio da barra de abas também redimensiona (as abas continuam clicáveis)
  const barDrag = useDrag({
    axis: "y",
    sign: -1,
    value: height,
    clamp: (v) => Math.round(Math.min(maxH, Math.max(minH, v))),
    onChange: setHeight,
    onEnd: (raw, moved) => {
      if (moved && raw < 60) collapse();
    },
    accept: (e) => e.target === e.currentTarget,
  });
  const { errors, warnings } = summarize(diagnostics);
  const tabs: [BottomTab, string, string | undefined, LucideIcon][] = [
    ["terminal", t("tab.terminal"), undefined, SquareTerminal],
    ["problems", t("tab.problems"), errors + warnings > 0 ? `${errors} · ${warnings}` : undefined, TriangleAlert],
    ["debug", t("tab.debug"), dbg !== "off" ? "●" : undefined, Bug],
    ["profile", t("tab.profile"), undefined, Gauge],
    ...(mode === "py" ? [["pyc", t("tab.pyc"), undefined, FileCode2] as [BottomTab, string, string | undefined, LucideIcon]] : []),
    mode === "asm" ? ["ref", t("tab.ref"), undefined, BookOpen] : ["asmview", t("tab.asmview"), undefined, Cpu],
  ];
  return (
    <div ref={ref} className={`bottom panel ${maximized ? "maxed" : ""}`} style={{ height }}>
      <Resizer
        axis="y"
        value={height}
        min={minH}
        max={maxH}
        label={t("bottom.resize")}
        onChange={setHeight}
        onDouble={toggleMax}
        collapseBelow={60}
        onCollapse={collapse}
      />
      {termFull && (
        <div className="tfbar" role="toolbar">
          <span className={`tfstate ${running ? "run" : ""}`}>{running ? t("term.running") : t("term.ended")}</span>
          <span className="spacer" />
          <span className="dim tfhint">{t("term.fontHint", { n: termFont })}</span>
          <button className="btn small" onClick={() => void toggleTermFull(false)}>
            <Shrink size={14} /> {t("term.exitFull")} <kbd>{fsKey}</kbd>
          </button>
        </div>
      )}
      <div className={`btabs ${barDrag.drag ? "drag" : ""}`} onDoubleClick={(e) => e.target === e.currentTarget && toggleMax()} {...barDrag.handlers}>
        {tabs.map(([id, label, badge, Icon]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => set({ bottomTab: id })}>
            <Icon size={15} />
            {label}
            {badge && <span className={`badge ${errors > 0 && id === "problems" ? "bad" : ""}`}>{badge}</span>}
          </button>
        ))}
        <span className="spacer" />
        <button className="btabicon" title={t(maximized ? "bottom.restore" : "bottom.maximize")} aria-label={t(maximized ? "bottom.restore" : "bottom.maximize")} aria-pressed={maximized} onClick={toggleMax}>
          {maximized ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        <button className="btabicon" title={`${t("term.fullscreen")} (${fsKey})`} aria-label={t("term.fullscreen")} onClick={() => void toggleTermFull(true)}>
          <Expand size={15} />
        </button>
      </div>
      <div className="bbody">
        <div className="bpane bpane-term" hidden={tab !== "terminal"}>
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
        {tab === "pyc" && mode === "py" && (
          <div className="bpane">
            <PyC />
          </div>
        )}
        {tab === "asmview" && mode !== "asm" && (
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
