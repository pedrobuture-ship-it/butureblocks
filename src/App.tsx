import { useEffect, useMemo } from "react";
import { dbgContinue, dbgFinish, dbgNext, dbgStep, toggleBreakpoint } from "@/debug/session";
import { Editor } from "@/editor/Editor";
import { TabBar } from "@/editor/TabBar";
import { CircWork } from "@/circ/CircWork";
import { SqlWork } from "@/sql/SqlWork";
import { Library } from "@/library/Library";
import { useLibrary } from "@/library/state";
import { About, ConfirmDialog, Settings, Shortcuts, ToolchainSetup, Toasts, UpdateDialog, Welcome } from "@/hud/Dialogs";
import { Onboarding } from "@/hud/Onboarding";
import { Tour } from "@/tour/Tour";
import { Inspector } from "@/hud/Inspector";
import { QuickOpen } from "@/hud/QuickOpen";
import { JumpBar } from "@/editor/JumpBar";
import { actionFor } from "@/lib/keys";
import { startUiSounds } from "@/lib/uisound";
import { MenuBar } from "@/hud/MenuBar";
import { LearnPane } from "@/learn/LearnPane";
import { anyItem } from "@/learn/synthetic";
import { ProgressDialog } from "@/learn/Gamify";
import { Sidebar } from "@/hud/Sidebar";
import { StatusBar } from "@/hud/StatusBar";
import { BottomPanel } from "@/panels/BottomPanel";
import {
  build,
  closeTab,
  initApp,
  newTab,
  openFileDialog,
  openFolderDialog,
  pathOfTab,
  runActive,
  saveTab,
  startDebug,
  stopDebug,
  stopRun,
  toggleTermFull,
} from "@/store/actions";
import { activeTab, useApp } from "@/store/app";
import { formatDocument } from "@/format/apply";
import { applyTheme } from "@/lib/theme";
import { useSettings } from "@/store/settings";

function useGlobalKeys(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useApp.getState();
      const st = useSettings.getState();
      const action = actionFor(e, st.keyScheme);
      if (!action) return;
      // durante o tour só o próprio tour responde ao teclado
      if (s.tour) return;
      // em tela cheia o teclado é do programa (jogo): só o F11 pertence ao app
      if (s.termFull && action !== "termFullscreen") return;
      const paused = s.debug.status === "paused";
      // F6/F7/F8 e afins só são nossos quando o programa está pausado
      if ((action === "stepOver" || action === "stepInto" || action === "stepOut") && !paused) return;
      if (action === "continue" && !paused) return;
      e.preventDefault();
      e.stopPropagation();
      const tab = activeTab(s);
      switch (action) {
        case "run": void runActive(); break;
        case "build": void build(); break;
        case "stop": void (s.debug.status !== "off" ? stopDebug() : stopRun()); break;
        case "debug": void (paused ? dbgContinue() : startDebug()); break;
        case "continue": void dbgContinue(); break;
        case "stepOver": void dbgNext(); break;
        case "stepInto": void dbgStep(); break;
        case "stepOut": void dbgFinish(); break;
        case "format": void formatDocument(); break;
        case "save": void saveTab(s.activeId); break;
        case "saveAs": void saveTab(s.activeId, true); break;
        case "open": void openFileDialog(); break;
        case "openFolder": void openFolderDialog(); break;
        case "new": newTab(); break;
        case "close": void closeTab(s.activeId); break;
        case "settings": s.set({ settingsOpen: true }); break;
        case "help": s.set({ shortcutsOpen: true }); break;
        case "navigator": st.set({ sidebar: !st.sidebar }); break;
        case "debugArea": st.set({ bottomOpen: !st.bottomOpen }); break;
        case "inspector": st.set({ inspector: !st.inspector }); break;
        case "termFullscreen": void toggleTermFull(); break;
        case "quickOpen": s.set({ quickOpen: !s.quickOpen }); break;
        case "library": useLibrary.getState().toggle(); break;
        case "toggleBreakpoint": toggleBreakpoint(tab.id, pathOfTab(tab), s.cursor.line); break;
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
}

export default function App() {
  const settings = useSettings();
  const settingsOpen = useApp((s) => s.settingsOpen);
  const aboutOpen = useApp((s) => s.aboutOpen);
  const progressOpen = useApp((s) => s.progressOpen);
  const libraryOpen = useLibrary((s) => s.open);
  const shortcutsOpen = useApp((s) => s.shortcutsOpen);
  const readId = useApp((s) => s.readId);
  const mode = useApp((s) => s.mode);
  const quickOpen = useApp((s) => s.quickOpen);
  const welcomeOpen = useApp((s) => s.welcomeOpen);
  const termFull = useApp((s) => s.termFull);
  const running = useApp((s) => s.running);
  const dbgStatus = useApp((s) => s.debug.status);
  const buildStatus = useApp((s) => s.build.status);
  const bottomTab = useApp((s) => s.bottomTab);
  const tabLearn = useApp((s) => s.tabs.find((t) => t.id === s.activeId)?.learnId);
  const learnItem = useMemo(() => anyItem(readId ?? tabLearn, settings.lang), [readId, tabLearn, settings.lang]);
  const reading = !!learnItem && (learnItem.kind === "lesson" || learnItem.kind === "quiz" || learnItem.kind === "tx" || learnItem.kind === "norm");

  useGlobalKeys();
  // sons suaves de clique e de abrir/fechar painéis (os de abas e de salvar vêm das ações)
  useEffect(() => startUiSounds(), []);
  // executar, depurar, falhar ou pedir outra aba do painel de baixo abre a área de depuração
  useEffect(() => {
    if ((running || dbgStatus !== "off" || buildStatus === "fail") && !useSettings.getState().bottomOpen) useSettings.getState().set({ bottomOpen: true });
  }, [running, dbgStatus, buildStatus]);
  useEffect(() => {
    if (bottomTab !== "terminal" && !useSettings.getState().bottomOpen) useSettings.getState().set({ bottomOpen: true });
  }, [bottomTab]);
  useEffect(() => {
    void initApp();
  }, []);

  useEffect(() => {
    applyTheme();
    let mq: MediaQueryList | null = null;
    try {
      mq = window.matchMedia("(prefers-color-scheme: dark)");
    } catch {
      /* sem matchMedia */
    }
    mq?.addEventListener("change", applyTheme);
    return () => mq?.removeEventListener("change", applyTheme);
  }, [settings.mode, settings.reduceTransparency]);

  return (
    <div className={`app ${termFull ? "termfull" : ""}`}>
      <MenuBar />
      <div className="main" style={{ gridTemplateColumns: `${settings.sidebar ? "auto " : ""}minmax(0, 1fr)${settings.inspector ? " auto" : ""}` }}>
        {settings.sidebar && <Sidebar />}
        <section className="center">
          <TabBar />
          {reading && learnItem && <LearnPane item={learnItem} full />}
          <div className={`stage ${learnItem && !reading ? "with-learn" : ""} ${mode === "circ" || mode === "sql" ? "circ-stage" : ""} ${reading ? "hidden" : ""}`}>
            {learnItem && !reading && <LearnPane item={learnItem} full={false} />}
            {mode === "circ" ? (
              <CircWork />
            ) : mode === "sql" ? (
              <SqlWork />
            ) : (
              <div className="work">
                <div className="editor-col panel">
                  <JumpBar />
                  <div className="editor-wrap">
                    <Editor />
                  </div>
                </div>
                {settings.bottomOpen && <BottomPanel />}
              </div>
            )}
          </div>
        </section>
        {settings.inspector && <Inspector />}
      </div>
      <StatusBar />
      {settingsOpen && <Settings />}
      {aboutOpen && <About />}
      <UpdateDialog />
      {libraryOpen && <Library />}
      {progressOpen && <ProgressDialog />}
      {shortcutsOpen && <Shortcuts />}
      {welcomeOpen && <Welcome />}
      {quickOpen && <QuickOpen />}
      {!settings.onboarded && <Onboarding />}
      <ConfirmDialog />
      <Tour />
      <ToolchainSetup />
      <Toasts />
    </div>
  );
}
