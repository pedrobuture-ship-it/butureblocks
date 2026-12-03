import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export interface Toolchain {
  cc: string;
  version: string;
  gdb: string | null;
  managed: boolean;
}
export interface CompileResult {
  ok: boolean;
  stderr: string;
  exe: string | null;
  duration_ms: number;
}
export interface Captured {
  stdout: string;
  stderr: string;
  code: number | null;
  timed_out: boolean;
  duration_ms: number;
}
export interface PtyExit {
  id: number;
  code: number | null;
  duration_ms: number;
  peak_kb: number | null;
}
export interface Entry {
  name: string;
  path: string;
}
export interface ToolchainProgress {
  stage: string;
  done: number;
  total: number;
}

export const api = {
  detect: () => invoke<Toolchain | null>("toolchain_detect"),
  hint: () => invoke<string>("toolchain_hint"),
  install: () => invoke<Toolchain | null>("toolchain_install"),
  compile: (files: string[], std?: string, noWarn?: boolean) => invoke<CompileResult>("compile", { files, std, noWarn }),
  checkSyntax: (source: string, std?: string) => invoke<string>("check_syntax", { source, std }),
  compileAsm: (files: string[]) => invoke<CompileResult>("compile_asm", { files }),
  checkAsm: (source: string) => invoke<string>("check_asm", { source }),
  emitAsm: (source: string, opt: number, std?: string) => invoke<string>("emit_asm", { source, opt, std }),
  runProgram: (exe: string, cwd: string | null, cols: number, rows: number) =>
    invoke<number>("run_program", { exe, cwd, cols, rows }),
  gdbserverStart: (exe: string, cols: number, rows: number) => invoke<{ id: number; port: number }>("gdbserver_start", { exe, cols, rows }),
  ptyOpenBare: (cols: number, rows: number) =>
    invoke<{ id: number; tty: string | null }>("pty_open_bare", { cols, rows }),
  ptyWrite: (id: number, data: string) => invoke<null>("pty_write", { id, data }),
  ptyResize: (id: number, cols: number, rows: number) => invoke<null>("pty_resize", { id, cols, rows }),
  ptyClose: (id: number) => invoke<null>("pty_close", { id }),
  runCaptured: (exe: string, stdin: string, timeoutMs: number, cwd?: string) =>
    invoke<Captured>("run_captured", { exe, stdin, timeoutMs, cwd }),
  gdbStart: (exe: string) => invoke<null>("gdb_start", { exe }),
  gdbSend: (command: string) => invoke<null>("gdb_send", { command }),
  gdbStop: () => invoke<null>("gdb_stop"),
  readText: (path: string) => invoke<string>("read_text", { path }),
  writeText: (path: string, content: string) => invoke<null>("write_text", { path, content }),
  listProject: (dir: string) => invoke<Entry[]>("list_project", { dir }),
};

export const events = {
  ptyData: (cb: (e: { id: number; data: string }) => void): Promise<UnlistenFn> =>
    listen<{ id: number; data: string }>("pty-data", (ev) => cb(ev.payload)),
  ptyExit: (cb: (e: PtyExit) => void): Promise<UnlistenFn> => listen<PtyExit>("pty-exit", (ev) => cb(ev.payload)),
  gdbLine: (cb: (line: string) => void): Promise<UnlistenFn> => listen<string>("gdb-line", (ev) => cb(ev.payload)),
  gdbExit: (cb: () => void): Promise<UnlistenFn> => listen<null>("gdb-exit", () => cb()),
  toolchain: (cb: (p: ToolchainProgress) => void): Promise<UnlistenFn> =>
    listen<ToolchainProgress>("toolchain-progress", (ev) => cb(ev.payload)),
};
