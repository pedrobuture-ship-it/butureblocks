import { useEffect } from "react";
import { dbgContinue, dbgFinish, dbgNext, dbgStep } from "@/debug/session";
import { Editor } from "@/editor/Editor";
import { TabBar } from "@/editor/TabBar";
import { About, Settings, Shortcuts, ToolchainSetup, Toasts } from "@/hud/Dialogs";
import { MenuBar } from "@/hud/MenuBar";
import { LearnPane } from "@/learn/LearnPane";
import { getItem } from "@/learn/tracks";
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
  runActive,
  saveTab,
  startDebug,
  stopDebug,
  stopRun,
} from "@/store/actions";
import { useApp } from "@/store/app";
import { formatDocument } from "@/format/apply";
import { applyTheme } from "@/lib/theme";
import { useSettings } from "@/store/settings";

function useGlobalKeys(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useApp.getState();
      const ctrl = e.ctrlKey || e.metaKey;
      const prevent = () => {
        e.preventDefault();
        e.stopPropagation();
      };
      if (e.altKey && e.shiftKey && e.code === "KeyF") {
        prevent();
        void formatDocument();
      } else if (e.key === "F9") {
        prevent();
        void runActive();
      } else if (e.key === "F8") {
        prevent();
        void build();
      } else if (e.key === "F5") {
        prevent();
        if (e.shiftKey) void (s.debug.status !== "off" ? stopDebug() : stopRun());
        else if (s.debug.status === "paused") void dbgContinue();
        else void startDebug();
      } else if (e.key === "F10" && s.debug.status === "paused") {
        prevent();
        void dbgNext();
      } else if (e.key === "F11" && s.debug.status === "paused") {
        prevent();
        void (e.shiftKey ? dbgFinish() : dbgStep());
      } else if (e.key === "F1") {
        prevent();
        s.set({ shortcutsOpen: true });
      } else if (ctrl && e.key.toLowerCase() === "s") {
        prevent();
        void saveTab(s.activeId, e.shiftKey);
      } else if (ctrl && e.key.toLowerCase() === "o") {
        prevent();
        void (e.shiftKey ? openFolderDialog() : openFileDialog());
      } else if (ctrl && e.key.toLowerCase() === "n") {
        prevent();
        newTab();
      } else if (ctrl && e.key.toLowerCase() === "w") {
        prevent();
        void closeTab(s.activeId);
      } else if (ctrl && e.key.toLowerCase() === "b") {
        prevent();
        const st = useSettings.getState();
        st.set({ sidebar: !st.sidebar });
      } else if (ctrl && e.key === ",") {
        prevent();
        s.set({ settingsOpen: true });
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
  const shortcutsOpen = useApp((s) => s.shortcutsOpen);
  const readId = useApp((s) => s.readId);
  const tabLearn = useApp((s) => s.tabs.find((t) => t.id === s.activeId)?.learnId);
  const learnItem = getItem(readId ?? tabLearn);
  const reading = !!learnItem && (learnItem.kind === "lesson" || learnItem.kind === "quiz");

  useGlobalKeys();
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
  }, [settings.mode]);

  return (
    <div className="app">
      <MenuBar />
      <div className={`main ${settings.sidebar ? "" : "no-side"}`}>
        {settings.sidebar && <Sidebar />}
        <section className="center">
          <TabBar />
          {reading && learnItem && <LearnPane item={learnItem} full />}
          <div className={`stage ${learnItem && !reading ? "with-learn" : ""} ${reading ? "hidden" : ""}`}>
            {learnItem && !reading && <LearnPane item={learnItem} full={false} />}
            <div className="work">
              <div className="editor-wrap panel">
                <Editor />
              </div>
              <BottomPanel />
            </div>
          </div>
        </section>
      </div>
      <StatusBar />
      {settingsOpen && <Settings />}
      {aboutOpen && <About />}
      {shortcutsOpen && <Shortcuts />}
      <ToolchainSetup />
      <Toasts />
    </div>
  );
}
