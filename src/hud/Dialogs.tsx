import { Compass, Copy, Download, FilePlus, FolderOpen, Keyboard, Moon, Monitor, Palette, PenLine, RefreshCw, SlidersHorizontal, Sun, Trophy, X, type LucideIcon } from "lucide-react";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { labelFor, SCHEMES, bindingLabel, type Action } from "@/lib/keys";
import { basename } from "@/lib/paths";
import { hasSourceExt } from "@/lib/modes";
import { AUTHOR, openExternal } from "@/lib/about";
import { startTour } from "@/tour/flow";
import { Contacts, PixSupport } from "./Onboarding";
import { useConfirm } from "@/store/confirm";
import { newTab, openFileDialog, openFolderDialog, openPath, openProject, refreshToolchain } from "@/store/actions";
import { useApp } from "@/store/app";
import type { StyleId } from "@/format/style";
import { useSettings, type Mode } from "@/store/settings";
import { sound } from "@/lib/sound";
import type { KeyStyle } from "@/store/settings";
import { useState } from "react";
import { closeUpdateDialog, currentVersion, installUpdate, RELEASES_URL, skipUpdate } from "@/lib/updater";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className={`modal panel ${wide ? "wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span className="stitle">{title}</span>
          <button className="tclose" onClick={onClose} aria-label="close">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

type SetTab = "general" | "editor" | "appearance" | "keys";

export function Settings() {
  const t = useT();
  const s = useSettings();
  const mode = useApp((st) => st.mode);
  const [tab, setTab] = useState<SetTab>("general");
  const close = () => useApp.getState().set({ settingsOpen: false });
  const stds = ["", "c99", "c11", "c17", "c23", "gnu11", "gnu17"];
  const modes: Mode[] = ["light", "dark", "system"];
  const modeIcon: Record<Mode, LucideIcon> = { light: Sun, dark: Moon, system: Monitor };
  const tabs: [SetTab, string, LucideIcon][] = [
    ["general", t("set.tab.general"), SlidersHorizontal],
    ["editor", t("set.tab.editor"), PenLine],
    ["appearance", t("set.tab.appearance"), Palette],
    ["keys", t("set.tab.keys"), Keyboard],
  ];
  return (
    <Modal title={t("set.title")} onClose={close}>
      <div className="settabs" role="tablist">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}>
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      <div className="form" style={{ marginTop: 16 }}>
        {tab === "general" && (
          <>
            <label>
              {t("set.lang")}
              <select value={s.lang} onChange={(e) => s.set({ lang: e.target.value as "pt" | "en" })}>
                <option value="pt">Português (BR)</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.freeMode} onChange={(e) => s.set({ freeMode: e.target.checked })} />
              <span>
                {t("game.free")} <small className="dim">· {t("game.freeSub")}</small>
              </span>
            </label>
            <label>
              {t("game.dailyGoal")}
              <select value={s.dailyGoal} onChange={(e) => s.set({ dailyGoal: Number(e.target.value) })}>
                {[10, 20, 40].map((g) => (
                  <option key={g} value={g}>
                    {g} XP
                  </option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.owlTips} onChange={(e) => s.set({ owlTips: e.target.checked })} />
              {t("game.owlTips")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.libraryAnim} onChange={(e) => s.set({ libraryAnim: e.target.checked })} />
              {t("set.libraryAnim")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.autoUpdate} onChange={(e) => s.set({ autoUpdate: e.target.checked })} />
              {t("set.autoUpdate")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.autosave} onChange={(e) => s.set({ autosave: e.target.checked })} />
              {t("set.autosave")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.showWelcome} onChange={(e) => s.set({ showWelcome: e.target.checked })} />
              {t("set.welcome")}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={s.sound}
                onChange={(e) => {
                  s.set({ sound: e.target.checked });
                  if (e.target.checked) sound.preview();
                }}
              />
              {t("set.sound")}
            </label>
            <label className={`check ${s.sound ? "" : "dim"}`}>
              <input type="checkbox" checked={s.uiSounds} disabled={!s.sound} onChange={(e) => s.set({ uiSounds: e.target.checked })} />
              {t("set.uiSounds")}
            </label>
            <label className={`check ${s.sound ? "" : "dim"}`}>
              <input type="checkbox" checked={s.keySounds} disabled={!s.sound} onChange={(e) => {
                s.set({ keySounds: e.target.checked });
                if (e.target.checked) sound.keyPreview();
              }} />
              {t("set.keySounds")}
            </label>
            <label className={s.sound && s.keySounds ? "" : "dim"}>
              {t("set.keyStyle")}
              <span className="volrow">
                <select
                  value={s.keyStyle}
                  disabled={!s.sound || !s.keySounds}
                  onChange={(e) => {
                    s.set({ keyStyle: e.target.value as KeyStyle });
                    sound.keyPreview(e.target.value as KeyStyle);
                  }}
                >
                  {(["soft", "clicky", "wood"] as KeyStyle[]).map((k) => (
                    <option key={k} value={k}>
                      {t(`set.keyStyle.${k}` as const)}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn small" disabled={!s.sound || !s.keySounds} onClick={() => sound.keyPreview()}>
                  {t("onb.soundTry")}
                </button>
              </span>
            </label>
            <label className={s.sound ? "" : "dim"}>
              {t("set.volume")}: {s.volume}%
              <span className="volrow">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={s.volume}
                  disabled={!s.sound}
                  aria-label={t("set.volume")}
                  onChange={(e) => s.set({ volume: Number(e.target.value) })}
                  onPointerUp={() => sound.preview()}
                  onKeyUp={() => sound.preview()}
                />
                <button type="button" className="btn small" disabled={!s.sound} onClick={() => sound.preview()}>
                  {t("onb.soundTry")}
                </button>
              </span>
            </label>
          </>
        )}
        {tab === "editor" && (
          <>
            <label>
              {t("set.font")}: {s.fontSize}px
              <input type="range" min={11} max={24} value={s.fontSize} onChange={(e) => s.set({ fontSize: Number(e.target.value) })} />
            </label>
            <label>
              {t("set.std")}
              <select value={s.std} disabled={mode !== "c"} onChange={(e) => s.set({ std: e.target.value })}>
                {stds.map((x) => (
                  <option key={x} value={x}>
                    {x || "default"}
                  </option>
                ))}
              </select>
              {mode === "asm" && <small className="dim">{t("set.asmNote")}</small>}
            </label>
            <label>
              {t("set.formatStyle")}
              <select value={s.formatStyle} onChange={(e) => s.set({ formatStyle: e.target.value as StyleId })}>
                {(["buture", "kr", "allman"] as StyleId[]).map((id) => (
                  <option key={id} value={id}>
                    {t(`set.fmt.${id}` as const)}
                  </option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.formatOnSave} onChange={(e) => s.set({ formatOnSave: e.target.checked })} />
              {t("set.formatOnSave")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.fullOnRun} onChange={(e) => s.set({ fullOnRun: e.target.checked })} />
              {t("set.fullOnRun")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.nativeFull} onChange={(e) => s.set({ nativeFull: e.target.checked })} />
              {t("set.nativeFull")}
            </label>
            <label className="check">
              <input type="checkbox" checked={s.minimap} onChange={(e) => s.set({ minimap: e.target.checked })} />
              {t("set.minimap")}
            </label>
          </>
        )}
        {tab === "appearance" && (
          <>
            <label>
              {t("set.mode")}
              <div className="seg">
                {modes.map((m) => (
                  <button key={m} className={s.mode === m ? "on" : ""} onClick={() => s.set({ mode: m })}>
                    {(() => {
                      const I = modeIcon[m];
                      return <I size={15} />;
                    })()}
                    {t(`set.mode.${m}` as const)}
                  </button>
                ))}
              </div>
            </label>
            <label className="check">
              <input type="checkbox" checked={s.reduceTransparency} onChange={(e) => s.set({ reduceTransparency: e.target.checked })} />
              {t("set.reduce")}
            </label>
          </>
        )}
        {tab === "keys" && (
          <label>
            {t("set.keys")}
            <select value={s.keyScheme} onChange={(e) => s.set({ keyScheme: e.target.value as "buture" | "xcode" })}>
              <option value="buture">{t("set.keys.buture")}</option>
              <option value="xcode">{t("set.keys.xcode")}</option>
            </select>
          </label>
        )}
      </div>
    </Modal>
  );
}

export function About() {
  const t = useT();
  const tc = useApp((s) => s.toolchain);
  return (
    <Modal title={`ButureBlocks ${currentVersion()}`} onClose={() => useApp.getState().set({ aboutOpen: false })} wide>
      <p>{t("about.text")}</p>
      <p className="dim">{tc ? tc.version : t("tc.missing")}</p>
      <p className="dim" style={{ fontSize: 12 }}>{t("about.license")}</p>
      <h5 className="stitle" style={{ margin: "18px 0 10px" }}>{t("about.me")}</h5>
      <div className="meet about-me">
        <span className="photo"><img className="onb-photo" src={AUTHOR.photo} alt={AUTHOR.name} /></span>
        <div>
          <h3>{AUTHOR.name}</h3>
          <p className="dim">{t("onb.role")}</p>
          <Contacts />
        </div>
      </div>
      <h5 className="stitle" style={{ margin: "18px 0 10px" }}>{t("support.title")}</h5>
      <PixSupport />
    </Modal>
  );
}

/** Pergunta de sim/não dentro do app, no lugar da caixa do sistema. */
export function ConfirmDialog() {
  const req = useConfirm((s) => s.req);
  if (!req) return null;
  const answer = (v: boolean) => {
    useConfirm.setState({ req: null });
    req.resolve(v);
  };
  return (
    <div className="modal-back confirm-back" onMouseDown={() => answer(false)}>
      <div
        className="modal panel confirm-dlg"
        role="alertdialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && answer(false)}
      >
        <div className="modal-body">
          <p className="confirm-text">{req.text}</p>
          <div className="confirm-btns">
            <button className="btn" autoFocus onClick={() => answer(false)}>
              {req.cancel}
            </button>
            <button className={`btn ${req.danger ? "danger" : "primary"}`} onClick={() => answer(true)}>
              {req.ok}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const SHORT_GROUPS: [string, Action[]][] = [
  ["short.group.general", ["run", "build", "stop", "format", "save", "saveAs", "open", "openFolder", "new", "close", "quickOpen", "settings", "help"]],
  ["short.group.panels", ["navigator", "debugArea", "inspector", "library", "termFullscreen"]],
  ["short.group.debug", ["debug", "continue", "stepOver", "stepInto", "stepOut", "toggleBreakpoint"]],
];

const ACTION_LABEL: Record<Action, string> = {
  run: "run.run", build: "run.build", stop: "run.stop", format: "run.format", save: "file.save", saveAs: "file.saveAs", open: "file.open",
  openFolder: "file.openFolder", new: "file.new", close: "file.close", quickOpen: "view.quickOpen", settings: "view.settings", help: "help.shortcuts",
  navigator: "view.navigator", debugArea: "view.debugArea", inspector: "view.inspector", debug: "run.debug", continue: "dbg.continue",
  stepOver: "dbg.next", stepInto: "dbg.step", stepOut: "dbg.finish", toggleBreakpoint: "nav.breakpoints", termFullscreen: "term.fullscreen", library: "lib.title",
};

export function Shortcuts() {
  const t = useT();
  const scheme = useSettings((s) => s.keyScheme);
  return (
    <Modal title={t("short.title")} onClose={() => useApp.getState().set({ shortcutsOpen: false })}>
      <p className="dim">{t(`set.keys.${scheme}` as const)}</p>
      {SHORT_GROUPS.map(([group, actions]) => (
        <div key={group}>
          <h5 className="stitle" style={{ margin: "12px 0 4px" }}>{t(group as Parameters<typeof t>[0])}</h5>
          <table className="vars">
            <tbody>
              {actions.map((a) => {
                const list = SCHEMES[scheme][a];
                if (!list?.length) return null;
                return (
                  <tr key={a}>
                    <td className="vn">
                      {list.map((b) => (
                        <kbd key={bindingLabel(b)}>{bindingLabel(b)}</kbd>
                      ))}
                    </td>
                    <td className="vv">{t(ACTION_LABEL[a] as Parameters<typeof t>[0])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </Modal>
  );
}

/** Janela de boas-vindas, como a do Xcode: a coruja, as ações principais e os recentes. */
export function Welcome() {
  const t = useT();
  const mode = useApp((s) => s.mode);
  const recent = useApp((s) => s.recent);
  const show = useSettings((s) => s.showWelcome);
  const scheme = useSettings((s) => s.keyScheme);
  const set = useApp((s) => s.set);
  const close = () => set({ welcomeOpen: false });
  const acts: [LucideIcon, string, string, () => void][] = [
    [Compass, t("welcome.tour"), t("welcome.tourSub"), () => startTour()],
    [FilePlus, t("welcome.new"), t("welcome.newSub"), () => newTab()],
    [FolderOpen, t("welcome.open"), t("welcome.openSub"), () => void openFileDialog()],
    [FolderOpen, t("welcome.folder"), t("welcome.folderSub"), () => void openFolderDialog()],
    [Trophy, t("welcome.trails"), t("welcome.trailsSub"), () => {
      set({ sideTab: "missions" });
      useSettings.getState().set({ sidebar: true });
    }],
  ];
  return (
    <Modal title={t("welcome.title")} onClose={close} wide>
      <div className="welcome">
        <div className="l">
          <img src="/logo.svg" alt="" />
          <h2>{mode === "asm" ? "Assembly Buture" : mode === "py" ? "Python Buture" : mode === "circ" ? "Circuitos Buture" : "ButureBlocks"}</h2>
          <p>{t("welcome.sub")}</p>
          <p>{labelFor(scheme, "run")} · {labelFor(scheme, "quickOpen")}</p>
        </div>
        <div className="r">
          {acts.map(([Icon, title, sub, run]) => (
            <button
              key={title}
              className="act"
              onClick={() => {
                close();
                run();
              }}
            >
              <Icon size={22} />
              <span>
                <b>{title}</b>
                <span>{sub}</span>
              </span>
            </button>
          ))}
          {recent.length > 0 && <h5>{t("welcome.recent")}</h5>}
          {recent.slice(0, 5).map((p) => (
            <button
              key={p}
              className="act"
              title={p}
              onClick={() => {
                close();
                void (hasSourceExt(p) ? openPath(p) : openProject(p));
              }}
            >
              <span>
                <b>{basename(p)}</b>
                <span>{p}</span>
              </span>
            </button>
          ))}
          <label className="check">
            <input type="checkbox" checked={show} onChange={(e) => useSettings.getState().set({ showWelcome: e.target.checked })} />
            {t("welcome.show")}
          </label>
        </div>
      </div>
    </Modal>
  );
}

export function ToolchainSetup() {
  const t = useT();
  const tc = useApp((s) => s.toolchain);
  const dismissed = useApp((s) => s.tcDismissed);
  const progress = useApp((s) => s.toolProgress);
  const set = useApp((s) => s.set);
  const [hint, setHint] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    void api.hint().then(setHint);
  }, []);
  if (tc !== null || dismissed) return null;
  const win = hint === "windows";
  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  return (
    <Modal title={t("tc.missing")} onClose={() => set({ tcDismissed: true })}>
      {win ? (
        <>
          <p>{t("tc.winText")}</p>
          <button
            className="btn primary"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setErr("");
              api
                .install()
                .then(() => refreshToolchain())
                .catch((e) => setErr(String(e)))
                .finally(() => setBusy(false));
            }}
          >
            <Download size={16} /> {t("tc.install")}
          </button>
          {busy && progress && (
            <div className="bar">
              <i style={{ width: `${pct}%` }} />
              <small>
                {progress.stage} {pct ? `${pct}%` : ""}
              </small>
            </div>
          )}
          {err && <p className="bad">{err}</p>}
        </>
      ) : (
        <>
          <p>{t("tc.linuxText")}</p>
          <pre className="cmd">{hint}</pre>
          <div className="row">
            <button className="btn" onClick={() => void navigator.clipboard.writeText(hint)}>
              <Copy size={15} /> {t("tc.copy")}
            </button>
            <button className="btn primary" onClick={() => void refreshToolchain()}>
              <RefreshCw size={15} /> {t("tc.recheck")}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

export function Toasts() {
  const toasts = useApp((s) => s.toasts);
  return (
    <div className="toasts">
      {toasts.map((x) => (
        <div key={x.id} className={`toast ${x.kind}`}>
          {x.text}
        </div>
      ))}
    </div>
  );
}

/** Atualizações: resultado da verificação, notas da versão nova, download com progresso e erros. */
export function UpdateDialog() {
  const t = useT();
  const dlg = useApp((s) => s.updateDlg);
  const update = useApp((s) => s.update);
  if (!dlg) return null;
  const busy = dlg.status === "installing";
  const body = (() => {
    switch (dlg.status) {
      case "checking":
        return <p className="dim">{t("upd.checking")}</p>;
      case "none":
        return <p>{t("upd.none", { v: currentVersion() })}</p>;
      case "error":
        return (
          <>
            <p>{t("upd.error")}</p>
            <p className="dim" style={{ fontSize: 12, wordBreak: "break-word" }}>{dlg.error}</p>
          </>
        );
      case "installing":
        return (
          <>
            <p>{t("upd.installing")}</p>
            <div className="bar" role="progressbar" aria-valuenow={dlg.progress ?? undefined}>
              <i style={{ width: `${dlg.progress ?? 100}%` }} />
            </div>
            <p className="dim" style={{ fontSize: 12 }}>{dlg.progress === null ? "…" : `${dlg.progress}%`}</p>
          </>
        );
      case "found":
        return update ? (
          <>
            <p>{t("upd.from", { a: currentVersion(), b: update.version })}</p>
            {update.notes && <pre className="upd-notes">{update.notes}</pre>}
          </>
        ) : (
          <p>{t("upd.none", { v: currentVersion() })}</p>
        );
    }
  })();
  return (
    <Modal title={t("upd.title")} onClose={closeUpdateDialog}>
      {body}
      <div className="row" style={{ justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
        {dlg.status === "found" && update && (
          <>
            <button className="btn" onClick={skipUpdate}>{t("upd.skip")}</button>
            <button className="btn" onClick={closeUpdateDialog}>{t("upd.later")}</button>
            <button className="btn primary" onClick={() => void installUpdate()}>{t("upd.now")}</button>
          </>
        )}
        {dlg.status === "error" && (
          <>
            <button className="btn" onClick={() => void openExternal(RELEASES_URL)}>{t("upd.site")}</button>
            <button className="btn" onClick={closeUpdateDialog}>{t("upd.close")}</button>
          </>
        )}
        {(dlg.status === "none" || dlg.status === "checking") && (
          <button className="btn" onClick={closeUpdateDialog}>{t("upd.close")}</button>
        )}
        {busy && <span className="dim" style={{ fontSize: 12 }}>{t("upd.wait")}</span>}
      </div>
    </Modal>
  );
}
