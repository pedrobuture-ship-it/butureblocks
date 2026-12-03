// Sessão de depuração: conversa com o GDB por GDB/MI e atualiza o store.
import type { UnlistenFn } from "@tauri-apps/api/event";
import { api, events } from "@/lib/api";
import { claim } from "@/lib/hub";
import { translate } from "@/lib/i18n";
import { termCtl } from "@/terminal/controller";
import { useApp, type DebugFrame, type DebugVar } from "@/store/app";
import { useSettings } from "@/store/settings";
import type { CodeMode } from "@/lib/modes";
import { sound } from "@/lib/sound";
import { asList, asObject, asString, parseMi, type MiRecord } from "./mi";
import { EMPTY_ASM_DEBUG } from "@/store/app";
import { big, crashHint, parseDisassembly, parseMemoryBytes, parseRegisterNames, parseRegisterValues, stackSlots } from "./regs";

const app = () => useApp.getState();
const tr = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(useSettings.getState().lang, k, v);

let seq = 100;
const pending = new Map<number, (r: MiRecord) => void>();
let release: (() => void) | null = null;
let unlisten: UnlistenFn[] = [];
let resolveTab: (path: string) => string | null = () => null;
let bpMap = new Map<string, { tabId: string; line: number; num?: string }>();
let mode: CodeMode = "c";
let regNames: string[] | null = null;
let lastSignal = "";
/** Cada parada ganha um número: respostas atrasadas de uma parada antiga não podem sobrescrever a atual. */
let stopSeq = 0;
/** Com o gdbserver (Windows), o programa já está parado no carregador quando o GDB conecta: essa parada, sem linha de código, não conta. */
let awaitFirstStop = false;
/** Só para testes: usa o gdbserver mesmo onde há `inferior-tty` (assim o caminho do Windows roda no Linux). */
let forceRemote = false;
export const setForceRemote = (v: boolean): void => {
  forceRemote = v;
};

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

/** Últimas linhas que o GDB escreveu para o usuário (console e log): mostram a causa quando o programa não parte. */
let gdbLog: string[] = [];
let watchdog: ReturnType<typeof setTimeout> | null = null;
const WATCHDOG_MS = 20000;

function clearWatchdog(): void {
  if (watchdog) clearTimeout(watchdog);
  watchdog = null;
}

function onLine(line: string): void {
  const r = parseMi(line);
  if ((r.kind === "console" || r.kind === "log") && r.text?.trim()) {
    gdbLog.push(r.text.trim());
    if (gdbLog.length > 12) gdbLog.shift();
  }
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
    else if (r.cls === "stopped") {
      if (awaitFirstStop) {
        const d = r.data ?? {};
        const reason = asString(d.reason);
        const line = asObject(d.frame).line;
        if (!reason.startsWith("exited") && line == null) return;
        awaitFirstStop = false;
      }
      clearWatchdog();
      void onStopped(r);
    }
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
  clearWatchdog();
  const seq = ++stopSeq;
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
  lastSignal = reason === "signal-received" ? asString(data["signal-name"]) : "";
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
  await refreshState(seq);
  if (mode === "asm") await refreshAsm(seq);
}

/** Registradores, flags, instrução atual, pilha e memória: o que o modo Assembly mostra. */
async function refreshAsm(seq: number): Promise<void> {
  if (!regNames) regNames = parseRegisterNames(await mi("-data-list-register-names"));
  const names = regNames;
  const memExpr = app().asmDbg.mem?.expr ?? null;
  const [rv, dis] = await Promise.all([mi("-data-list-register-values x"), mi(`-data-disassemble -s $pc -e ${quote("$pc+16")} -- 0`)]);
  const regs = parseRegisterValues(rv, names);
  const insn = parseDisassembly(dis)[0]?.text ?? null;
  const mem = await mi(`-data-read-memory-bytes $rsp 128`);
  const data = parseMemoryBytes(mem);
  const stack = data ? stackSlots(data, regs, insn) : [];
  const d = app().debug;
  const hint = lastSignal ? crashHint(lastSignal, insn, regs, d.tabId != null && d.line != null, useSettings.getState().lang) : null;
  const prev = app().asmDbg.regs;
  if (app().debug.status !== "paused" || seq !== stopSeq) return;
  app().set({ asmDbg: { ...app().asmDbg, regs, prev, insn, stack, hint } });
  if (memExpr) await readMemory(memExpr);
}

/** Lê 64 bytes de `expr` (ex.: `&vetor`, `$rsp`, `0x404000`) para a visão de memória. */
export async function readMemory(expr: string): Promise<void> {
  const e = expr.trim();
  if (!e) return;
  const r = await mi(`-data-read-memory-bytes ${e} 64`);
  const data = r.cls === "done" ? parseMemoryBytes(r) : null;
  app().set({
    asmDbg: { ...app().asmDbg, mem: { expr: e, data, error: data ? undefined : asString(r.data?.msg) || "erro" } },
  });
}

async function refreshState(seq: number): Promise<void> {
  if (mode === "asm") {
    const fr = await mi("-stack-list-frames");
    const stack: DebugFrame[] = asList(fr.data?.stack)
      .map((x) => asObject(asObject(x).frame))
      .map((f) => ({ level: Number(asString(f.level)), func: asString(f.func), line: Number(asString(f.line)) || 0, file: asString(f.fullname) }));
    if (app().debug.status === "paused" && seq === stopSeq) app().set({ debug: { ...app().debug, vars: [], stack } });
    return;
  }
  const py = mode === "py";
  const [vr, fr] = await Promise.all([mi("-stack-list-variables --all-values"), mi("-stack-list-frames")]);
  const vars: DebugVar[] = asList(vr.data?.variables)
    .map(asObject)
    .map((v) => ({ name: asString(v.name), value: asString(v.value), arg: asString(v.arg) === "1" }))
    // em Python as variáveis temporárias do tradutor (bt_*) não são do aluno
    .filter((v) => !py || !v.name.startsWith("bt_"));
  const stack: DebugFrame[] = asList(fr.data?.stack)
    .map((x) => asObject(asObject(x).frame))
    .map((f) => ({
      level: Number(asString(f.level)),
      func: py && asString(f.func) === "main" ? "<module>" : asString(f.func),
      line: Number(asString(f.line)) || 0,
      file: asString(f.fullname),
    }))
    .filter((f) => !py || !/buture_py\.h$/.test(f.file));
  // endereços (para ligar ponteiros às variáveis que eles apontam)
  const addrs = await Promise.all(
    vars.map((v) => (/^[A-Za-z_]\w*$/.test(v.name) ? mi(`-data-evaluate-expression ${quote("&" + v.name)}`) : Promise.resolve(null))),
  );
  vars.forEach((v, i) => {
    const a = addrs[i];
    if (a && a.cls === "done") v.addr = asString(a.data?.value);
  });
  if (app().debug.status === "paused" && seq === stopSeq) app().set({ debug: { ...app().debug, vars, stack } });
}

export interface DebugLaunch {
  exe: string;
  mode?: CodeMode;
  /** abas com breakpoints: caminho de arquivo na máquina de cada uma */
  files: { tabId: string; path: string }[];
  resolveTab: (path: string) => string | null;
}

export async function debugStart(l: DebugLaunch): Promise<void> {
  await debugStop(false);
  resolveTab = l.resolveTab;
  mode = l.mode ?? "c";
  awaitFirstStop = false;
  regNames = null;
  lastSignal = "";
  app().set({ asmDbg: EMPTY_ASM_DEBUG });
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
  // sem shell intermediário: no Windows o GDB passaria o programa por cmd/PowerShell, que quebra com espaços ou acentos no caminho
  await mi("-gdb-set startup-with-shell off");
  if (mode === "asm") await mi("-gdb-set disassembly-flavor intel");
  // Python: "entrar" não deve cair dentro da biblioteca de apoio (listas, textos, erros)
  if (mode === "py") await mi("-interpreter-exec console \"skip file buture_py.h\"");
  let remote = false;
  if (pty.tty && !forceRemote) await mi(`-gdb-set inferior-tty ${pty.tty}`);
  else {
    // Windows: o programa roda dentro do gdbserver, num terminal do próprio app, e o GDB se conecta a ele.
    // Se não houver gdbserver, volta a abrir uma console própria para o programa.
    remote = await connectRemote(l.exe, cols, rows, pty.id);
    if (!remote) await mi("-gdb-set new-console on");
  }
  bpMap = new Map();
  const bps = app().breakpoints;
  for (const f of l.files) {
    for (const line of bps[f.tabId] ?? []) await insertBp(f.tabId, f.path, line);
  }
  // em assembly, `*main` para exatamente na primeira instrução (sem pular o prólogo)
  await mi(mode === "asm" ? "-break-insert -t *main" : "-break-insert -t main");
  term.focus();
  gdbLog = [];
  // se o programa não chegar ao `main` em 20 s, mostra o que o GDB disse em vez de ficar parado em silêncio
  clearWatchdog();
  watchdog = setTimeout(() => {
    if (app().debug.status === "paused" || app().debug.status === "off" || app().debug.status === "exited") return;
    const why = gdbLog.slice(-4).join(" ").slice(0, 300);
    app().set({ debug: { ...app().debug, message: `${tr("dbg.noStart")}${why ? `: ${why}` : ""}` } });
    app().toast(tr("dbg.noStart"), "bad");
  }, WATCHDOG_MS);
  const run = await mi(remote ? "-exec-continue" : "-exec-run");
  if (run.cls === "error") {
    clearWatchdog();
    const msg = asString(run.data?.msg);
    app().set({ debug: { ...app().debug, status: "off", message: `${tr("dbg.noStart")}: ${msg}` }, running: false });
    app().toast(`${tr("dbg.noStart")}: ${msg}`, "bad");
  }
}

/** Liga o GDB a um gdbserver que roda o programa no terminal do app. Devolve false se não deu (usa o modo antigo). */
async function connectRemote(exe: string, cols: number, rows: number, bareId: number): Promise<boolean> {
  let gs: { id: number; port: number };
  try {
    gs = await api.gdbserverStart(exe, cols, rows);
  } catch {
    return false;
  }
  // o terminal passa a ser o do gdbserver (é nele que o programa lê e escreve)
  release?.();
  await api.ptyClose(bareId).catch(() => undefined);
  const term = termCtl();
  app().set({ sessionId: gs.id });
  release = claim(gs.id, { data: (d) => term.write(d), exit: () => undefined });
  awaitFirstStop = true;
  for (let i = 0; i < 40; i++) {
    const r = await mi(`-target-select remote 127.0.0.1:${gs.port}`);
    if (r.cls !== "error") {
      term.reset();
      return true;
    }
    await new Promise((ok) => setTimeout(ok, 150));
  }
  // não conectou: solta o gdbserver e volta a ter um terminal simples
  awaitFirstStop = false;
  release?.();
  await api.ptyClose(gs.id).catch(() => undefined);
  const bare = await api.ptyOpenBare(cols, rows);
  app().set({ sessionId: bare.id });
  release = claim(bare.id, { data: (d) => term.write(d), exit: () => undefined });
  return false;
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
  sound.pop();
  if (s.debug.status !== "paused") return;
  const key = `${tabId}:${line}`;
  if (has) {
    const e = bpMap.get(key);
    if (e?.num) void mi(`-break-delete ${e.num}`);
    bpMap.delete(key);
  } else if (path) void insertBp(tabId, path, line);
}

export const dbgContinue = (): Promise<MiRecord> => mi("-exec-continue");
export const dbgNext = (): Promise<MiRecord> => (sound.step(), mi(mode === "asm" ? "-exec-next-instruction" : "-exec-next"));
export const dbgStep = (): Promise<MiRecord> => (sound.step(), mi(mode === "asm" ? "-exec-step-instruction" : "-exec-step"));
export async function dbgFinish(): Promise<MiRecord> {
  const d = app().debug;
  // dentro de uma rotina sem linha de código (biblioteca): volta pelo endereço de retorno que a `call` empilhou
  if (mode === "asm" && d.line == null) {
    const r = await mi("-data-read-memory-bytes $rsp 8");
    const m = parseMemoryBytes(r);
    const ret = m ? m.bytes.reduce((v, b, i) => v | (BigInt(b) << BigInt(8 * i)), 0n) : 0n;
    if (ret > 0n) {
      await mi(`-break-insert -t *0x${big(ret.toString(16)).toString(16)}`);
      return mi("-exec-continue");
    }
  }
  return mi("-exec-finish");
}

export async function debugStop(clearStatus = true): Promise<void> {
  clearWatchdog();
  await api.gdbStop().catch(() => undefined);
  const id = app().sessionId;
  if (id != null) await api.ptyClose(id).catch(() => undefined);
  release?.();
  release = null;
  pending.clear();
  if (clearStatus) {
    app().set({
      debug: { status: "off", line: null, file: null, vars: [], stack: [], message: null, tabId: null },
      asmDbg: EMPTY_ASM_DEBUG,
      sessionId: null,
      running: false,
    });
  }
}

export function disposeDebug(): void {
  for (const u of unlisten) u();
  unlisten = [];
}
