import { BookOpen, Check, ChevronDown, ChevronRight, CircleHelp, CircleX, Code2, File, FileCode2, FlaskConical, Flag, Folder, FolderOpen, FolderTree, Search, Trophy, TriangleAlert, type LucideIcon, CircuitBoard, Database, ArrowLeftRight, Sigma } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useT } from "@/lib/i18n";
import { basename } from "@/lib/paths";
import { hasSourceExt } from "@/lib/modes";
import { api } from "@/lib/api";
import { summarize } from "@/errors/diagnostics";
import { GameHeader, ModuleBar, isModuleLocked } from "@/learn/Gamify";
import { itemsOfTrack, tracksOf, trackOf } from "@/learn/tracks";
import { loc, moduleTitle, trackBlurb, trackTitle } from "@/learn/localize";
import type { Item } from "@/learn/types";
import { toggleBreakpoint } from "@/debug/session";
import { gotoDiagnostic, gotoLocation, openItem, openPath, openProject, pathOfTab } from "@/store/actions";
import { Resizer } from "./Resizer";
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
  const filter = useApp((s) => s.navFilter).trim().toLowerCase();
  const match = (n: string) => !filter || n.toLowerCase().includes(filter);
  return (
    <div className="side-body">
      {project ? (
        <>
          <div className="sec">
            <Folder size={14} /> {basename(project.dir)} <small>{t("side.projectMode")}</small>
          </div>
          {project.files.filter((f) => match(f.name)).map((f) => (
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
          {recent.filter((p) => match(basename(p))).map((p) => (
            <button
              key={p}
              className="item"
              title={p}
              onClick={() => void (hasSourceExt(p) ? openPath(p) : openProject(p))}
            >
              {hasSourceExt(p) ? <FileCode2 size={15} className="fico" /> : <FolderOpen size={15} className="fico" />}
              {basename(p)}
            </button>
          ))}
        </>
      )}
    </div>
  );
}

const KIND_ICON: Record<Item["kind"], LucideIcon> = { lesson: BookOpen, program: Code2, quiz: CircleHelp, lab: FlaskConical, circuit: CircuitBoard, sql: Database, tx: ArrowLeftRight, norm: Sigma };

const OPEN_KEY = "buture.trails.open";
function loadOpen(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(OPEN_KEY) ?? "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
}

function Trails() {
  const lang = useSettings((s) => s.lang);
  const completed = useProgress((s) => s.completed);
  const mode = useApp((s) => s.mode);
  const TRACKS = tracksOf(mode);
  const game = useProgress((s) => s.game);
  const free = useSettings((s) => s.freeMode);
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
  const filter = useApp((st) => st.navFilter).trim().toLowerCase();

  return (
    <div className="side-body">
      <GameHeader />
      {TRACKS.map((tr) => {
        const items = itemsOfTrack(tr);
        const doneN = items.filter((i) => completed.includes(i.id)).length;
        const isOpen = !!open[tr.id] || !!filter;
        const FolderIcon = isOpen ? FolderOpen : Folder;
        return (
          <div key={tr.id} className="tfolder" data-track={tr.id}>
            <button className="thead" onClick={() => toggle(tr.id)} aria-expanded={isOpen}>
              {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <FolderIcon size={16} className="fico" />
              <span className="ttitle">{trackTitle(tr, lang)}</span>
              <small>
                {doneN}/{items.length}
              </small>
            </button>
            <div className="tbar">
              <i style={{ width: `${items.length ? (doneN / items.length) * 100 : 0}%` }} />
            </div>
            {isOpen && (
              <div className="tbody">
                <p className="tblurb">{trackBlurb(tr, lang)}</p>
                {tr.modules.map((m, mi) => {
                  const locked = isModuleLocked(tr, mi, game, free);
                  return (
                    <div key={m.id} className={`tmod ${locked ? "locked" : ""}`}>
                      <ModuleBar track={tr} idx={mi} title={moduleTitle(tr, m, lang)} />
                      {m.items.filter((it) => !filter || loc(it, lang).title.toLowerCase().includes(filter)).map((it) => {
                        const Icon = KIND_ICON[it.kind];
                        const done = completed.includes(it.id);
                        const stars = game.stars[it.id] ?? 0;
                        return (
                          <button key={it.id} className={`item learn-item ${done ? "done" : ""} ${current === it.id ? "on" : ""}`} data-item={it.id} disabled={locked} onClick={() => openItem(it.id)}>
                            <span className="ext">{done ? <Check size={12} /> : <Icon size={12} />}</span>
                            <span className="mtitle">{loc(it, lang).title}</span>
                            {done && <small className="istars">{"★".repeat(stars)}</small>}
                            <small>{it.xp}</small>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface Hit {
  tabId?: string;
  path?: string;
  name: string;
  line: number;
  col: number;
  text: string;
}

const MAX_HITS = 200;

/** Procura nas abas abertas (texto do editor) e nos arquivos da pasta aberta. */
function SearchNav() {
  const t = useT();
  const tabs = useApp((s) => s.tabs);
  const project = useApp((s) => s.project);
  const [q, setQ] = useState("");
  const [found, setHits] = useState<Hit[]>([]);
  const active = q.trim().length >= 2;
  const hits = useMemo(() => (active ? found : []), [active, found]);
  useEffect(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return;
    let dead = false;
    const timer = setTimeout(() => {
      void (async () => {
        const out: Hit[] = [];
        const scan = (name: string, doc: string, ref: { tabId?: string; path?: string }) => {
          const lines = doc.split("\n");
          for (let i = 0; i < lines.length && out.length < MAX_HITS; i++) {
            const col = (lines[i] ?? "").toLowerCase().indexOf(needle);
            if (col >= 0) out.push({ ...ref, name, line: i + 1, col: col + 1, text: (lines[i] ?? "").trim() });
          }
        };
        const openPaths = new Set<string>();
        for (const tb of tabs) {
          scan(tb.name, tb.doc, { tabId: tb.id });
          if (tb.path) openPaths.add(tb.path);
        }
        for (const f of project?.files ?? []) {
          if (openPaths.has(f.path) || out.length >= MAX_HITS) continue;
          const doc = await api.readText(f.path).catch(() => "");
          scan(f.name, doc, { path: f.path });
        }
        if (!dead) setHits(out);
      })();
    }, 250);
    return () => {
      dead = true;
      clearTimeout(timer);
    };
  }, [q, tabs, project]);
  const groups = useMemo(() => {
    const m = new Map<string, Hit[]>();
    for (const h of hits) m.set(h.name, [...(m.get(h.name) ?? []), h]);
    return [...m.entries()];
  }, [hits]);
  const needle = q.trim();
  return (
    <div className="side-body">
      <div className="navsearch">
        <input autoFocus value={q} placeholder={t("nav.searchPh")} onChange={(e) => setQ(e.target.value)} aria-label={t("nav.search")} />
      </div>
      {needle.length >= 2 && hits.length === 0 && <p className="dim pad">{t("nav.noResults")}</p>}
      {groups.map(([name, list]) => (
        <div key={name}>
          <div className="nfile">
            <FileCode2 size={14} className="fico" /> {name} <small>{list.length}</small>
          </div>
          {list.map((h, i) => {
            const at = h.text.toLowerCase().indexOf(needle.toLowerCase());
            return (
              <button key={i} className="hit" onClick={() => void gotoLocation({ tabId: h.tabId, path: h.path }, h.line, h.col)} title={`${name}:${h.line}`}>
                {at >= 0 ? (
                  <>
                    {h.text.slice(0, at)}
                    <mark>{h.text.slice(at, at + needle.length)}</mark>
                    {h.text.slice(at + needle.length)}
                  </>
                ) : (
                  h.text
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ProblemsNav() {
  const t = useT();
  const diags = useApp((s) => s.diagnostics);
  const live = useApp((s) => s.live);
  const tab = useApp((s) => s.tabs.find((x) => x.id === s.activeId));
  const filter = useApp((s) => s.navFilter).trim().toLowerCase();
  const list = (live && tab && live.tabId === tab.id && live.diags.length > 0 ? live.diags : diags).filter(
    (d) => !filter || `${d.friendly?.title ?? d.message}`.toLowerCase().includes(filter),
  );
  return (
    <div className="side-body">
      {list.length === 0 ? (
        <p className="dim pad">{t("nav.noProblems")}</p>
      ) : (
        list.map((d, i) => (
          <button key={i} className="bpitem" onClick={() => void gotoDiagnostic(d)} title={d.message}>
            {d.severity === "error" ? <CircleX size={14} style={{ color: "var(--red)", flex: "none" }} /> : <TriangleAlert size={14} style={{ color: "var(--orange)", flex: "none" }} />}
            <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.friendly?.title ?? d.message}</span>
            <small>{d.line > 0 ? d.line : ""}</small>
          </button>
        ))
      )}
    </div>
  );
}

function BreakpointsNav() {
  const t = useT();
  const bps = useApp((s) => s.breakpoints);
  const tabs = useApp((s) => s.tabs);
  const filter = useApp((s) => s.navFilter).trim().toLowerCase();
  const rows = tabs.flatMap((tb) => (bps[tb.id] ?? []).map((line) => ({ tb, line }))).filter((r) => !filter || r.tb.name.toLowerCase().includes(filter));
  return (
    <div className="side-body">
      {rows.length === 0 ? (
        <p className="dim pad">{t("nav.noBreakpoints")}</p>
      ) : (
        rows.map(({ tb, line }) => (
          <button key={`${tb.id}:${line}`} className="bpitem" onClick={() => void gotoLocation({ tabId: tb.id }, line)} onContextMenu={(e) => { e.preventDefault(); toggleBreakpoint(tb.id, pathOfTab(tb), line); }} title={t("nav.breakpoints")}>
            <span className="arrow" />
            <span>{tb.name}</span>
            <small>{line}</small>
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
  const filter = useApp((s) => s.navFilter);
  const diags = useApp((s) => s.diagnostics);
  const live = useApp((s) => s.live);
  const w = useSettings((s) => s.sidebarW);
  const { errors, warnings } = summarize(live && live.diags.length > 0 ? live.diags : diags);
  const strip: [SideTab, string, LucideIcon][] = [
    ["files", t("nav.files"), FolderTree],
    ["search", t("nav.search"), Search],
    ["problems", t("nav.problems"), TriangleAlert],
    ["breakpoints", t("nav.breakpoints"), Flag],
    ["missions", t("nav.trails"), Trophy],
  ];
  const badge = errors + warnings;
  return (
    <aside className="sidebar panel" style={{ width: w }}>
      <div className="navstrip" role="tablist">
        {strip.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "on" : ""} title={label} aria-label={label} onClick={() => set({ sideTab: id })}>
            <Icon size={16} />
            {id === "problems" && badge > 0 && <span className={`nb ${errors === 0 ? "w" : ""}`}>{badge}</span>}
          </button>
        ))}
      </div>
      {tab === "files" && <Files />}
      {tab === "search" && <SearchNav />}
      {tab === "problems" && <ProblemsNav />}
      {tab === "breakpoints" && <BreakpointsNav />}
      {tab === "missions" && <Trails />}
      {tab !== "search" && (
        <div className="navfilter">
          <input value={filter} placeholder={t("nav.filter")} onChange={(e) => set({ navFilter: e.target.value })} aria-label={t("nav.filter")} />
        </div>
      )}
      <Resizer axis="x" edge="right" value={w} min={200} max={460} onChange={(v) => useSettings.getState().set({ sidebarW: v })} />
    </aside>
  );
}
