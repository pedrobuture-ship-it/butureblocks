import {
  Bug, Compass, Cpu, Eye, FileCode2, FilePlus, FileText, FolderOpen, Hammer, Info, Keyboard, LibraryBig, PanelBottom, PanelLeft, PanelRight, Play, Plus, RefreshCw, Save, SaveAll,
  Search, Settings as SettingsIcon, Square, StepForward, WandSparkles, X, TriangleAlert, CircleX, type LucideIcon,
  CircuitBoard,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { dbgContinue } from "@/debug/session";
import { summarize } from "@/errors/diagnostics";
import { formatDocument } from "@/format/apply";
import { startTour } from "@/tour/flow";
import { useLibrary } from "@/library/state";
import { checkForUpdate, openUpdateDialog } from "@/lib/updater";
import { useT, type Key } from "@/lib/i18n";
import { labelFor, type Action } from "@/lib/keys";
import { templatesFor } from "@/lib/modes";
import {
  build, closeTab, generateAsmView, insertTemplate, newTab, openFileDialog, openFolderDialog, runActive, saveTab, setMode, startDebug, stopDebug, stopRun,
} from "@/store/actions";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

interface Item {
  icon: LucideIcon;
  label: Key;
  action?: Action;
  run: () => void;
  sep?: boolean;
}

/** O que a área de atividade (centro da barra) diz agora, como o "Build Succeeded" do Xcode. */
function useActivity() {
  const t = useT();
  const build_ = useApp((s) => s.build);
  const running = useApp((s) => s.running);
  const dbg = useApp((s) => s.debug);
  const tc = useApp((s) => s.toolchain);
  const name = useApp((s) => activeTab(s).name);
  const mode = useApp((s) => s.mode);
  // o modo Circuitos não usa o compilador
  if (mode === "circ") return { text: t("act.idle"), kind: "idle" as const, name };
  if (tc === null) return { text: t("act.noCompiler"), kind: "fail" as const };
  if (build_.status === "compiling") return { text: t("act.compiling"), kind: "busy" as const };
  if (dbg.status === "paused") return { text: `${t("act.paused")} ${dbg.line ?? "—"}`, kind: "busy" as const, name };
  if (running || dbg.status === "running" || dbg.status === "starting") return { text: t("act.running"), kind: "busy" as const, name };
  if (build_.status === "fail") return { text: t("act.fail"), kind: "fail" as const, name };
  if (build_.status === "ok") return { text: `${t("act.ok")} · ${build_.ms} ms`, kind: "ok" as const, name };
  return { text: t("act.idle"), kind: "idle" as const, name };
}

function Activity() {
  const t = useT();
  const act = useActivity();
  const update = useApp((s) => s.update);
  const diags = useApp((s) => s.diagnostics);
  const live = useApp((s) => s.live);
  const tab = useApp((s) => activeTab(s));
  const set = useApp((s) => s.set);
  const settings = useSettings();
  const list = live && live.tabId === tab.id && live.diags.length > 0 ? live.diags : diags;
  const { errors, warnings } = summarize(list);
  const openIssues = () => {
    set({ sideTab: "problems" });
    settings.set({ sidebar: true });
  };
  return (
    <div className={`activity ${act.kind}`} role="status">
      <span className="dot-s" />
      <span className="what">
        {"name" in act && act.name ? <b>{act.name}</b> : null}
        {"name" in act && act.name ? " · " : ""}
        {act.text}
      </span>
      {update && (
        <button className="upd" onClick={openUpdateDialog}>
          {t("upd.available", { v: update.version })}
        </button>
      )}
      {(errors > 0 || warnings > 0) && (
        <span className="counts">
          {errors > 0 && (
            <button className="e" onClick={openIssues} title={t("nav.problems")}>
              <CircleX size={12} /> {errors}
            </button>
          )}
          {warnings > 0 && (
            <button className="w" onClick={openIssues} title={t("nav.problems")}>
              <TriangleAlert size={12} /> {warnings}
            </button>
          )}
        </span>
      )}
    </div>
  );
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
  const mode = useApp((s) => s.mode);
  const tc = useApp((s) => s.toolchain);
  const st = useSettings();
  const scheme = st.keyScheme;
  const stopping = running || dbg !== "off";

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as globalThis.Node)) setOpen(null);
    };
    window.addEventListener("mousedown", away);
    return () => window.removeEventListener("mousedown", away);
  }, []);

  const allMenus: { id: string; label: Key; items: Item[] }[] = [
    {
      id: "file",
      label: "menu.file",
      items: [
        { icon: FilePlus, label: "file.new", action: "new", run: () => newTab() },
        { icon: FolderOpen, label: "file.open", action: "open", run: () => void openFileDialog() },
        { icon: FolderOpen, label: "file.openFolder", action: "openFolder", run: () => void openFolderDialog() },
        { icon: Search, label: "view.quickOpen", action: "quickOpen", run: () => set({ quickOpen: true }), sep: true },
        { icon: Save, label: "file.save", action: "save", run: () => void saveTab(activeId), sep: true },
        { icon: SaveAll, label: "file.saveAs", action: "saveAs", run: () => void saveTab(activeId, true) },
        { icon: X, label: "file.close", action: "close", run: () => void closeTab(activeId), sep: true },
      ],
    },
    {
      id: "run",
      label: "menu.run",
      items: [
        { icon: Play, label: "run.run", action: "run", run: () => void runActive() },
        { icon: Hammer, label: "run.build", action: "build", run: () => void build() },
        { icon: WandSparkles, label: mode === "asm" ? "run.format.asm" : "run.format", action: "format", run: () => void formatDocument(), sep: true },
        { icon: Bug, label: "run.debug", action: "debug", run: () => void startDebug() },
        { icon: Square, label: "run.stop", action: "stop", run: () => void (dbg !== "off" ? stopDebug() : stopRun()) },
        ...(mode !== "asm" ? [{ icon: Cpu, label: "run.viewAsm" as Key, run: () => void generateAsmView(useApp.getState().asmView?.opt ?? 0), sep: true }] : []),
      ],
    },
    {
      id: "view",
      label: "menu.view",
      items: [
        { icon: PanelLeft, label: "view.navigator", action: "navigator", run: () => st.set({ sidebar: !st.sidebar }) },
        { icon: PanelBottom, label: "view.debugArea", action: "debugArea", run: () => st.set({ bottomOpen: !st.bottomOpen }) },
        { icon: PanelRight, label: "view.inspector", action: "inspector", run: () => st.set({ inspector: !st.inspector }) },
        { icon: SettingsIcon, label: "view.settings", action: "settings", run: () => set({ settingsOpen: true }), sep: true },
      ],
    },
    {
      id: "help",
      label: "menu.help",
      items: [
        { icon: Compass, label: "help.tour", run: () => startTour() },
        { icon: Eye, label: "help.welcome", run: () => set({ welcomeOpen: true }) },
        { icon: Keyboard, label: "help.shortcuts", action: "help", run: () => set({ shortcutsOpen: true }) },
        { icon: RefreshCw, label: "help.update", run: () => void checkForUpdate(true) },
        { icon: Info, label: "help.about", run: () => set({ aboutOpen: true }) },
      ],
    },
  ];
  // o modo Circuitos não compila nem depura: sem o menu Executar
  const menus = mode === "circ" ? allMenus.filter((m) => m.id !== "run") : allMenus;

  const ver = tc ? tc.version.replace(/\s*\(.*?\)\s*/, " ").replace(/^.*?(\d+\.\d+(\.\d+)?).*$/, "$1") : "";
  return (
    <header className="menubar" ref={ref}>
      <button className="brand" onClick={() => st.set({ sidebar: !st.sidebar })} title={t("view.navigator")} aria-label={t("view.navigator")} aria-pressed={st.sidebar}>
        <img src="/logo.svg" alt="" className="brand-mark" />
        <span className="brand-name">
          {mode === "asm" ? (
            <>
              Assembly <span>Buture</span>
            </>
          ) : mode === "py" ? (
            <>
              Python <span>Buture</span>
            </>
          ) : mode === "circ" ? (
            <>
              Circuitos <span>Buture</span>
            </>
          ) : (
            <>
              Buture<span>Blocks</span>
            </>
          )}
        </span>
      </button>
      <nav>
        {menus.map((m) => (
          <div key={m.id} className="menu">
            <button className={open === m.id ? "on" : ""} onClick={() => setOpen(open === m.id ? null : m.id)} onMouseEnter={() => open && open !== "scheme" && open !== "lib" && setOpen(m.id)}>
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
                      {it.action && labelFor(scheme, it.action) && <kbd>{labelFor(scheme, it.action)}</kbd>}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {mode !== "circ" && (
      <div className="tgroup">
        {stopping ? (
          <button className="tbtn stop" title={`${t("tb.stop")} (${labelFor(scheme, "stop")})`} aria-label={t("tb.stop")} onClick={() => void (dbg !== "off" ? stopDebug() : stopRun())}>
            <Square size={16} fill="currentColor" />
          </button>
        ) : (
          <button className="tbtn run" disabled={compiling} title={`${t("tb.run")} (${labelFor(scheme, "run")})`} aria-label={t("tb.run")} onClick={() => void runActive()}>
            <Play size={17} fill="currentColor" />
          </button>
        )}
        {dbg === "paused" ? (
          <button className="tbtn" title={t("dbg.continue")} aria-label={t("dbg.continue")} onClick={() => void dbgContinue()}>
            <StepForward size={17} />
          </button>
        ) : (
          <button className="tbtn" disabled={compiling || stopping} title={`${t("run.debug")} (${labelFor(scheme, "debug")})`} aria-label={t("run.debug")} onClick={() => void startDebug()}>
            <Bug size={16} />
          </button>
        )}
      </div>
      )}

      <div className="scheme" title={t("tb.scheme")}>
        <button className={open === "scheme" ? "on" : ""} onClick={() => setOpen(open === "scheme" ? null : "scheme")} aria-haspopup="menu">
          <img src="/logo.svg" alt="" />
          <span>ButureBlocks</span>
          <span className="sep">›</span>
          <span>{mode === "asm" ? "ASM" : mode === "py" ? "PY" : mode === "circ" ? "CIRC" : "C"}</span>
          {ver && <span className="dim">· {ver}</span>}
          <span className="dim">⌄</span>
        </button>
        {open === "scheme" && (
          <div className="dropdown panel" role="menu">
            {(["c", "py", "asm", "circ"] as const).map((m) => (
              <button
                key={m}
                data-mode={m}
                className={mode === m ? "cur" : ""}
                onClick={() => {
                  setOpen(null);
                  setMode(m);
                }}
              >
                <span className="mi">{m === "c" ? <FileText size={15} /> : m === "py" ? <FileCode2 size={15} /> : m === "circ" ? <CircuitBoard size={15} /> : <Cpu size={15} />}{t(m === "c" ? "scheme.c" : m === "py" ? "scheme.py" : m === "circ" ? "scheme.circ" : "scheme.asm")}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <button className="tbtn libbtn" title={`${t("lib.title")} (${labelFor(scheme, "library")})`} aria-label={t("lib.title")} onClick={() => useLibrary.getState().toggle()}>
        <LibraryBig size={17} />
      </button>

      <Activity />

      <div className="tgroup">
        <div className="menu">
          <button className={`tbtn ${open === "lib" ? "on" : ""}`} title={t("tb.library")} aria-label={t("tb.library")} onClick={() => setOpen(open === "lib" ? null : "lib")} style={{ padding: 0 }}>
            <Plus size={17} />
          </button>
          {open === "lib" && (
            <div className="dropdown panel" style={{ right: 0, left: "auto" }}>
              {templatesFor(mode).map((tp) => (
                <button
                  key={tp.id}
                  onClick={() => {
                    setOpen(null);
                    insertTemplate(tp.id);
                  }}
                >
                  <span className="mi">
                    <FilePlus size={15} />
                    {tp.name[st.lang]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button className={`tbtn ${st.bottomOpen ? "on" : ""}`} title={`${t("view.debugArea")} (${labelFor(scheme, "debugArea")})`} aria-label={t("view.debugArea")} aria-pressed={st.bottomOpen} onClick={() => st.set({ bottomOpen: !st.bottomOpen })}>
          <PanelBottom size={16} />
        </button>
        <button className={`tbtn ${st.inspector ? "on" : ""}`} title={`${t("view.inspector")} (${labelFor(scheme, "inspector")})`} aria-label={t("view.inspector")} aria-pressed={st.inspector} onClick={() => st.set({ inspector: !st.inspector })}>
          <PanelRight size={16} />
        </button>
      </div>
    </header>
  );
}
