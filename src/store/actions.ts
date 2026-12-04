import { instantiate, useCircRun } from "@/circ/exercise";
import { invoke } from "@tauri-apps/api/core";
import { appCacheDir } from "@tauri-apps/api/path";
import { open, save } from "@tauri-apps/plugin-dialog";
import { askConfirm } from "./confirm";
import { parseCompilerOutput, summarize, type Diagnostic } from "@/errors/diagnostics";
import { api, events } from "@/lib/api";
import { claim, startHub } from "@/lib/hub";
import { scheduleUpdateChecks } from "@/lib/updater";
import { formatDocument } from "@/format/apply";
import { flushEditor, forgetTab } from "@/lib/editorSync";
import { basename, dirname, isInside, joinPath, samePath } from "@/lib/paths";
import { sound } from "@/lib/sound";
import { translate } from "@/lib/i18n";
import { extOf, helloCode, loadMode, MODE_KEY, modeOfName, templatesFor, type CodeMode } from "@/lib/modes";
import { parseAsmOutput } from "@/errors/asm";
import { parseGccAsm, toAsmSource } from "@/asm/crossref";
import { cForAsmView, cForBuild, cStandalone, PY_ASM_TAG, translatePy, type PyResult } from "@/py/translate";
import { formatAsm } from "@/asm/format";
import { sameOutput } from "@/learn/check";
import { compose, needsCompose } from "@/learn/compose";
import { asmNeedsCompose, composeAsm, countInstructions } from "@/learn/asm/compose";
import { composePy, pyNeedsCompose } from "@/learn/py/compose";
import { fitClass } from "@/learn/fit";
import { loc } from "@/learn/localize";
import { getItem, modeOfItem } from "@/learn/tracks";
import { val, type Lab, type Program } from "@/learn/types";
import { termCtl } from "@/terminal/controller";
import { activeTab, helloTab, isDirty, newTabId, untitledName, useApp, type Tab } from "./app";
import { bandOf } from "@/learn/game";
import { findModule, isChallenge, isReview } from "@/learn/synthetic";
import { useProgress, type Gain } from "./progress";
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
  const p = joinPath(joinPath(dir, "scratch"), `scratch-${tab.id}.${extOf(tab.mode)}`);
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
  // o montador checa um arquivo isolado sem problema; só o C precisa dos #include do projeto
  if (modeOfName(tab.name) === "asm" || modeOfName(tab.name) === "py" || modeOfName(tab.name) === "circ") return true;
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

export function newTab(doc?: string, name?: string, learnId?: string, mode?: CodeMode): Tab {
  const s = app();
  const m = mode ?? s.mode;
  const tab: Tab = {
    id: newTabId(),
    path: null,
    name: name ?? untitledName(s.tabs, "main", m),
    doc: doc ?? helloCode(m, lang()),
    saved: "",
    learnId,
    mode: m,
  };
  s.set({ tabs: [...s.tabs, tab], activeId: tab.id, readId: null, learnRun: null, mode: m });
  sound.newTab();
  return tab;
}

export function activateTab(id: string): void {
  const tab = app().tabs.find((t) => t.id === id);
  if (id !== app().activeId) sound.tab();
  app().set({ activeId: id, readId: null, ...(tab ? { mode: tab.mode } : {}) });
}

export function insertTemplate(id: string): void {
  const m = app().mode;
  const t = templatesFor(m).find((x) => x.id === id);
  if (!t) return;
  const name = untitledName(app().tabs, t.id === "hello" ? "main" : t.id, m);
  newTab(t.code(lang()), m === "sql" && t.id === "modelo" ? name.replace(/\.sql$/, ".mer") : name, undefined, m);
}

/* ───────────── modo C / Assembly ───────────── */

const lastActive: Partial<Record<CodeMode, string>> = {};

/** Liga o modo no <html> (cor de destaque) e guarda a escolha. */
export function applyModeAttr(m: CodeMode): void {
  document.documentElement.dataset.mode = m;
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {
    /* ignore */
  }
}

/** Troca entre C e Assembly. Cada modo guarda as próprias abas; abre um modelo se ainda não tem nenhuma. */
export function setMode(m: CodeMode): boolean {
  const s = app();
  if (s.mode === m) return true;
  if (s.running || s.debug.status !== "off") {
    s.toast(tr("mode.busy"), "bad");
    return false;
  }
  flushEditor();
  if (s.termFull) void toggleTermFull(false);
  lastActive[s.mode] = s.activeId;
  let tabs = s.tabs;
  const mine = tabs.filter((t) => t.mode === m);
  let id: string;
  if (mine.length === 0) {
    const t = helloTab(m);
    tabs = [...tabs, t];
    id = t.id;
  } else {
    const remembered = lastActive[m];
    id = (mine.find((t) => t.id === remembered) ?? (mine[0] as Tab)).id;
  }
  s.set({
    mode: m,
    tabs,
    activeId: id,
    readId: null,
    learnRun: null,
    diagnostics: [],
    live: null,
    rawOutput: "",
    profile: null,
    asmView: null,
    bottomTab: "terminal",
    build: { status: "idle", ms: 0 },
  });
  applyModeAttr(m);
  scheduleLiveCheck();
  sound.mode();
  return true;
}

export async function openPath(path: string): Promise<void> {
  const existing = app().tabs.find((t) => t.path && samePath(t.path, path));
  if (existing) return activateTab(existing.id);
  try {
    const doc = await api.readText(path);
    const s = app();
    // substitui a aba inicial intocada
    const only = s.tabs.length === 1 ? s.tabs[0] : undefined;
    const m = modeOfName(path);
    const tab: Tab = { id: newTabId(), path, name: basename(path), doc, saved: doc, mode: m };
    if (only && !only.path && !isDirty(only) && only.saved === "" && only.doc === helloCode(only.mode, lang())) {
      s.set({ tabs: [tab], activeId: tab.id, mode: m });
    } else s.set({ tabs: [...s.tabs, tab], activeId: tab.id, mode: m });
    applyModeAttr(m);
    rememberRecent(path);
  } catch (e) {
    app().toast(String(e), "bad");
  }
}

const fileFilter = (m: CodeMode): { name: string; extensions: string[] } =>
  m === "circ" ? { name: "Circuito", extensions: ["cir"] } : m === "asm" ? { name: "Assembly", extensions: ["s", "S", "asm"] } : m === "py" ? { name: "Python", extensions: ["py"] } : { name: "C", extensions: ["c", "h"] };

export async function openFileDialog(): Promise<void> {
  const picked = await open({
    multiple: false,
    filters: [fileFilter(app().mode), { name: tr("misc.allSources"), extensions: ["c", "h", "s", "S", "asm", "py"] }],
  });
  if (typeof picked === "string") await openPath(picked);
}

export async function openProject(dir: string): Promise<void> {
  try {
    const files = await api.listProject(dir);
    app().set({ project: { dir, files }, sideTab: "files" });
    useSettings.getState().set({ sidebar: true });
    rememberRecent(dir);
    const isMine = (n: string) => (app().mode === "asm" ? /\.(s|asm)$/i.test(n) : app().mode === "py" ? /\.py$/i.test(n) : n.endsWith(".c"));
    const firstC = files.find((f) => isMine(f.name)) ?? files.find((f) => /\.(c|s|asm|py)$/i.test(f.name));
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
      filters: [fileFilter(tab.mode)],
    });
    if (!chosen) return false;
    path = /\.(c|h|s|asm|py)$/i.test(chosen) ? chosen : `${chosen}.${extOf(tab.mode)}`;
  }
  try {
    await api.writeText(path, tab.doc);
    app().updateTab(id, { path, name: basename(path), saved: tab.doc });
    sound.save();
    rememberRecent(path);
    void refreshProject();
    return true;
  } catch (e) {
    app().toast(String(e), "bad");
    return false;
  }
}

/** Antes de reiniciar para atualizar: salva as abas com arquivo e pergunta se há texto sem nome. */
export async function prepareForRestart(): Promise<boolean> {
  flushEditor();
  const tabs = app().tabs;
  for (const t of tabs) if (t.path && isDirty(t)) if (!(await saveTab(t.id))) return false;
  const loose = app().tabs.some((t) => !t.path && !t.learnId && t.doc.trim() !== "" && t.doc !== helloCode(t.mode, lang()));
  if (!loose) return true;
  return askConfirm(tr("upd.unsaved"), { ok: tr("upd.restart"), cancel: tr("confirm.cancel"), danger: true });
}

export async function closeTab(id: string): Promise<void> {
  flushEditor();
  const s = app();
  const tab = s.tabs.find((t) => t.id === id);
  if (!tab) return;
  const hasContent = tab.path ? isDirty(tab) : tab.doc.trim() !== "" && tab.doc !== helloCode(tab.mode, lang()) && !tab.learnId;
  if (hasContent && isDirty(tab)) {
    const ok = await askConfirm(tr("misc.unsaved"), { ok: tr("confirm.discard"), cancel: tr("confirm.cancel"), danger: true });
    if (!ok) return;
  }
  let tabs = s.tabs.filter((t) => t.id !== id);
  // cada modo precisa de pelo menos uma aba
  if (!tabs.some((t) => t.mode === tab.mode)) tabs = [...tabs, helloTab(tab.mode)];
  const mine = tabs.filter((t) => t.mode === tab.mode);
  const idxMine = s.tabs.filter((t) => t.mode === tab.mode).findIndex((t) => t.id === id);
  const next = s.activeId === id ? (mine[Math.min(idxMine, mine.length - 1)] as Tab).id : s.activeId;
  scratchPaths.delete(id);
  forgetTab(id);
  const { [id]: _drop, ...bps } = s.breakpoints;
  void _drop;
  s.set({ tabs, activeId: next, breakpoints: bps });
  sound.closeTab();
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

/** Erros e avisos do tradutor de Python no formato dos diagnósticos do app. */
function pyDiagnostics(res: PyResult): Diagnostic[] {
  return [...res.errors, ...res.warnings].map((d) => ({ file: "<stdin>", line: d.line, col: d.col, severity: d.severity, message: d.message, notes: [] }));
}

async function runLiveCheck(): Promise<void> {
  const s = app();
  const tab = activeTab(s);
  if (tab.mode === "circ" || tab.mode === "sql") return;
  if (tab.mode === "py") {
    // o tradutor roda aqui mesmo, sem chamar o GCC: a checagem é instantânea e não depende do compilador
    const doc = tab.doc;
    if (s.live && s.live.tabId === tab.id && s.live.doc === doc) return;
    const diags = pyDiagnostics(translatePy(doc, { lang: lang() }));
    if (activeTab(app()).id === tab.id && activeTab(app()).doc === doc) {
      const prev = app().live;
      const sig = (ds: Diagnostic[]) => ds.map((d) => `${d.line}:${d.col}:${d.message}`).join("|");
      const same = prev && prev.tabId === tab.id && sig(prev.diags) === sig(diags);
      app().set({ live: { tabId: tab.id, doc, diags: same ? prev.diags : diags } });
    }
    return;
  }
  if (!s.toolchain || !liveEligible(tab)) {
    s.set({ live: { tabId: tab.id, doc: tab.doc, diags: [] } });
    return;
  }
  const doc = tab.doc;
  // mesmo texto já checado para esta aba: não chama o gcc de novo
  if (s.live && s.live.tabId === tab.id && s.live.doc === doc) return;
  const out =
    tab.mode === "asm"
      ? await api.checkAsm(doc).catch(() => "")
      : await api.checkSyntax(doc, useSettings.getState().std || undefined).catch(() => "");
  const diags = tab.mode === "asm" ? parseAsmOutput(out, lang(), doc) : parseCompilerOutput(out, lang());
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

/** Exercícios de assembly com harness em C geram vários arquivos (o primeiro é o do aluno). */
export type ComposeFn = (doc: string) => string | { name: string; content: string }[];

async function prepare(compose?: ComposeFn): Promise<Prepared> {
  flushEditor();
  const s = app();
  const tab = activeTab(s);
  if (compose) {
    const p = await scratchFor(tab);
    const made = compose(tab.doc);
    if (typeof made === "string") {
      await api.writeText(p, made);
      return { files: [p], cwd: null, name: tab.name };
    }
    const files: string[] = [];
    for (const f of made) {
      const fp = joinPath(dirname(p), `${tab.id}-${f.name}`);
      await api.writeText(fp, f.content);
      files.push(fp);
    }
    return { files, cwd: null, name: tab.name };
  }
  const proj = s.project;
  if (proj && tab.path && isInside(proj.dir, tab.path)) {
    for (const t of s.tabs) if (t.path && isInside(proj.dir, t.path) && isDirty(t)) await saveTab(t.id);
    await refreshProject();
    const mine = (n: string) => (tab.mode === "asm" ? /\.(s|asm)$/i.test(n) : n.endsWith(".c"));
    const cs = (app().project?.files ?? []).filter((f) => mine(f.name)).map((f) => f.path);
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

/** Python: traduz para C (com `#line` apontando para o .py) e o GCC compila esse C. */
async function buildPy(composeFn?: ComposeFn): Promise<BuildOutcome | null> {
  flushEditor();
  const s = app();
  const tab = activeTab(s);
  const t0 = performance.now();
  // exercício de trilha: o código do aluno vem primeiro, então os números de linha dele não mudam
  const composed = composeFn ? composeFn(tab.doc) : tab.doc;
  const res = translatePy(typeof composed === "string" ? composed : tab.doc, { lang: lang() });
  if (!res.ok) {
    app().set({
      diagnostics: pyDiagnostics(res),
      rawOutput: res.errors.map((e) => `${e.line}:${e.col}: ${e.message}`).join("\n"),
      build: { status: "fail", ms: Math.round(performance.now() - t0) },
      bottomTab: "problems",
    });
    sound.denied();
    void runLiveCheck();
    return { ok: false, exe: null, cwd: null, ms: 0, name: tab.name };
  }
  try {
    if (tab.path && isDirty(tab)) await saveTab(tab.id);
    const scratch = await scratchFor(tab);
    const pyPath = tab.path ?? scratch;
    if (!tab.path) await api.writeText(scratch, tab.doc);
    const cPath = joinPath(dirname(scratch), `py-${tab.id}.c`);
    await api.writeText(cPath, cForBuild(res, pyPath));
    const out = await api.compile([cPath], undefined, true);
    // o GCC lê o `#line`: os erros dele já falam do .py e da linha certa
    const diags = [...pyDiagnostics(res), ...parseCompilerOutput(out.stderr, lang())];
    app().set({
      diagnostics: diags,
      rawOutput: out.stderr,
      build: { status: out.ok ? "ok" : "fail", ms: out.duration_ms },
      ...(out.ok ? {} : { bottomTab: "problems" as const }),
    });
    if (out.ok) sound.granted();
    else sound.denied();
    void runLiveCheck();
    return { ok: out.ok, exe: out.exe, cwd: tab.path ? dirname(tab.path) : null, ms: out.duration_ms, name: tab.name };
  } catch (e) {
    app().set({ build: { status: "fail", ms: 0 } });
    app().toast(String(e), "bad");
    return null;
  }
}

export async function build(composeFn?: ComposeFn): Promise<BuildOutcome | null> {
  const s = app();
  if (activeTab(s).mode === "circ" || activeTab(s).mode === "sql") return null;
  if (!s.toolchain) {
    s.toast(tr("tc.missing"), "bad");
    return null;
  }
  if (activeTab(s).mode === "py") return buildPy(composeFn);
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
    s.toast(tr(activeTab(s).mode === "asm" ? "build.noAsm" : "build.noC"), "bad");
    return null;
  }
  try {
    const t0 = activeTab(app());
    const res =
      t0.mode === "asm"
        ? await api.compileAsm(prep.files)
        : await api.compile(prep.files, useSettings.getState().std || undefined);
    const diags = t0.mode === "asm" ? parseAsmOutput(res.stderr, lang(), t0.doc) : parseCompilerOutput(res.stderr, lang());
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

/* ───────────── terminal em tela cheia ───────────── */

/** Liga ou desliga a tela cheia do terminal (jogos, programas que desenham a tela). O programa em execução não é interrompido. */
export async function toggleTermFull(force?: boolean): Promise<void> {
  const want = force ?? !app().termFull;
  if (want === app().termFull) return;
  if (want) {
    useSettings.getState().set({ bottomOpen: true });
    app().set({ termFull: true, bottomTab: "terminal" });
  } else app().set({ termFull: false });
  if (useSettings.getState().nativeFull) {
    try {
      const { getCurrentWindow } = await import("@tauri-apps/api/window");
      await getCurrentWindow().setFullscreen(want);
    } catch {
      /* sem janela nativa (testes no navegador) */
    }
  }
  // o terminal recalcula colunas e linhas (e avisa o programa) quando a área muda; aqui só devolve o teclado a ele
  setTimeout(() => termCtl().focus(), 120);
}

/* ───────────── executar ───────────── */

let releaseSession: (() => void) | null = null;

export async function stopRun(): Promise<void> {
  const id = app().sessionId;
  if (id != null) await api.ptyClose(id).catch(() => undefined);
}

export async function runActive(): Promise<void> {
  if (activeTab(app()).mode === "sql") {
    const { runSql } = await import("@/sql/actions");
    return runSql("all");
  }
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
    if (useSettings.getState().fullOnRun) void toggleTermFull(true);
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
  if (activeTab(s).mode === "circ" || activeTab(s).mode === "sql") return;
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
  await debugStart({ exe: out.exe, mode: activeTab(app()).mode, files, resolveTab: (p) => tabForPath(p)?.id ?? null });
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
  if (item.kind === "lesson" || item.kind === "quiz" || item.kind === "tx" || item.kind === "norm") {
    s.set({ readId: id, learnRun: null });
    return;
  }
  const existing = s.tabs.find((t) => t.learnId === id);
  if (existing) s.set({ activeId: existing.id, readId: null, learnRun: null, mode: existing.mode });
  else if (item.kind === "sql") newTab((loc(item, useSettings.getState().lang) as typeof item).starter, `${id}.${item.mer ? "mer" : "sql"}`, id, "sql");
  else if (item.kind === "circuit") newTab(instantiate(item, useCircRun.getState().seed(id)).cir, `${id}.cir`, id, "circ");
  else newTab((loc(item, useSettings.getState().lang) as typeof item).starter, `${id}.${extOf(modeOfItem(id))}`, id, modeOfItem(id));
}

export function closeReading(): void {
  app().set({ readId: null });
}

/** Avisos do que uma ação rendeu: XP e estrelas, nível, sequência, meta, missões e conquistas. */
export function showGain(gain: Gain, lead?: string): void {
  const s = app();
  if (gain.xpGained > 0 || lead) {
    sound.level();
    const stars = gain.stars > 0 ? ` ${"★".repeat(gain.stars)}` : "";
    s.toast(`${lead ?? tr("learn.done")} ${gain.xpGained > 0 ? `+${gain.xpGained} XP` : ""}${stars}`.trim(), "good");
  }
  if (gain.levelUp != null) s.toast(tr("game.levelUp", { n: gain.levelUp, band: bandOf(gain.levelUp, useSettings.getState().lang) }), "good");
  if (gain.goalHit) s.toast(tr("game.goalHit"), "good");
  if (gain.streak != null && gain.goalHit && gain.streak > 1) s.toast(tr("game.streakUp", { n: gain.streak }), "good");
  if (gain.missionsDone) s.toast(tr("game.missionsDone"), "good");
  for (const a of gain.achievements) s.toast(tr("game.ach", { name: a.title[useSettings.getState().lang] }), "good");
}

/** Marca o item como concluído (uma vez) e avisa o ganho de XP. */
export function completeItem(id: string): void {
  const gain = useProgress.getState().complete(id);
  if (gain.xpGained > 0 || gain.achievements.length > 0) showGain(gain);
}

/** Abre o desafio de um módulo (um quiz montado na hora). */
export function openChallenge(moduleId: string): void {
  flushEditor();
  app().set({ readId: `ch:${moduleId}`, learnRun: null });
}

/** Abre a revisão de um item. */
export function openReview(itemId: string): void {
  flushEditor();
  app().set({ readId: `rv:${itemId}`, learnRun: null });
}

/** Fim de uma rodada do desafio ou da revisão: aplica o resultado. */
export function finishSynthetic(id: string, right: number, total: number): void {
  if (isChallenge(id)) {
    const moduleId = id.slice(3);
    if (right / total >= 0.8) {
      const gain = useProgress.getState().passChallenge(moduleId);
      showGain(gain, tr("game.chPass").replace(/ \+30 XP$/, ""));
    } else {
      sound.denied();
      app().toast(tr("game.chFail", { r: right, t: total }), "bad");
    }
    return;
  }
  if (isReview(id)) {
    const passed = right === total;
    const gain = useProgress.getState().reviewDone(id.slice(3), passed);
    if (passed) showGain(gain, tr("game.rvPass").replace(/ \+5 XP$/, ""));
    else {
      sound.denied();
      app().toast(tr("game.rvFail"), "bad");
      void gain;
    }
  }
}

/** Para onde a pessoa deve voltar depois de errar um desafio: a primeira aula do módulo. */
export function moduleOf(id: string): ReturnType<typeof findModule> {
  return findModule(id.slice(3));
}

function learnTarget<K extends "program" | "lab">(kind: K): (K extends "program" ? Program : Lab) | null {
  const item = getItem(activeTab(app()).learnId);
  return item && item.kind === kind ? (item as K extends "program" ? Program : Lab) : null;
}

export async function testItem(): Promise<void> {
  const p = learnTarget("program");
  if (!p) return;
  app().set({ learnRun: { id: p.id, status: "running", results: [], compileError: false, passed: false } });
  const itemMode = modeOfItem(p.id);
  const isAsm = itemMode === "asm";
  const composer: ComposeFn | undefined =
    itemMode === "asm" ? (asmNeedsCompose(p) ? (doc) => composeAsm(p, doc) : undefined) : itemMode === "py" ? (pyNeedsCompose(p) ? (doc) => composePy(p, doc) : undefined) : needsCompose(p) ? (doc) => compose(p, doc) : undefined;
  const out = await build(composer);
  if (!out?.ok || !out.exe) {
    app().set({ learnRun: { id: p.id, status: "done", results: [], compileError: true, passed: false } });
    return;
  }
  // desafio de tamanho: conta as instruções do aluno antes de rodar
  if (isAsm && p.asm?.maxInsns) {
    const used = countInstructions(activeTab(app()).doc);
    if (used > p.asm.maxInsns) {
      app().set({
        learnRun: {
          id: p.id,
          status: "done",
          results: [{ ok: false, input: "", expected: tr("learn.maxInsns", { n: p.asm.maxInsns }), got: tr("learn.usedInsns", { n: used }), timedOut: false }],
          compileError: false,
          passed: false,
        },
      });
      useProgress.getState().noteTry(p.id);
      sound.denied();
      return;
    }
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
  useProgress.getState().noteTry(p.id);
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
  useProgress.getState().noteTry(l.id);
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
  mode?: CodeMode;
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
    mode: t.mode,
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

async function restoreSession(): Promise<boolean> {
  const saved = readSession();
  if (!saved) return false;
  if (saved.project) {
    const files = await api.listProject(saved.project).catch(() => null);
    if (files) app().set({ project: { dir: saved.project, files }, sideTab: "files" });
  }
  const tabs: Tab[] = [];
  for (const st of saved.tabs) {
    if (st.path) {
      const doc = await api.readText(st.path).catch(() => null);
      if (doc != null) tabs.push({ id: newTabId(), path: st.path, name: st.name, doc, saved: doc, mode: st.mode ?? modeOfName(st.name) });
    } else if (st.doc != null) {
      tabs.push({ id: newTabId(), path: null, name: st.name, doc: st.doc, saved: "", learnId: st.learnId ?? st.missionId, mode: st.mode ?? modeOfName(st.name) });
    }
  }
  if (tabs.length === 0) return false;
  // o modo atual vem da escolha salva; a aba ativa tem de ser dele
  const m = loadMode();
  if (!tabs.some((t) => t.mode === m)) tabs.push(helloTab(m));
  const wanted = tabs[Math.min(Math.max(saved.active, 0), tabs.length - 1)] as Tab;
  const active = wanted.mode === m ? wanted : (tabs.find((t) => t.mode === m) as Tab);
  app().set({ tabs, activeId: active.id, mode: m });
  return true;
}

/* ───────────── inicialização ───────────── */

let inited = false;
export async function initApp(): Promise<void> {
  if (inited) return;
  inited = true;
  startHub();
  applyModeAttr(app().mode);
  useApp.subscribe((st, prev) => {
    if (st.mode !== prev.mode) applyModeAttr(st.mode);
  });
  initDebugListeners();
  void events.toolchain((p) => app().set({ toolProgress: p }));
  const [restored] = await Promise.all([restoreSession(), refreshToolchain()]);
  // primeira vez (ou sem sessão salva): janela de boas-vindas
  if (!restored && useSettings.getState().showWelcome && useSettings.getState().onboarded && !import.meta.env.VITE_SELFTEST) app().set({ welcomeOpen: true });
  let t: ReturnType<typeof setTimeout> | undefined;
  useApp.subscribe((st, prev) => {
    if (st.tabs !== prev.tabs || st.activeId !== prev.activeId || st.project !== prev.project) {
      clearTimeout(t);
      t = setTimeout(persistSession, 1200);
    }
  });
  scheduleLiveCheck();
  if (!import.meta.env.VITE_SELFTEST && import.meta.env.PROD) scheduleUpdateChecks();
  if (import.meta.env.VITE_SELFTEST) {
    const dir = await invoke<string | null>("selftest_dir").catch(() => null);
    if (dir) {
      // a mesma porta do autoteste também grava as cenas do trailer do site
      const trailer = await invoke<boolean>("selftest_exists", { name: "trailer" }).catch(() => false);
      if (trailer) void import("@/trailer").then((m) => m.runTrailer(dir));
      else void import("@/selftest").then((m) => m.runSelftest(dir));
    }
  }
}

/* ───────────── C → Assembly ───────────── */

/** Pede ao GCC o assembly do programa em C aberto e guarda para o painel "Assembly". */
export async function generateAsmView(opt: number): Promise<void> {
  flushEditor();
  const tab = activeTab(app());
  if (tab.mode === "asm") return;
  const source = tab.doc;
  useSettings.getState().set({ bottomOpen: true });
  app().set({ asmView: { opt, entries: [], source, error: null, busy: true }, bottomTab: "asmview" });
  try {
    if (tab.mode === "py") {
      // Python → C (só com as declarações da biblioteca) → assembly; cada instrução liga à linha do .py
      const res = translatePy(source, { lang: lang() });
      if (!res.ok) throw new Error(res.errors.map((e) => `${tr("misc.line")} ${e.line}: ${e.message}`).join("\n"));
      const raw = await api.emitAsm(cForAsmView(res), opt, undefined);
      app().set({ asmView: { opt, entries: parseGccAsm(raw, PY_ASM_TAG), source, error: null, busy: false } });
      return;
    }
    const raw = await api.emitAsm(source, opt, useSettings.getState().std || undefined);
    app().set({ asmView: { opt, entries: parseGccAsm(raw), source, error: null, busy: false } });
  } catch (e) {
    app().set({ asmView: { opt, entries: [], source, error: String(e), busy: false } });
  }
}

/** Leva o assembly gerado para uma aba nova do modo ASM, com a linha de C como comentário. */
export function openGeneratedAsm(): void {
  const v = app().asmView;
  if (!v || v.entries.length === 0) return;
  const code = formatAsm(toAsmSource(v.entries, v.source));
  const name = untitledName(app().tabs, "gcc", "asm");
  setMode("asm");
  newTab(code, name, undefined, "asm");
}

/** Mostra o painel "C gerado" (Python → C). */
export function showGeneratedC(): void {
  flushEditor();
  useSettings.getState().set({ bottomOpen: true });
  app().set({ bottomTab: "pyc" });
}

/** Leva o C gerado do Python para uma aba nova do modo C: um programa que compila sozinho, com a linha de Python como comentário. */
export function openPyAsC(): void {
  flushEditor();
  const tab = activeTab(app());
  if (tab.mode !== "py") return;
  const res = translatePy(tab.doc, { lang: lang() });
  if (!res.ok) {
    app().toast(tr("pyc.error"), "bad");
    return;
  }
  const name = untitledName(app().tabs, "py", "c");
  setMode("c");
  newTab(cStandalone(res, tab.doc), name, undefined, "c");
}

/** Move o cursor do editor para uma linha (usado pelo painel Assembly). */
export function gotoLine(line: number): void {
  const t = activeTab(app());
  app().set({ goto: { tabId: t.id, line, col: 1, n: Date.now() } });
}

/* ───────────── navegação entre arquivos e linhas ───────────── */

/** Vai até uma linha de uma aba aberta ou de um arquivo (abrindo-o se preciso). */
export async function gotoLocation(loc: { tabId?: string; path?: string }, line: number, col = 1): Promise<void> {
  let tab = loc.tabId ? app().tabs.find((t) => t.id === loc.tabId) : undefined;
  if (!tab && loc.path) {
    tab = tabForPath(loc.path);
    if (!tab) {
      await openPath(loc.path);
      tab = tabForPath(loc.path);
    }
  }
  if (!tab) return;
  app().set({ activeId: tab.id, readId: null, mode: tab.mode, goto: { tabId: tab.id, line, col, n: Date.now() } });
}
