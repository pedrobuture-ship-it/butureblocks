// Sessão de depuração: conversa com o GDB por GDB/MI e atualiza o store.
import type { UnlistenFn } from "@tauri-apps/api/event";
import { api, events } from "@/lib/api";
import { claim } from "@/lib/hub";
import { translate } from "@/lib/i18n";
import { termCtl } from "@/terminal/controller";
import { useApp, type DebugFrame, type DebugVar } from "@/store/app";
import { useSettings } from "@/store/settings";
import { asList, asObject, asString, parseMi, type MiRecord } from "./mi";

const app = () => useApp.getState();
const tr = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(useSettings.getState().lang, k, v);

let seq = 100;
const pending = new Map<number, (r: MiRecord) => void>();
let release: (() => void) | null = null;
let unlisten: UnlistenFn[] = [];
let resolveTab: (path: string) => string | null = () => null;
let bpMap = new Map<string, { tabId: string; line: number; num?: string }>();

const quote = (s: string): string => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

function mi(cmd: string): Promise<MiRecord> {
  const id = seq++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    api.gdbSend(`${id}${cmd}`).catch(() => {
      pending.delete(id);
      resolve({ kind: "result", cls: "error", data: { msg: "gdb indisponível" } });
    });
  });
}

function onLine(line: string): void {
  const r = parseMi(line);
  if (r.kind === "result" && r.token != null) {
    const cb = pending.get(r.token);
    if (cb) {
      pending.delete(r.token);
      cb(r);
    }
    return;
  }
  if (r.kind === "exec") {
    if (r.cls === "running") app().set({ debug: { ...app().debug, status: "running", message: tr("dbg.running") } });
    else if (r.cls === "stopped") void onStopped(r);
  }
}

export function initDebugListeners(): void {
  void events.gdbLine(onLine).then((u) => unlisten.push(u));
  void events.gdbExit(() => {
    if (app().debug.status !== "off" && app().debug.status !== "exited") cleanup("exited");
  });
}

function cleanup(status: "off" | "exited"): void {
  const d = app().debug;
  app().set({
    debug: { ...d, status, line: null, vars: status === "off" ? [] : d.vars, stack: [], tabId: status === "off" ? null : d.tabId },
    running: false,
  });
}

async function onStopped(r: MiRecord): Promise<void> {
  const data = r.data ?? {};
  const reason = asString(data.reason);
  if (reason.startsWith("exited")) {
    const code = reason === "exited-normally" ? 0 : parseInt(asString(data["exit-code"]) || "0", 8);
    app().set({
      debug: {
        ...app().debug,
        status: "exited",
        line: null,
        stack: [],
        message: `${tr("dbg.exited")} ${code}`,
      },
      running: false,
    });
    return;
  }
  const frame = asObject(data.frame);
  const fullname = asString(frame.fullname);
  const line = Number(asString(frame.line)) || null;
  let message = line ? `${tr("dbg.paused")} ${line}` : "";
  if (reason === "signal-received") {
    const sig = asString(data["signal-name"]);
    message = sig === "SIGSEGV" ? `${sig}: ${tr("dbg.segv")}` : `${tr("dbg.signal")}: ${sig}`;
  }
  const tabId = fullname ? resolveTab(fullname) : null;
  if (tabId) app().set({ activeId: tabId });
  app().set({
    debug: { ...app().debug, status: "paused", line, file: fullname || null, tabId: tabId ?? app().debug.tabId, message },
    bottomTab: "debug",
  });
  await refreshState();
}

async function refreshState(): Promise<void> {
  const [vr, fr] = await Promise.all([mi("-stack-list-variables --all-values"), mi("-stack-list-frames")]);
  const vars: DebugVar[] = asList(vr.data?.variables)
    .map(asObject)
    .map((v) => ({ name: asString(v.name), value: asString(v.value), arg: asString(v.arg) === "1" }));
  const stack: DebugFrame[] = asList(fr.data?.stack)
    .map((x) => asObject(asObject(x).frame))
    .map((f) => ({
      level: Number(asString(f.level)),
      func: asString(f.func),
      line: Number(asString(f.line)) || 0,
      file: asString(f.fullname),
    }));
  // endereços (para ligar ponteiros às variáveis que eles apontam)
  const addrs = await Promise.all(
    vars.map((v) => (/^[A-Za-z_]\w*$/.test(v.name) ? mi(`-data-evaluate-expression ${quote("&" + v.name)}`) : Promise.resolve(null))),
  );
  vars.forEach((v, i) => {
    const a = addrs[i];
    if (a && a.cls === "done") v.addr = asString(a.data?.value);
  });
  if (app().debug.status === "paused") app().set({ debug: { ...app().debug, vars, stack } });
}

export interface DebugLaunch {
  exe: string;
  /** abas com breakpoints: caminho de arquivo na máquina de cada uma */
  files: { tabId: string; path: string }[];
  resolveTab: (path: string) => string | null;
}

export async function debugStart(l: DebugLaunch): Promise<void> {
  await debugStop(false);
  resolveTab = l.resolveTab;
  const term = termCtl();
  const { cols, rows } = term.size();
  term.reset();
  app().set({
    debug: { status: "starting", line: null, file: null, vars: [], stack: [], message: null, tabId: null },
    bottomTab: "terminal",
    running: true,
  });
  const pty = await api.ptyOpenBare(cols, rows);
  app().set({ sessionId: pty.id });
  release = claim(pty.id, { data: (d) => term.write(d), exit: () => undefined });
  try {
    await api.gdbStart(l.exe);
  } catch (e) {
    app().set({ debug: { ...app().debug, status: "off", message: String(e) }, running: false });
    app().toast(String(e), "bad");
    await debugStop(false);
    return;
  }
  await mi("-gdb-set confirm off");
  await mi("-gdb-set pagination off");
  await mi("-gdb-set breakpoint pending off");
  if (pty.tty) await mi(`-gdb-set inferior-tty ${pty.tty}`);
  else await mi("-gdb-set new-console on");
  bpMap = new Map();
  const bps = app().breakpoints;
  for (const f of l.files) {
    for (const line of bps[f.tabId] ?? []) await insertBp(f.tabId, f.path, line);
  }
  await mi("-break-insert -t main");
  term.focus();
  await mi("-exec-run");
}

async function insertBp(tabId: string, path: string, line: number): Promise<void> {
  const r = await mi(`-break-insert --source ${quote(path)} --line ${line}`);
  if (r.cls === "done") {
    const num = asString(asObject(r.data?.bkpt).number);
    bpMap.set(`${tabId}:${line}`, { tabId, line, num });
  }
}

/** Liga/desliga um breakpoint (e propaga ao GDB se a sessão está viva). */
export function toggleBreakpoint(tabId: string, path: string | null, line: number): void {
  const s = app();
  const cur = s.breakpoints[tabId] ?? [];
  const has = cur.includes(line);
  const next = has ? cur.filter((l) => l !== line) : [...cur, line].sort((a, b) => a - b);
  s.set({ breakpoints: { ...s.breakpoints, [tabId]: next } });
  if (s.debug.status !== "paused") return;
  const key = `${tabId}:${line}`;
  if (has) {
    const e = bpMap.get(key);
    if (e?.num) void mi(`-break-delete ${e.num}`);
    bpMap.delete(key);
  } else if (path) void insertBp(tabId, path, line);
}

export const dbgContinue = (): Promise<MiRecord> => mi("-exec-continue");
export const dbgNext = (): Promise<MiRecord> => mi("-exec-next");
export const dbgStep = (): Promise<MiRecord> => mi("-exec-step");
export const dbgFinish = (): Promise<MiRecord> => mi("-exec-finish");

export async function debugStop(clearStatus = true): Promise<void> {
  await api.gdbStop().catch(() => undefined);
  const id = app().sessionId;
  if (id != null) await api.ptyClose(id).catch(() => undefined);
  release?.();
  release = null;
  pending.clear();
  if (clearStatus) {
    app().set({
      debug: { status: "off", line: null, file: null, vars: [], stack: [], message: null, tabId: null },
      sessionId: null,
      running: false,
    });
  }
}

export function disposeDebug(): void {
  for (const u of unlisten) u();
  unlisten = [];
}
