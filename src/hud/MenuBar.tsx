import {
  Bug, CircleHelp, WandSparkles, Eye, FilePlus, FileText, FolderOpen, Hammer, Info, Keyboard, PanelLeft, PanelLeftClose, Play, Save, SaveAll,
  Settings as SettingsIcon, Square, StepForward, X, Play as Run, type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { dbgContinue } from "@/debug/session";
import { useT, type Key } from "@/lib/i18n";
import {
  build,
  closeTab,
  newTab,
  openFileDialog,
  openFolderDialog,
  runActive,
  saveTab,
  startDebug,
  stopDebug,
  stopRun,
} from "@/store/actions";
import { formatDocument } from "@/format/apply";
import { useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

interface Item {
  icon: LucideIcon;
  label: Key;
  key?: string;
  run: () => void;
  sep?: boolean;
}

export function MenuBar() {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const set = useApp((s) => s.set);
  const running = useApp((s) => s.running);
  const dbg = useApp((s) => s.debug.status);
  const compiling = useApp((s) => s.build.status === "compiling");
  const activeId = useApp((s) => s.activeId);
  const sidebar = useSettings((s) => s.sidebar);
  const setSettings = useSettings((s) => s.set);

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as globalThis.Node)) setOpen(null);
    };
    window.addEventListener("mousedown", away);
    return () => window.removeEventListener("mousedown", away);
  }, []);

  const menus: { id: string; label: Key; icon: LucideIcon; items: Item[] }[] = [
    {
      id: "file",
      label: "menu.file",
      icon: FileText,
      items: [
        { icon: FilePlus, label: "file.new", key: "Ctrl+N", run: () => newTab() },
        { icon: FolderOpen, label: "file.open", key: "Ctrl+O", run: () => void openFileDialog() },
        { icon: FolderOpen, label: "file.openFolder", key: "Ctrl+⇧+O", run: () => void openFolderDialog() },
        { icon: Save, label: "file.save", key: "Ctrl+S", run: () => void saveTab(activeId), sep: true },
        { icon: SaveAll, label: "file.saveAs", key: "Ctrl+⇧+S", run: () => void saveTab(activeId, true) },
        { icon: X, label: "file.close", key: "Ctrl+W", run: () => void closeTab(activeId), sep: true },
      ],
    },
    {
      id: "run",
      label: "menu.run",
      icon: Run,
      items: [
        { icon: Play, label: "run.run", key: "F9", run: () => void runActive() },
        { icon: Hammer, label: "run.build", key: "F8", run: () => void build() },
        { icon: WandSparkles, label: "run.format", key: "⇧+Alt+F", run: () => void formatDocument(), sep: true },
        { icon: Bug, label: "run.debug", key: "F5", run: () => void startDebug() },
        { icon: Square, label: "run.stop", key: "⇧+F5", run: () => void (dbg !== "off" ? stopDebug() : stopRun()) },
      ],
    },
    {
      id: "view",
      label: "menu.view",
      icon: Eye,
      items: [
        { icon: PanelLeft, label: "view.sidebar", key: "Ctrl+B", run: () => setSettings({ sidebar: !sidebar }) },
        { icon: SettingsIcon, label: "view.settings", key: "Ctrl+,", run: () => set({ settingsOpen: true }) },
      ],
    },
    {
      id: "help",
      label: "menu.help",
      icon: CircleHelp,
      items: [
        { icon: Keyboard, label: "help.shortcuts", key: "F1", run: () => set({ shortcutsOpen: true }) },
        { icon: Info, label: "help.about", run: () => set({ aboutOpen: true }) },
      ],
    },
  ];

  return (
    <header className="menubar" ref={ref}>
      <button className="brand" onClick={() => setSettings({ sidebar: !sidebar })} title={t("view.sidebar")} aria-label={t("view.sidebar")} aria-pressed={sidebar}>
        <img src="/logo.svg" alt="" className="brand-mark" />
        <span className="brand-name">
          C-<span>Buture</span>
        </span>
        {sidebar ? <PanelLeftClose size={16} className="brand-ico" /> : <PanelLeft size={16} className="brand-ico" />}
      </button>
      <nav>
        {menus.map((m) => (
          <div key={m.id} className="menu">
            <button
              className={open === m.id ? "on" : ""}
              onClick={() => setOpen(open === m.id ? null : m.id)}
              onMouseEnter={() => open && setOpen(m.id)}
            >
              <m.icon size={15} />
              {t(m.label)}
            </button>
            {open === m.id && (
              <div className="dropdown panel">
                {m.items.map((it) => (
                  <div key={it.label}>
                    {it.sep && <hr />}
                    <button
                      onClick={() => {
                        setOpen(null);
                        it.run();
                      }}
                    >
                      <span className="mi">
                        <it.icon size={15} />
                        {t(it.label)}
                      </span>
                      {it.key && <kbd>{it.key}</kbd>}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="spacer" />
      <div className="runbtns">
        {dbg === "paused" && (
          <button className="btn" onClick={() => void dbgContinue()}>
            <StepForward size={16} /> {t("dbg.continue")}
          </button>
        )}
        {running || dbg !== "off" ? (
          <button className="btn danger" onClick={() => void (dbg !== "off" ? stopDebug() : stopRun())}>
            <Square size={14} fill="currentColor" /> {t("run.stop")}
          </button>
        ) : (
          <>
            <button className="btn" disabled={compiling} onClick={() => void startDebug()}>
              <Bug size={16} /> {t("run.debug")} <kbd>F5</kbd>
            </button>
            <button className="btn primary" disabled={compiling} onClick={() => void runActive()}>
              <Play size={16} fill="currentColor" /> {t("run.run")} <kbd>F9</kbd>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
