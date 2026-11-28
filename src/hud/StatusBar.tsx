import { ArrowUpCircle, Moon, Monitor, Sun } from "lucide-react";
import { useT } from "@/lib/i18n";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";

export function StatusBar() {
  const t = useT();
  const tc = useApp((s) => s.toolchain);
  const build = useApp((s) => s.build);
  const cursor = useApp((s) => s.cursor);
  const project = useApp((s) => s.project);
  const tabPath = useApp((s) => activeTab(s).path);
  const std = useSettings((s) => s.std);
  const mode = useSettings((s) => s.mode);
  const set = useSettings((s) => s.set);
  const update = useApp((s) => s.update);
  const cc = tc ? tc.version.replace(/\s*\(.*?\)\s*/, " ").slice(0, 40) : tc === null ? t("tc.missing") : "…";
  const inProject = !!project && !!tabPath && tabPath.startsWith(project.dir);
  return (
    <footer className="statusbar">
      <span className={`dot ${build.status}`} />
      <span className="st-build">
        {build.status === "compiling" ? <span>{t("ov.compiling")}</span> : build.status === "ok" ? `OK · ${build.ms} ms` : build.status === "fail" ? t("st.fail") : t("st.idle")}
      </span>
      <span className="sep" />
      <span className={tc === null ? "bad" : ""}>{cc}</span>
      {tc && !tc.gdb && <span className="warn">no gdb</span>}
      {inProject && <span className="chip">PROJECT</span>}
      <div className="spacer" />
      {update && (
        <button className="link update" disabled={update.busy} onClick={() => void update.install()}>
          <ArrowUpCircle size={14} /> {t("upd.available", { v: update.version })}
        </button>
      )}
      <span>{std || "gnu default"}</span>
      <span className="sep" />
      <button className="link" onClick={() => set({ mode: mode === "light" ? "dark" : mode === "dark" ? "system" : "light" })} title={t("set.mode")}>
        {mode === "light" ? <Sun size={13} /> : mode === "dark" ? <Moon size={13} /> : <Monitor size={13} />} {t(`set.mode.${mode}` as const)}
      </button>
      <span className="sep" />
      <span>
        {t("misc.line")} {cursor.line}, {t("misc.col")} {cursor.col}
      </span>
    </footer>
  );
}
