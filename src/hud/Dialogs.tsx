import { Copy, Download, Moon, Monitor, RefreshCw, Sun, X, type LucideIcon } from "lucide-react";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { refreshToolchain } from "@/store/actions";
import { useApp } from "@/store/app";
import type { StyleId } from "@/format/style";
import { useSettings, type Mode } from "@/store/settings";
import { useState } from "react";

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className="modal panel" onMouseDown={(e) => e.stopPropagation()}>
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

export function Settings() {
  const t = useT();
  const s = useSettings();
  const close = () => useApp.getState().set({ settingsOpen: false });
  const stds = ["", "c99", "c11", "c17", "c23", "gnu11", "gnu17"];
  const modes: Mode[] = ["light", "dark", "system"];
  const modeIcon: Record<Mode, LucideIcon> = { light: Sun, dark: Moon, system: Monitor };
  return (
    <Modal title={t("set.title")} onClose={close}>
      <div className="form">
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
        <label>
          {t("set.lang")}
          <select value={s.lang} onChange={(e) => s.set({ lang: e.target.value as "pt" | "en" })}>
            <option value="pt">Português (BR)</option>
            <option value="en">English</option>
          </select>
        </label>
        <label>
          {t("set.font")}: {s.fontSize}px
          <input type="range" min={11} max={24} value={s.fontSize} onChange={(e) => s.set({ fontSize: Number(e.target.value) })} />
        </label>
        <label>
          {t("set.std")}
          <select value={s.std} onChange={(e) => s.set({ std: e.target.value })}>
            {stds.map((x) => (
              <option key={x} value={x}>
                {x || "default"}
              </option>
            ))}
          </select>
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
          <input type="checkbox" checked={s.sound} onChange={(e) => s.set({ sound: e.target.checked })} />
          {t("set.sound")}
        </label>
        <label className="check">
          <input type="checkbox" checked={s.autosave} onChange={(e) => s.set({ autosave: e.target.checked })} />
          {t("set.autosave")}
        </label>
      </div>
    </Modal>
  );
}

export function About() {
  const t = useT();
  const tc = useApp((s) => s.toolchain);
  return (
    <Modal title="C-Buture 0.1.0" onClose={() => useApp.getState().set({ aboutOpen: false })}>
      <p>{t("about.text")}</p>
      <p className="dim">{tc ? tc.version : t("tc.missing")}</p>
    </Modal>
  );
}

const SHORTCUTS: [string, string][] = [
  ["F9", "run.run"],
  ["⇧Alt+F", "run.format"],
  ["F8", "run.build"],
  ["F5 / ⇧F5", "run.debug"],
  ["F10 / F11 / ⇧F11", "dbg.next"],
  ["Ctrl+S", "file.save"],
  ["Ctrl+O", "file.open"],
  ["Ctrl+N", "file.new"],
  ["Ctrl+W", "file.close"],
  ["Ctrl+B", "view.sidebar"],
  ["Ctrl+,", "view.settings"],
];

export function Shortcuts() {
  const t = useT();
  return (
    <Modal title={t("short.title")} onClose={() => useApp.getState().set({ shortcutsOpen: false })}>
      <table className="vars">
        <tbody>
          {SHORTCUTS.map(([k, label]) => (
            <tr key={k}>
              <td className="vn">
                <kbd>{k}</kbd>
              </td>
              <td className="vv">{t(label as Parameters<typeof t>[0])}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
