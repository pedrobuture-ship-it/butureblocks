import { create } from "zustand";
import type { Diagnostic } from "@/errors/diagnostics";
import type { Entry, Toolchain, ToolchainProgress } from "@/lib/api";
import { TEMPLATES } from "@/lib/templates";
import { useSettings } from "./settings";

export interface Tab {
  id: string;
  path: string | null;
  name: string;
  doc: string;
  saved: string;
  learnId?: string;
}

export type BottomTab = "terminal" | "problems" | "debug" | "profile";
export type SideTab = "files" | "templates" | "missions";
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

export interface Toast {
  id: number;
  text: string;
  kind: "info" | "good" | "bad";
}

interface AppState {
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
  readId: string | null;
  learnRun: LearnRun | null;
  settingsOpen: boolean;
  aboutOpen: boolean;
  shortcutsOpen: boolean;
  toasts: Toast[];
  cursor: { line: number; col: number };
  goto: { tabId: string; line: number; col: number; n: number } | null;
  tcDismissed: boolean;
  update: { version: string; install: () => Promise<void>; busy: boolean } | null;
  set: (patch: Partial<AppState>) => void;
  updateTab: (id: string, patch: Partial<Tab>) => void;
  toast: (text: string, kind?: Toast["kind"]) => void;
}

let tabSeq = 1;
export const newTabId = (): string => `t${tabSeq++}`;

export function untitledName(tabs: Tab[], base: string): string {
  let n = 1;
  const names = new Set(tabs.map((t) => t.name));
  while (names.has(`${base}${n}.c`)) n++;
  return `${base}${n}.c`;
}

export function helloTab(): Tab {
  const lang = useSettings.getState().lang;
  const code = TEMPLATES[0]?.code(lang) ?? "";
  return { id: newTabId(), path: null, name: "main.c", doc: code, saved: "" };
}

let toastSeq = 1;

const first = helloTab();

export const useApp = create<AppState>((set, get) => ({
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
  sideTab: "templates",
  sessionId: null,
  running: false,
  breakpoints: {},
  debug: { status: "off", line: null, file: null, vars: [], stack: [], message: null, tabId: null },
  readId: null,
  learnRun: null,
  settingsOpen: false,
  aboutOpen: false,
  shortcutsOpen: false,
  toasts: [],
  cursor: { line: 1, col: 1 },
  goto: null,
  tcDismissed: false,
  update: null,
  set: (patch) => set(patch),
  updateTab: (id, patch) => set({ tabs: get().tabs.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
  toast: (text, kind = "info") => {
    const id = toastSeq++;
    set({ toasts: [...get().toasts, { id, text, kind }] });
    setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 3800);
  },
}));

export const activeTab = (s: Pick<AppState, "tabs" | "activeId">): Tab =>
  s.tabs.find((t) => t.id === s.activeId) ?? (s.tabs[0] as Tab);

export const isDirty = (t: Tab): boolean => t.doc !== t.saved;
