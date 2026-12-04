// Motor do tour guiado: guarda o estado do app, executa as ações dos passos e devolve tudo no fim.
import { dbgContinue, toggleBreakpoint } from "@/debug/session";
import { translate } from "@/lib/i18n";
import type { CodeMode } from "@/lib/modes";
import { newTab, runActive, scheduleLiveCheck, setDoc, setMode, startDebug, stopDebug, stopRun, toggleTermFull } from "@/store/actions";
import { activeTab, useApp } from "@/store/app";
import { useSettings } from "@/store/settings";
import { STEPS, type TourAction } from "./steps";

const app = () => useApp.getState();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Exemplo com um erro de propósito e a versão corrigida. `line` é onde o breakpoint vai. */
export const SAMPLES: Record<CodeMode, { name: string; broken: string; fixed: string; bpLine: number }> = {
  c: {
    name: "tour.c",
    broken: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total)\n    return 0;\n}\n',
    fixed: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total);\n    return 0;\n}\n',
    bpLine: 5,
  },
  asm: {
    name: "tour.s",
    broken: "    .globl main\n    .text\nmain:\n    mvo rax, 20\n    add rax, 22\n    mov rdi, rax\n    call print_int\n    call print_nl\n    xor eax, eax\n    ret\n",
    fixed: "    .globl main\n    .text\nmain:\n    mov rax, 20\n    add rax, 22\n    mov rdi, rax\n    call print_int\n    call print_nl\n    xor eax, eax\n    ret\n",
    bpLine: 5,
  },
  py: {
    name: "tour.py",
    broken: 'total = 20 + 22\nprint("Total:", total\nprint("Fim")\n',
    fixed: 'total = 20 + 22\nprint("Total:", total)\nprint("Fim")\n',
    bpLine: 2,
  },
  // o tour nunca roda no modo Circuitos (passa pelo C): a entrada só completa o tipo
  circ: {
    name: "tour.c",
    broken: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total)\n    return 0;\n}\n',
    fixed: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total);\n    return 0;\n}\n',
    bpLine: 5,
  },
  sql: {
    name: "tour.c",
    broken: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total)\n    return 0;\n}\n',
    fixed: '#include <stdio.h>\n\nint main(void) {\n    int total = 20 + 22;\n    printf("Total: %d\\n", total);\n    return 0;\n}\n',
    bpLine: 5,
  },
};

interface Snapshot {
  mode: CodeMode;
  activeId: string;
  tabIds: string[];
  breakpoints: ReturnType<typeof app>["breakpoints"];
  bottomTab: ReturnType<typeof app>["bottomTab"];
  sideTab: ReturnType<typeof app>["sideTab"];
  settings: Pick<ReturnType<typeof useSettings.getState>, "bottomOpen" | "bottomH" | "bottomMax" | "sidebar" | "inspector">;
}

let snap: Snapshot | null = null;
let tourTabId: string | null = null;
let seq = 0;

const waitFor = async (pred: () => boolean, ms: number): Promise<boolean> => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (pred()) return true;
    await sleep(50);
  }
  return pred();
};

/** Começa o tour (ou recomeça). Não faz nada se um programa estiver rodando ou sendo depurado. */
export function startTour(): boolean {
  const s = app();
  if (s.tour) return true;
  if (s.running || s.debug.status !== "off") {
    s.toast(translate(useSettings.getState().lang, "tour.busy"), "bad");
    return false;
  }
  if (s.termFull) void toggleTermFull(false);
  const st = useSettings.getState();
  snap = {
    mode: s.mode,
    activeId: s.activeId,
    tabIds: s.tabs.map((t) => t.id),
    breakpoints: s.breakpoints,
    bottomTab: s.bottomTab,
    sideTab: s.sideTab,
    settings: { bottomOpen: st.bottomOpen, bottomH: st.bottomH, bottomMax: st.bottomMax, sidebar: st.sidebar, inspector: st.inspector },
  };
  tourTabId = null;
  // o tour mostra o editor e a depuração: o modo Circuitos não tem isso, então ele passa pelo C
  if (s.mode === "circ" || s.mode === "sql") setMode("c");
  app().set({ welcomeOpen: false, settingsOpen: false, aboutOpen: false, shortcutsOpen: false, quickOpen: false, readId: null, tour: { step: 0, busy: false } });
  return true;
}

/** Desfaz tudo o que o tour fez e fecha. */
export async function endTour(): Promise<void> {
  const my = ++seq;
  if (app().debug.status !== "off") await stopDebug();
  if (app().running) await stopRun();
  await waitFor(() => app().debug.status === "off" && !app().running, 3000);
  const sn = snap;
  if (sn) {
    // tira as abas criadas pelo tour sem perguntar (são temporárias) e a de exemplo junto com os breakpoints
    const tabs = app().tabs.filter((t) => sn.tabIds.includes(t.id));
    const bps = sn.breakpoints; // exatamente os de antes (os da aba de exemplo somem com ela)
    const active = tabs.find((t) => t.id === sn.activeId) ?? tabs.find((t) => t.mode === sn.mode) ?? tabs[0];
    app().set({ tabs, breakpoints: bps, ...(active ? { activeId: active.id } : {}) });
    if (app().mode !== sn.mode) setMode(sn.mode);
    app().set({ bottomTab: sn.bottomTab, sideTab: sn.sideTab, diagnostics: [], live: null, profile: null, learnRun: null });
    useSettings.getState().set(sn.settings);
    scheduleLiveCheck();
  }
  if (my === seq) app().set({ tour: null });
  snap = null;
  tourTabId = null;
}

const ACTIONS: Record<TourAction, () => Promise<void>> = {
  async sample() {
    const m = app().mode;
    const smp = SAMPLES[m === "circ" || m === "sql" ? "c" : m];
    useSettings.getState().set({ bottomOpen: true, bottomMax: false, sidebar: true });
    const t = newTab(smp.broken, smp.name, undefined, m);
    tourTabId = t.id;
    app().set({ bottomTab: "problems" });
    scheduleLiveCheck();
    await waitFor(() => (app().live?.diags.length ?? 0) > 0, 6000);
    await sleep(250);
  },
  async problems() {
    useSettings.getState().set({ bottomOpen: true });
    app().set({ bottomTab: "problems", sideTab: "problems" });
    await sleep(200);
  },
  async "fix-run"() {
    if (!tourTabId) return;
    setDoc(tourTabId, SAMPLES[app().mode === "circ" || app().mode === "sql" ? "c" : app().mode].fixed);
    await sleep(300);
    app().set({ bottomTab: "terminal" });
    await runActive();
    await waitFor(() => app().profile != null || app().build.status === "fail", 15000);
  },
  async terminal() {
    useSettings.getState().set({ bottomOpen: true });
    app().set({ bottomTab: "terminal" });
    await sleep(150);
  },
  async breakpoint() {
    if (!tourTabId) return;
    const have = app().breakpoints[tourTabId] ?? [];
    const line = SAMPLES[app().mode === "circ" || app().mode === "sql" ? "c" : app().mode].bpLine;
    if (!have.includes(line)) toggleBreakpoint(tourTabId, null, line);
    await sleep(200);
  },
  async debug() {
    useSettings.getState().set({ bottomOpen: true });
    const line = SAMPLES[app().mode === "circ" || app().mode === "sql" ? "c" : app().mode].bpLine;
    await startDebug();
    // para primeiro no main; segue até o breakpoint do exemplo
    if (await waitFor(() => app().debug.status === "paused", 12000)) {
      if (app().debug.line !== line) {
        await dbgContinue();
        await waitFor(() => app().debug.status === "paused" && app().debug.line === line, 8000);
      }
    }
    app().set({ bottomTab: "debug" });
    await sleep(500);
  },
  async navigator() {
    // o depurador já cumpriu seu papel: para antes de mostrar o resto
    if (app().debug.status !== "off") await stopDebug();
    useSettings.getState().set({ sidebar: true });
    app().set({ sideTab: "files" });
    await sleep(150);
  },
  async trails() {
    useSettings.getState().set({ sidebar: true });
    app().set({ sideTab: "missions" });
    await sleep(150);
  },
  async panels() {
    app().set({ sideTab: "files" });
    useSettings.getState().set({ inspector: true });
    await sleep(150);
  },
  async menus() {
    useSettings.getState().set({ inspector: false });
    await sleep(100);
  },
  async restore() {
    await sleep(0);
  },
};

/** Vai para o passo `i`, fazendo antes a ação dele. */
export async function goStep(i: number): Promise<void> {
  const my = ++seq;
  const idx = Math.max(0, Math.min(STEPS.length - 1, i));
  const step = STEPS[idx];
  if (!step || !app().tour) return;
  app().set({ tour: { step: idx, busy: !!step.action && step.action !== "restore" } });
  try {
    if (step.action && step.action !== "restore") await ACTIONS[step.action]();
  } catch {
    /* uma ação que falha não derruba o tour: o passo só aparece sem a demonstração */
  }
  if (my === seq && app().tour) app().set({ tour: { step: idx, busy: false } });
}

export const tourActiveTab = () => activeTab(app());
