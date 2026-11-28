import { BookOpen, Check, ChevronDown, ChevronRight, CircleHelp, Code2, File, FileCode2, FlaskConical, Folder, FolderOpen, Files as FilesIcon, LayoutTemplate, Trophy, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { basename } from "@/lib/paths";
import { TEMPLATES } from "@/lib/templates";
import { rankFor } from "@/learn/check";
import { TOTAL_XP, TRACKS, itemsOfTrack, trackOf } from "@/learn/tracks";
import type { Item } from "@/learn/types";
import { insertTemplate, openItem, openPath, openProject } from "@/store/actions";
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

const KIND_ICON: Record<Item["kind"], LucideIcon> = { lesson: BookOpen, program: Code2, quiz: CircleHelp, lab: FlaskConical };

const OPEN_KEY = "buture.trails.open";
function loadOpen(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(OPEN_KEY) ?? "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
}

function Trails() {
  const t = useT();
  const completed = useProgress((s) => s.completed);
  const xp = useProgress((s) => s.xp)();
  const tabLearn = useApp((s) => s.tabs.find((x) => x.id === s.activeId)?.learnId);
  const readId = useApp((s) => s.readId);
  const current = readId ?? tabLearn;
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const saved = loadOpen();
    if (Object.keys(saved).length > 0) return saved;
    return { [trackOf(current ?? "")?.id ?? "algoritmos"]: true };
  });
  const toggle = (id: string) => {
    const next = { ...open, [id]: !open[id] };
    setOpen(next);
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  const pct = Math.min(100, Math.round((xp / TOTAL_XP) * 100));

  return (
    <div className="side-body">
      <div className="rank">
        <div>
          <span className="tk">{t("mis.rank")}</span>
          <b>{rankFor(xp, TOTAL_XP)}</b>
        </div>
        <div className="xp">
          {xp} / {TOTAL_XP} {t("mis.xp")}
        </div>
        <div className="xpbar">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>
      {TRACKS.map((tr) => {
        const items = itemsOfTrack(tr);
        const doneN = items.filter((i) => completed.includes(i.id)).length;
        const isOpen = !!open[tr.id];
        const FolderIcon = isOpen ? FolderOpen : Folder;
        return (
          <div key={tr.id} className="tfolder" data-track={tr.id}>
            <button className="thead" onClick={() => toggle(tr.id)} aria-expanded={isOpen}>
              {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <FolderIcon size={16} className="fico" />
              <span className="ttitle">{tr.title}</span>
              <small>
                {doneN}/{items.length}
              </small>
            </button>
            <div className="tbar">
              <i style={{ width: `${items.length ? (doneN / items.length) * 100 : 0}%` }} />
            </div>
            {isOpen && (
              <div className="tbody">
                <p className="tblurb">{tr.blurb}</p>
                {tr.modules.map((m) => (
                  <div key={m.id} className="tmod">
                    <div className="tmodtitle">{m.title}</div>
                    {m.items.map((it) => {
                      const Icon = KIND_ICON[it.kind];
                      const done = completed.includes(it.id);
                      return (
                        <button key={it.id} className={`item learn-item ${done ? "done" : ""} ${current === it.id ? "on" : ""}`} data-item={it.id} onClick={() => openItem(it.id)}>
                          <span className="ext">{done ? <Check size={12} /> : <Icon size={12} />}</span>
                          <span className="mtitle">{it.title}</span>
                          <small>{it.xp}</small>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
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
      {tab === "missions" && <Trails />}
    </aside>
  );
}
