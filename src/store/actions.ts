import { invoke } from "@tauri-apps/api/core";
import { appCacheDir } from "@tauri-apps/api/path";
import { confirm, open, save } from "@tauri-apps/plugin-dialog";
import { parseCompilerOutput, summarize, type Diagnostic } from "@/errors/diagnostics";
import { api, events } from "@/lib/api";
import { claim, startHub } from "@/lib/hub";
import { checkForUpdate } from "@/lib/updater";
import { formatDocument } from "@/format/apply";
import { flushEditor, forgetTab } from "@/lib/editorSync";
import { basename, dirname, isInside, joinPath, samePath } from "@/lib/paths";
import { sound } from "@/lib/sound";
import { translate } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templates";
import { sameOutput } from "@/learn/check";
import { compose, needsCompose } from "@/learn/compose";
import { fitClass } from "@/learn/fit";
import { getItem } from "@/learn/tracks";
import { val, type Lab, type Program } from "@/learn/types";
import { termCtl } from "@/terminal/controller";
import { activeTab, helloTab, isDirty, newTabId, untitledName, useApp, type Tab } from "./app";
import { useProgress } from "./progress";
import { useSettings } from "./settings";
import { debugStart, debugStop, initDebugListeners } from "@/debug/session";

const app = () => useApp.getState();
const lang = () => useSettings.getState().lang;
const tr = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) => translate(lang(), key, vars);

/* ───────────── caminhos de rascunho (abas sem arquivo) ───────────── */

const scratchPaths = new Map<string, string>();

export function pathOfTab(tab: Pick<Tab, "id" | "path">): string | null {
  return tab.path ?? scratchPaths.get(tab.id) ?? null;
}

async function scratchFor(tab: Tab): Promise<string> {
  const dir = await appCacheDir();
  const p = joinPath(joinPath(dir, "scratch"), `scratch-${tab.id}.c`);
  scratchPaths.set(tab.id, p);
  return p;
}

export function tabForPath(p: string): Tab | undefined {
  return app().tabs.find((t) => {
    const tp = pathOfTab(t);
    return tp ? samePath(tp, p) : false;
  });
}

/* ───────────── diagnósticos por aba ───────────── */

export function belongsToTab(tab: Pick<Tab, "id" | "path">, d: Diagnostic): boolean {
  if (d.file === "<stdin>") return true;
  if (d.line === 0) return false;
  const p = pathOfTab(tab);
  return p ? samePath(p, d.file) : false;
}

export function liveEligible(tab: Pick<Tab, "name" | "path">): boolean {
  if (tab.name.endsWith(".h")) return false;
  const proj = app().project;
  return !(proj && tab.path && isInside(proj.dir, tab.path));
}

export async function gotoDiagnostic(d: Diagnostic): Promise<void> {
  if (d.line < 1) return;
  let tab = d.file === "<stdin>" ? activeTab(app()) : tabForPath(d.file);
  if (!tab && d.file) {
    await openPath(d.file);
    tab = tabForPath(d.file);
  }
  if (!tab) return;
  app().set({ activeId: tab.id, goto: { tabId: tab.id, line: d.line, col: d.col, n: Date.now() } });
}

/* ───────────── toolchain ───────────── */

export async function refreshToolchain(): Promise<void> {
  const tc = await api.detect().catch(() => null);
  app().set({ toolchain: tc });
}

/* ───────────── abas e arquivos ───────────── */

function rememberRecent(path: string): void {
  const recent = [path, ...app().recent.filter((p) => p !== path)].slice(0, 8);
  app().set({ recent });
  try {
    localStorage.setItem("buture.recent", JSON.stringify(recent));
  } catch {
    /* ignore */
  }
}

export function newTab(doc?: string, name?: string, learnId?: string): Tab {
  const s = app();
  const tab: Tab = {
    id: newTabId(),
    path: null,
    name: name ?? untitledName(s.tabs, "main"),
    doc: doc ?? (TEMPLATES[0]?.code(lang()) ?? ""),
    saved: "",
    learnId,
  };
  s.set({ tabs: [...s.tabs, tab], activeId: tab.id, readId: null, learnRun: null });
  return tab;
}

export function activateTab(id: string): void {
  app().set({ activeId: id, readId: null });
}

export function insertTemplate(id: string): void {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) return;
  newTab(t.code(lang()), untitledName(app().tabs, t.id === "hello" ? "main" : t.id));
}

export async function openPath(path: string): Promise<void> {
  const existing = app().tabs.find((t) => t.path && samePath(t.path, path));
  if (existing) return activateTab(existing.id);
  try {
    const doc = await api.readText(path);
    const s = app();
    // substitui a aba inicial intocada
    const only = s.tabs.length === 1 ? s.tabs[0] : undefined;
    const tab: Tab = { id: newTabId(), path, name: basename(path), doc, saved: doc };
    if (only && !only.path && !isDirty(only) && only.saved === "" && only.doc === (TEMPLATES[0]?.code(lang()) ?? "")) {
      s.set({ tabs: [tab], activeId: tab.id });
    } else s.set({ tabs: [...s.tabs, tab], activeId: tab.id });
    rememberRecent(path);
  } catch (e) {
    app().toast(String(e), "bad");
  }
}

export async function openFileDialog(): Promise<void> {
  const picked = await open({ multiple: false, filters: [{ name: "C", extensions: ["c", "h"] }] });
  if (typeof picked === "string") await openPath(picked);
}

export async function openProject(dir: string): Promise<void> {
  try {
    const files = await api.listProject(dir);
    app().set({ project: { dir, files }, sideTab: "files" });
    useSettings.getState().set({ sidebar: true });
    rememberRecent(dir);
    const firstC = files.find((f) => f.name.endsWith(".c"));
    if (firstC) await openPath(firstC.path);
  } catch (e) {
    app().toast(String(e), "bad");
  }
}

export async function openFolderDialog(): Promise<void> {
  const picked = await open({ directory: true, multiple: false });
  if (typeof picked === "string") await openProject(picked);
}

export async function refreshProject(): Promise<void> {
  const p = app().project;
  if (!p) return;
  const files = await api.listProject(p.dir).catch(() => p.files);
  app().set({ project: { dir: p.dir, files } });
}

export async function saveTab(id: string, forceAs = false): Promise<boolean> {
  if (useSettings.getState().formatOnSave && id === app().activeId) await formatDocument(true);
  flushEditor();
  const tab = app().tabs.find((t) => t.id === id);
  if (!tab) return false;
  let path = tab.path;
  if (!path || forceAs) {
    const proj = app().project;
    const chosen = await save({
      defaultPath: proj ? joinPath(proj.dir, tab.name) : tab.name,
      filters: [{ name: "C", extensions: ["c", "h"] }],
    });
    if (!chosen) return false;
    path = /\.[ch]$/i.test(chosen) ? chosen : `${chosen}.c`;
  }
  try {
    await api.writeText(path, tab.doc);
    app().updateTab(id, { path, name: basename(path), saved: tab.doc });
    rememberRecent(path);
    void refreshProject();
    return true;
  } catch (e) {
    app().toast(String(e), "bad");
    return false;
  }
}

export async function closeTab(id: string): Promise<void> {
  flushEditor();
  const s = app();
  const tab = s.tabs.find((t) => t.id === id);
  if (!tab) return;
  const hasContent = tab.path ? isDirty(tab) : tab.doc.trim() !== "" && tab.doc !== (TEMPLATES[0]?.code(lang()) ?? "") && !tab.learnId;
  if (hasContent && isDirty(tab)) {
    const ok = await confirm(tr("misc.unsaved"), { kind: "warning" });
    if (!ok) return;
  }
  let tabs = s.tabs.filter((t) => t.id !== id);
  if (tabs.length === 0) tabs = [helloTab()];
  const idx = s.tabs.findIndex((t) => t.id === id);
  const next = s.activeId === id ? (tabs[Math.min(idx, tabs.length - 1)] as Tab).id : s.activeId;
  scratchPaths.delete(id);
  forgetTab(id);
  const { [id]: _drop, ...bps } = s.breakpoints;
  void _drop;
  s.set({ tabs, activeId: next, breakpoints: bps });
}

export function setDoc(id: string, doc: string): void {
  app().updateTab(id, { doc });
}

/* ───────────── autosave ───────────── */

let autosaveTimer: ReturnType<typeof setTimeout> | undefined;
export function scheduleAutosave(): void {
  if (!useSettings.getState().autosave) return;
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    for (const t of app().tabs) if (t.path && isDirty(t)) void api.writeText(t.path, t.doc).then(() => app().updateTab(t.id, { saved: t.doc }));
  }, 1500);
}

/* ───────────── checagem de sintaxe ao vivo ───────────── */

let liveTimer: ReturnType<typeof setTimeout> | undefined;
export function scheduleLiveCheck(): void {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => void runLiveCheck(), 450);
}

async function runLiveCheck(): Promise<void> {
  const s = app();
  const tab = activeTab(s);
  if (!s.toolchain || !liveEligible(tab)) {
    s.set({ live: { tabId: tab.id, doc: tab.doc, diags: [] } });
    return;
  }
  const doc = tab.doc;
  // mesmo texto já checado para esta aba: não chama o gcc de novo
  if (s.live && s.live.tabId === tab.id && s.live.doc === doc) return;
  const out = await api.checkSyntax(doc, useSettings.getState().std || undefined).catch(() => "");
  const diags = parseCompilerOutput(out, lang());
  if (activeTab(app()).id === tab.id && activeTab(app()).doc === doc) {
    // resultado idêntico ao anterior: mantém a mesma referência e evita redesenhar editor e painel
    const prev = app().live;
    const sig = (ds: Diagnostic[]) => ds.map((d) => `${d.line}:${d.col}:${d.message}`).join("|");
    const same = prev && prev.tabId === tab.id && sig(prev.diags) === sig(diags);
    app().set({ live: { tabId: tab.id, doc, diags: same ? prev.diags : diags } });
  }
}

/* ───────────── compilar ───────────── */

interface Prepared {
  files: string[];
  cwd: string | null;
  name: string;
}

async function prepare(compose?: (doc: string) => string): Promise<Prepared> {
  flushEditor();
  const s = app();
  const tab = activeTab(s);
  if (compose) {
    const p = await scratchFor(tab);
    await api.writeText(p, compose(tab.doc));
    return { files: [p], cwd: null, name: tab.name };
  }
  const proj = s.project;
  if (proj && tab.path && isInside(proj.dir, tab.path)) {
    for (const t of s.tabs) if (t.path && isInside(proj.dir, t.path) && isDirty(t)) await saveTab(t.id);
    await refreshProject();
    const cs = (app().project?.files ?? []).filter((f) => f.name.endsWith(".c")).map((f) => f.path);
    return { files: cs, cwd: proj.dir, name: basename(proj.dir) };
  }
  if (tab.path) {
    if (isDirty(tab)) await saveTab(tab.id);
    return { files: [tab.path], cwd: dirname(tab.path), name: tab.name };
  }
  const p = await scratchFor(tab);
  await api.writeText(p, tab.doc);
  return { files: [p], cwd: null, name: tab.name };
}

export interface BuildOutcome {
  ok: boolean;
  exe: string | null;
  cwd: string | null;
  ms: number;
  name: string;
}

export async function build(composeFn?: (doc: string) => string): Promise<BuildOutcome | null> {
  const s = app();
  if (!s.toolchain) {
    s.toast(tr("tc.missing"), "bad");
    return null;
  }
  s.set({ build: { status: "compiling", ms: 0 } });
  let prep: Prepared;
  try {
    prep = await prepare(composeFn);
  } catch (e) {
    s.set({ build: { status: "fail", ms: 0 } });
    s.toast(String(e), "bad");
    return null;
  }
  if (prep.files.length === 0) {
    s.set({ build: { status: "fail", ms: 0 } });
    s.toast("Nenhum arquivo .c no projeto", "bad");
    return null;
  }
  try {
    const res = await api.compile(prep.files, useSettings.getState().std || undefined);
    const diags = parseCompilerOutput(res.stderr, lang());
    const ok = res.ok;
    app().set({
      diagnostics: diags,
      rawOutput: res.stderr,
      build: { status: ok ? "ok" : "fail", ms: res.duration_ms },
      ...(ok ? {} : { bottomTab: "problems" as const }),
    });
    if (ok) sound.granted();
    else sound.denied();
    void runLiveCheck();
    return { ok, exe: res.exe, cwd: prep.cwd, ms: res.duration_ms, name: prep.name };
  } catch (e) {
    app().set({ build: { status: "fail", ms: 0 } });
    app().toast(String(e), "bad");
    return null;
  }
}

/* ───────────── executar ───────────── */

let releaseSession: (() => void) | null = null;

export async function stopRun(): Promise<void> {
  const id = app().sessionId;
  if (id != null) await api.ptyClose(id).catch(() => undefined);
}

export async function runActive(): Promise<void> {
  if (app().debug.status !== "off") return;
  if (app().running) await stopRun();
  const out = await build();
  if (!out?.ok || !out.exe) return;
  const term = termCtl();
  const { cols, rows } = term.size();
  term.reset();
  const s = app();
  s.set({ bottomTab: "terminal", running: true, profile: null });
  const activeSrc = activeTab(s).doc;
  try {
    const id = await api.runProgram(out.exe, out.cwd, cols, rows);
    releaseSession?.();
    app().set({ sessionId: id });
    releaseSession = claim(id, {
      data: (d) => term.write(d),
      exit: (e) => {
        term.write(`\r\n\x1b[2m[${tr("term.finished")} ${e.code ?? "?"}]\x1b[0m\r\n`);
        const diags = app().diagnostics;
        app().set({
          running: false,
          sessionId: null,
          profile: {
            exitCode: e.code,
            runMs: e.duration_ms,
            peakKb: e.peak_kb,
            compileMs: out.ms,
            warnings: summarize(diags).warnings,
            lines: activeSrc.split("\n").length,
            name: out.name,
          },
        });
        void api.ptyClose(id).catch(() => undefined);
        releaseSession?.();
        releaseSession = null;
      },
    });
    term.focus();
  } catch (e) {
    app().set({ running: false });
    app().toast(String(e), "bad");
  }
}

export async function sendTerminalInput(data: string): Promise<void> {
  const id = app().sessionId;
  if (id != null) await api.ptyWrite(id, data).catch(() => undefined);
}

/* ───────────── depurar ───────────── */

export async function startDebug(): Promise<void> {
  const s = app();
  if (s.debug.status !== "off") return;
  if (s.running) await stopRun();
  if (!s.toolchain?.gdb) {
    s.toast(tr("dbg.noGdb"), "bad");
    return;
  }
  const out = await build();
  if (!out) return;
  if (!out.ok || !out.exe) {
    app().toast(tr("dbg.needBuild"), "bad");
    return;
  }
  const files = app()
    .tabs.filter((t) => (app().breakpoints[t.id]?.length ?? 0) > 0)
    .map((t) => ({ tabId: t.id, path: pathOfTab(t) }))
    .filter((f): f is { tabId: string; path: string } => f.path != null);
  await debugStart({ exe: out.exe, files, resolveTab: (p) => tabForPath(p)?.id ?? null });
}

export async function stopDebug(): Promise<void> {
  await debugStop();
}

/* ───────────── missões ───────────── */

/* ───────────── trilhas de estudo ───────────── */

const clip = (x: string, n = 240): string => (x.length > n ? `${x.slice(0, n)}… (${x.length} caracteres)` : x);

/** Abre uma aula/quiz em tela cheia ou um exercício/laboratório numa aba com o código inicial. */
export function openItem(id: string): void {
  const item = getItem(id);
  if (!item) return;
  flushEditor();
  const s = app();
  if (item.kind === "lesson" || item.kind === "quiz") {
    s.set({ readId: id, learnRun: null });
    return;
  }
  const existing = s.tabs.find((t) => t.learnId === id);
  if (existing) s.set({ activeId: existing.id, readId: null, learnRun: null });
  else newTab(item.starter, `${id}.c`, id);
}

export function closeReading(): void {
  app().set({ readId: null });
}

/** Marca o item como concluído (uma vez) e avisa o ganho de XP. */
export function completeItem(id: string): void {
  const { xpGained } = useProgress.getState().complete(id);
  if (xpGained > 0) {
    sound.level();
    app().toast(`${tr("learn.done")} +${xpGained} XP`, "good");
  }
}

function learnTarget<K extends "program" | "lab">(kind: K): (K extends "program" ? Program : Lab) | null {
  const item = getItem(activeTab(app()).learnId);
  return item && item.kind === kind ? (item as K extends "program" ? Program : Lab) : null;
}

export async function testItem(): Promise<void> {
  const p = learnTarget("program");
  if (!p) return;
  app().set({ learnRun: { id: p.id, status: "running", results: [], compileError: false, passed: false } });
  const out = await build(needsCompose(p) ? (doc) => compose(p, doc) : undefined);
  if (!out?.ok || !out.exe) {
    app().set({ learnRun: { id: p.id, status: "done", results: [], compileError: true, passed: false } });
    return;
  }
  const cwd = p.files ? `${dirname(out.exe)}/run-${p.id}` : undefined;
  const results = [];
  for (const t of p.tests) {
    const input = val(t.input);
    const expected = val(t.expected);
    const r = await api.runCaptured(out.exe, input, t.ms ?? 4000, cwd).catch(() => null);
    const got = r?.stdout ?? "";
    results.push({
      ok: !!r && !r.timed_out && sameOutput(got, expected),
      input: clip(input),
      expected: clip(expected),
      got: clip(got),
      timedOut: r?.timed_out ?? false,
    });
  }
  const passed = results.every((r) => r.ok);
  app().set({ learnRun: { id: p.id, status: "done", results, compileError: false, passed } });
  if (passed) completeItem(p.id);
  else sound.denied();
}

/** Roda o programa do laboratório com n crescente e guarda a contagem de operações. */
export async function runLab(): Promise<void> {
  const l = learnTarget("lab");
  if (!l) return;
  app().set({ learnRun: { id: l.id, status: "running", results: [], compileError: false, passed: false, points: [] } });
  const out = await build();
  if (!out?.ok || !out.exe) {
    app().set({ learnRun: { id: l.id, status: "done", results: [], compileError: true, passed: false, points: [] } });
    return;
  }
  const points = [];
  let error: string | undefined;
  for (const n of l.ns) {
    const r = await api.runCaptured(out.exe, `${n}\n`, 8000).catch(() => null);
    if (!r || r.timed_out) {
      error = `Tempo esgotado com n = ${n}.`;
      break;
    }
    const ops = Number(r.stdout.trim());
    if (!r.stdout.trim() || !Number.isFinite(ops) || ops < 0) {
      error = "O programa deve imprimir um único número: o valor de ops.";
      break;
    }
    points.push({ n, ops, ms: r.duration_ms });
  }
  if (!error && points.every((p) => p.ops === 0)) error = "A contagem ficou em 0: coloque ops++ dentro do laço.";
  app().set({ learnRun: { id: l.id, status: "done", results: [], compileError: false, passed: false, points, error } });
}

/** Confere a classificação escolhida contra a resposta e contra a medição do programa. */
export function confirmLab(choice: string): "ok" | "choice" | "measure" {
  const l = learnTarget("lab");
  const run = app().learnRun;
  if (!l || !run?.points || run.error) return "measure";
  if (choice !== l.answer) return "choice";
  if (fitClass(run.points) !== l.answer) return "measure";
  completeItem(l.id);
  app().set({ learnRun: { ...run, passed: true } });
  return "ok";
}

/* ───────────── sessão (restaurar abas) ───────────── */

const SESSION_KEY = "buture.session.v1";

interface SavedTab {
  path: string | null;
  name: string;
  doc?: string;
  learnId?: string;
  /** nome antigo do campo, de sessões salvas antes das trilhas */
  missionId?: string;
}

function persistSession(): void {
  flushEditor();
  const s = app();
  const tabs: SavedTab[] = s.tabs.map((t) => ({
    path: t.path,
    name: t.name,
    doc: t.path ? undefined : t.doc,
    learnId: t.learnId,
  }));
  const active = s.tabs.findIndex((t) => t.id === s.activeId);
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ tabs, active, project: s.project?.dir ?? null }));
  } catch {
    /* ignore */
  }
}

interface SavedSession {
  tabs: SavedTab[];
  active: number;
  project: string | null;
}

function readSession(): SavedSession | null {
  try {
    const v = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null") as SavedSession | null;
    return v && Array.isArray(v.tabs) && v.tabs.length > 0 ? v : null;
  } catch {
    return null;
  }
}

async function restoreSession(): Promise<void> {
  const saved = readSession();
  if (!saved) return;
  if (saved.project) {
    const files = await api.listProject(saved.project).catch(() => null);
    if (files) app().set({ project: { dir: saved.project, files }, sideTab: "files" });
  }
  const tabs: Tab[] = [];
  for (const st of saved.tabs) {
    if (st.path) {
      const doc = await api.readText(st.path).catch(() => null);
      if (doc != null) tabs.push({ id: newTabId(), path: st.path, name: st.name, doc, saved: doc });
    } else if (st.doc != null) {
      tabs.push({ id: newTabId(), path: null, name: st.name, doc: st.doc, saved: "", learnId: st.learnId ?? st.missionId });
    }
  }
  if (tabs.length === 0) return;
  const active = tabs[Math.min(Math.max(saved.active, 0), tabs.length - 1)] as Tab;
  app().set({ tabs, activeId: active.id });
}

/* ───────────── inicialização ───────────── */

let inited = false;
export async function initApp(): Promise<void> {
  if (inited) return;
  inited = true;
  startHub();
  initDebugListeners();
  void events.toolchain((p) => app().set({ toolProgress: p }));
  await Promise.all([restoreSession(), refreshToolchain()]);
  let t: ReturnType<typeof setTimeout> | undefined;
  useApp.subscribe((st, prev) => {
    if (st.tabs !== prev.tabs || st.activeId !== prev.activeId || st.project !== prev.project) {
      clearTimeout(t);
      t = setTimeout(persistSession, 1200);
    }
  });
  scheduleLiveCheck();
  if (!import.meta.env.VITE_SELFTEST && import.meta.env.PROD) setTimeout(() => void checkForUpdate(), 6000);
  if (import.meta.env.VITE_SELFTEST) {
    const dir = await invoke<string | null>("selftest_dir").catch(() => null);
    if (dir) void import("@/selftest").then((m) => m.runSelftest(dir));
  }
}
