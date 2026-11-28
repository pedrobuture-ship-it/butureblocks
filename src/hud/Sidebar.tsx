import { ArrowLeft, Check, Code2, File, FileCode2, Folder, FolderOpen, Files as FilesIcon, LayoutTemplate, Play, Trophy, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { basename } from "@/lib/paths";
import { TEMPLATES } from "@/lib/templates";
import { MISSIONS, TOTAL_XP, rankFor } from "@/missions/missions";
import { insertTemplate, openMission, openPath, openProject, testMission } from "@/store/actions";
import { useApp, type SideTab } from "@/store/app";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";

function Files() {
  const t = useT();
  const project = useApp((s) => s.project);
  const recent = useApp((s) => s.recent);
  const tabs = useApp((s) => s.tabs);
  const activeId = useApp((s) => s.activeId);
  const active = tabs.find((x) => x.id === activeId);
  return (
    <div className="side-body">
      {project ? (
        <>
          <div className="sec">
            <Folder size={14} /> {basename(project.dir)} <small>{t("side.projectMode")}</small>
          </div>
          {project.files.map((f) => (
            <button key={f.path} className={`item ${active?.path === f.path ? "on" : ""}`} onClick={() => void openPath(f.path)}>
              {f.name.endsWith(".h") ? <File size={15} className="fico" /> : <FileCode2 size={15} className="fico" />}
              {f.name}
            </button>
          ))}
        </>
      ) : (
        <p className="dim pad">{t("side.noProject")}</p>
      )}
      {recent.length > 0 && (
        <>
          <div className="sec">{t("side.recent")}</div>
          {recent.map((p) => (
            <button
              key={p}
              className="item"
              title={p}
              onClick={() => void (/\.[ch]$/i.test(p) ? openPath(p) : openProject(p))}
            >
              {/\.[ch]$/i.test(p) ? <FileCode2 size={15} className="fico" /> : <FolderOpen size={15} className="fico" />}
              {basename(p)}
            </button>
          ))}
        </>
      )}
    </div>
  );
}

function Templates() {
  const lang = useSettings((s) => s.lang);
  return (
    <div className="side-body">
      {TEMPLATES.map((tp) => (
        <button key={tp.id} className="item" onClick={() => insertTemplate(tp.id)}>
          <Code2 size={15} className="fico" />
          {tp.name[lang]}
        </button>
      ))}
    </div>
  );
}

function Missions() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const completed = useProgress((s) => s.completed);
  const xp = useProgress((s) => s.xp)();
  const activeMission = useApp((s) => s.activeMission);
  const run = useApp((s) => s.missionRun);
  const set = useApp((s) => s.set);
  const mission = MISSIONS.find((m) => m.id === activeMission);
  const pct = Math.min(100, Math.round((xp / TOTAL_XP) * 100));

  return (
    <div className="side-body">
      <div className="rank">
        <div>
          <span className="tk">{t("mis.rank")}</span>
          <b>{rankFor(xp, lang)}</b>
        </div>
        <div className="xp">
          {xp} / {TOTAL_XP} {t("mis.xp")}
        </div>
        <div className="xpbar">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      {mission ? (
        <div className="mission-detail">
          <button className="link" onClick={() => set({ activeMission: null, missionRun: null })}>
            <ArrowLeft size={14} /> {t("mis.back")}
          </button>
          <h3>
            {mission.title[lang]} {completed.includes(mission.id) && <span className="ok"><Check size={13} /> {t("mis.done")}</span>}
          </h3>
          <p className="brief">{mission.briefing[lang]}</p>
          <p className="dim">
            +{mission.xp} {t("mis.xp")} · {t("mis.hint")}: {mission.hint[lang]}
          </p>
          <button className="btn primary wide" disabled={run?.status === "running"} onClick={() => void testMission()}>
            <Play size={15} fill="currentColor" /> {t("mis.test")}
          </button>
          {run?.compileError && <p className="bad">{t("mis.compileFirst")}</p>}
          {run?.status === "done" && !run.compileError && (
            <>
              {run.passed && <div className="banner good">{t("mis.allPassed")}</div>}
              <ul className="results">
                {run.results.map((r, i) => (
                  <li key={i} className={r.ok ? "pass" : "fail"}>
                    <span>
                      {r.ok ? "✓" : "✕"} #{i + 1} {r.ok ? t("mis.passed") : t("mis.failed")}
                    </span>
                    {!r.ok && (
                      <pre>
                        {r.input && `${t("mis.input")}: ${r.input.trim()}\n`}
                        {r.timedOut ? t("mis.timeout") : `${t("mis.expected")}: ${r.expected}\n${t("mis.got")}: ${r.got.trim() || "∅"}`}
                      </pre>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        MISSIONS.map((m, i) => (
          <button key={m.id} className={`item mission ${completed.includes(m.id) ? "done" : ""}`} onClick={() => openMission(m.id)}>
            <span className="ext">{completed.includes(m.id) ? <Check size={12} /> : String(i + 1).padStart(2, "0")}</span>
            <span className="mtitle">{m.title[lang]}</span>
            <small>{m.xp}</small>
          </button>
        ))
      )}
    </div>
  );
}

export function Sidebar() {
  const t = useT();
  const tab = useApp((s) => s.sideTab);
  const set = useApp((s) => s.set);
  const tabs: [SideTab, string, LucideIcon][] = [
    ["files", t("side.files"), FilesIcon],
    ["templates", t("side.templates"), LayoutTemplate],
    ["missions", t("side.missions"), Trophy],
  ];
  return (
    <aside className="sidebar panel">
      <div className="stabs">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} className={tab === id ? "on" : ""} onClick={() => set({ sideTab: id })}>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>
      {tab === "files" && <Files />}
      {tab === "templates" && <Templates />}
      {tab === "missions" && <Missions />}
    </aside>
  );
}
