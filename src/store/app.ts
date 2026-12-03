import { create } from "zustand";
import type { Diagnostic } from "@/errors/diagnostics";
import type { Entry, Toolchain, ToolchainProgress } from "@/lib/api";
import { extOf, helloCode, loadMode, type CodeMode } from "@/lib/modes";
import type { AsmEntry } from "@/asm/crossref";
import type { MemBytes, StackSlot } from "@/debug/regs";
import { useSettings } from "./settings";

export interface Tab {
  id: string;
  path: string | null;
  name: string;
  doc: string;
  saved: string;
  learnId?: string;
  mode: CodeMode;
}

export type BottomTab = "terminal" | "problems" | "debug" | "profile" | "asmview" | "pyc" | "ref";
export type SideTab = "files" | "search" | "problems" | "breakpoints" | "missions";
export type BuildStatus = "idle" | "compiling" | "ok" | "fail";

export interface Profile {
  exitCode: number | null;
  runMs: number;
  peakKb: number | null;
  compileMs: number;
  warnings: number;
  lines: number;
  name: string;
}

export interface DebugVar {
  name: string;
  value: string;
  arg: boolean;
  addr?: string;
}
export interface DebugFrame {
  level: number;
  func: string;
  line: number;
  file: string;
}
/** Estado extra da depuração no modo Assembly: registradores, pilha e memória. */
export interface AsmDebug {
  regs: Record<string, string>;
  /** valores da parada anterior, para destacar o que mudou */
  prev: Record<string, string>;
  insn: string | null;
  stack: StackSlot[];
  mem: { expr: string; data: MemBytes | null; error?: string } | null;
  hint: string | null;
}
export const EMPTY_ASM_DEBUG: AsmDebug = { regs: {}, prev: {}, insn: null, stack: [], mem: null, hint: null };

/** O assembly que o GCC gera para o programa em C aberto (modo C). */
export interface AsmView {
  opt: number;
  entries: AsmEntry[];
  /** texto do C de onde saiu */
  source: string;
  error: string | null;
  busy: boolean;
}

export type DebugStatus = "off" | "starting" | "paused" | "running" | "exited";

export interface LabPoint {
  n: number;
  ops: number;
  ms: number;
}

export interface LearnRun {
  id: string;
  status: "running" | "done";
  results: MissionResult[];
  compileError: boolean;
  passed: boolean;
  /** Só nos laboratórios: medições e erro, se houver. */
  points?: LabPoint[];
  error?: string;
}

export interface MissionResult {
  ok: boolean;
  input: string;
  expected: string;
  got: string;
  timedOut: boolean;
}

export interface UpdateDlg {
  status: "checking" | "none" | "found" | "installing" | "error";
  /** 0 a 100 enquanto baixa; null quando o tamanho é desconhecido */
  progress: number | null;
  error?: string;
}

export interface Toast {
  id: number;
  text: string;
  kind: "info" | "good" | "bad";
}

interface AppState {
  /** modo atual: C ou Assembly */
  mode: CodeMode;
  tabs: Tab[];
  activeId: string;
  project: { dir: string; files: Entry[] } | null;
  recent: string[];
  toolchain: Toolchain | null | undefined;
  diagnostics: Diagnostic[];
  live: { tabId: string; doc: string; diags: Diagnostic[] } | null;
  toolProgress: ToolchainProgress | null;
  rawOutput: string;
  build: { status: BuildStatus; ms: number };
  profile: Profile | null;
  bottomTab: BottomTab;
  sideTab: SideTab;
  sessionId: number | null;
  running: boolean;
  breakpoints: Record<string, number[]>;
  debug: { status: DebugStatus; line: number | null; file: string | null; vars: DebugVar[]; stack: DebugFrame[]; message: string | null; tabId: string | null };
  /** Aula ou quiz aberto em tela cheia (exercícios aparecem pela aba ativa). */
  asmDbg: AsmDebug;
  asmView: AsmView | null;
  readId: string | null;
  learnRun: LearnRun | null;
  quickOpen: boolean;
  welcomeOpen: boolean;
  /** o terminal ocupa a janela inteira (jogos, programas com tela) */
  termFull: boolean;
  /** painel "Seu progresso" (gamificação) */
  progressOpen: boolean;
  /** tour guiado em andamento: passo atual e se uma ação automática está rodando */
  tour: { step: number; busy: boolean } | null;
  navFilter: string;
  settingsOpen: boolean;
  aboutOpen: boolean;
  shortcutsOpen: boolean;
  toasts: Toast[];
  cursor: { line: number; col: number };
  goto: { tabId: string; line: number; col: number; n: number } | null;
  tcDismissed: boolean;
  /** versão nova encontrada (e as notas dela) */
  update: { version: string; notes: string } | null;
  /** janela de atualização: aberta quando não é null */
  updateDlg: UpdateDlg | null;
  set: (patch: Partial<AppState>) => void;
  updateTab: (id: string, patch: Partial<Tab>) => void;
  toast: (text: string, kind?: Toast["kind"]) => void;
}

let tabSeq = 1;
export const newTabId = (): string => `t${tabSeq++}`;

export function untitledName(tabs: Tab[], base: string, mode: CodeMode = "c"): string {
  let n = 1;
  const ext = extOf(mode);
  const names = new Set(tabs.map((t) => t.name));
  while (names.has(`${base}${n}.${ext}`)) n++;
  return `${base}${n}.${ext}`;
}

export function helloTab(mode: CodeMode = "c"): Tab {
  const lang = useSettings.getState().lang;
  return { id: newTabId(), path: null, name: `main.${extOf(mode)}`, doc: helloCode(mode, lang), saved: "", mode };
}

let toastSeq = 1;

const initialMode = loadMode();
const first = helloTab(initialMode);

export const useApp = create<AppState>((set, get) => ({
  mode: initialMode,
  tabs: [first],
  activeId: first.id,
  project: null,
  recent: (() => {
    try {
      return JSON.parse(localStorage.getItem("buture.recent") ?? "[]") as string[];
    } catch {
      return [];
    }
  })(),
  toolchain: undefined,
  diagnostics: [],
  live: null,
  toolProgress: null,
  rawOutput: "",
  build: { status: "idle", ms: 0 },
  profile: null,
  bottomTab: "terminal",
  sideTab: "files",
  sessionId: null,
  running: false,
  breakpoints: {},
  debug: { status: "off", line: null, file: null, vars: [], stack: [], message: null, tabId: null },
  asmDbg: EMPTY_ASM_DEBUG,
  asmView: null,
  readId: null,
  learnRun: null,
  quickOpen: false,
  welcomeOpen: false,
  termFull: false,
  progressOpen: false,
  tour: null,
  navFilter: "",
  settingsOpen: false,
  aboutOpen: false,
  shortcutsOpen: false,
  toasts: [],
  cursor: { line: 1, col: 1 },
  goto: null,
  tcDismissed: false,
  update: null,
  updateDlg: null,
  set: (patch) => set(patch),
  updateTab: (id, patch) => set({ tabs: get().tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
  toast: (text, kind = "info") => {
    const id = toastSeq++;
    set({ toasts: [...get().toasts, { id, text, kind }] });
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 3800);
  },
}));

export type { CodeMode };
export const activeTab = (s: Pick<AppState, "tabs" | "activeId">): Tab =>
  s.tabs.find((t) => t.id === s.activeId) ?? (s.tabs[0] as Tab);

export const isDirty = (t: Tab): boolean => t.doc !== t.saved;
