// Roteiro de cenas para o trailer do site. Só entra no build de autoteste (VITE_SELFTEST=1) e só roda
// quando a pasta de BUTURE_SELFTEST tem um arquivo "trailer". Cada cena grava `scene-NNNN-nome` e espera
// `ack-NNNN-nome`: o script de captura (sitecbuture/trailer/capture.sh) tira o print da janela nesse intervalo.
import { invoke } from "@tauri-apps/api/core";
import { dbgContinue, dbgNext, debugStop, toggleBreakpoint } from "@/debug/session";
import { applyTheme } from "@/lib/theme";
import {
  build, generateAsmView, newTab, openItem, runActive, scheduleLiveCheck, setDoc, setMode, startDebug, stopDebug, testItem,
} from "@/store/actions";
import { activeTab, helloTab, useApp } from "@/store/app";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";
import { getEditorView } from "@/editor/viewRef";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runTrailer(dir: string): Promise<void> {
  void dir;
  const app = () => useApp.getState();
  const setS = (p: Partial<ReturnType<typeof useSettings.getState>>) => useSettings.getState().set(p);
  let n = 0;
  const waitFor = async (pred: () => boolean, ms = 10000): Promise<boolean> => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (pred()) return true;
      await sleep(40);
    }
    return pred();
  };
  /** Pede um print ao script de captura e espera a confirmação. */
  const shot = async (name: string, settle = 500): Promise<void> => {
    await sleep(settle);
    // avisos flutuantes (toasts) não entram no trailer
    if (app().toasts.length) {
      app().set({ toasts: [] });
      await sleep(120);
    }
    const id = `${String(++n).padStart(4, "0")}-${name}`;
    await invoke("selftest_write", { name: `scene-${id}`, content: "1" });
    const t0 = Date.now();
    while (Date.now() - t0 < 20000) {
      if (await invoke<boolean>("selftest_exists", { name: `ack-${id}` })) return;
      await sleep(60);
    }
  };
  const theme = async (mode: "light" | "dark") => {
    setS({ mode });
    applyTheme();
    await sleep(250);
  };
  const resetUi = () =>
    app().set({ welcomeOpen: false, quickOpen: false, settingsOpen: false, aboutOpen: false, readId: null, learnRun: null, sideTab: "files", navFilter: "" });

  // trailer em inglês: o app, o código de exemplo e os comentários ficam em inglês
  const en = await invoke<boolean>("selftest_exists", { name: "lang-en" });
  const L = (pt: string, e: string): string => (en ? e : pt);
  try {
    setS({
      onboarded: true, sound: false, sidebar: true, inspector: false, bottomOpen: true, sidebarW: 250, bottomH: 250,
      lang: en ? "en" : "pt", keyScheme: "buture", minimap: true, reduceTransparency: false, fontSize: 15, showWelcome: false,
    });
    await theme("light");
    await waitFor(() => app().toolchain !== undefined);
    // começa limpo: uma aba, sem recentes nem progresso de testes anteriores
    const first = helloTab("c");
    app().set({ tabs: [first], activeId: first.id, recent: [], breakpoints: {}, project: null, mode: "c" });
    useProgress.getState().reset();
    resetUi();
    setMode("c");

    // 1) C: digitando, erro explicado na própria linha, corrigido e rodando
    const fn = L("soma", "add");
    const head = `#include <stdio.h>\n\nint ${fn}(int a, int b) {\n    return a + b;\n}\n\nint main(void) {\n    int total = ${fn}(20, 22);\n    `;
    const line = `printf("${L("Resultado", "Result")}: %d\\n", total)`;
    const tail = "\n    return 0;\n}\n";
    const t = newTab(head + tail, `${fn}.c`, undefined, "c");
    app().set({ bottomTab: "terminal" });
    await sleep(600);
    const view = getEditorView();
    let pos = head.length;
    view?.focus();
    for (let i = 0; i < line.length; i++) {
      view?.dispatch({ changes: { from: pos, insert: line[i] ?? "" }, selection: { anchor: pos + 1 }, userEvent: "input.type" });
      pos++;
      if (i % 2 === 1 || i === line.length - 1) await shot("c-digita", 40);
    }
    scheduleLiveCheck();
    await waitFor(() => (app().live?.diags.length ?? 0) > 0, 6000);
    app().set({ bottomTab: "problems" });
    await shot("c-erro", 700);
    view?.dispatch({ changes: { from: pos, insert: ";" }, selection: { anchor: pos + 1 } });
    await sleep(300);
    app().set({ bottomTab: "terminal" });
    await runActive();
    await waitFor(() => app().profile != null, 15000);
    await shot("c-roda", 700);

    // 2) depurador de C: breakpoint, variáveis e mapa de memória
    const [gr, sm, bg] = en ? ["grades", "sum", "best"] : ["notas", "soma", "maior"];
    const dbgCode = `#include <stdio.h>\n\nint main(void) {\n    int ${gr}[4] = {7, 9, 6, 10};\n    int ${sm} = 0;\n    int *${bg} = &${gr}[0];\n    for (int i = 0; i < 4; i++) {\n        ${sm} += ${gr}[i];\n        if (${gr}[i] > *${bg}) ${bg} = &${gr}[i];\n    }\n    printf("${L("media %d, maior %d", "average %d, largest %d")}\\n", ${sm} / 4, *${bg});\n    return 0;\n}\n`;
    const dt = newTab(dbgCode, `${gr}.c`, undefined, "c");
    setS({ bottomH: 330 });
    toggleBreakpoint(dt.id, null, 11);
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 15000);
    await dbgContinue();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === 11, 10000);
    await waitFor(() => app().debug.vars.length >= 3, 5000);
    app().set({ bottomTab: "debug" });
    await shot("c-depura", 900);
    await stopDebug();
    toggleBreakpoint(dt.id, null, 11);
    await sleep(300);

    // 3) modo Assembly no escuro: registradores, flags e o salto previsto
    setMode("asm");
    await theme("dark");
    const asm = [
      L("# Soma dois números e compara com 12.", "# Add two numbers and compare with 12."),
      "    .globl main",
      "    .text",
      "main:",
      "    mov rax, 5",
      "    mov rbx, 7",
      "    add rax, rbx            # rax = 12",
      L("    cmp rax, 12             # liga ZF se for igual", "    cmp rax, 12             # sets ZF if equal"),
      `    je .${L("igual", "equal")}`,
      "    xor eax, eax",
      "    ret",
      `.${L("igual", "equal")}:`,
      "    mov rdi, rax",
      "    call print_int",
      "    call print_nl",
      "    xor eax, eax",
      "    ret",
      "",
    ].join("\n");
    const at = newTab(asm, L("compara.s", "compare.s"), undefined, "asm");
    toggleBreakpoint(at.id, null, 7);
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 15000);
    await dbgContinue();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === 7, 10000);
    await waitFor(() => app().asmDbg.regs.rax === "5", 4000);
    app().set({ bottomTab: "debug" });
    await shot("asm-1", 800);
    await dbgNext();
    await waitFor(() => app().debug.line === 8 && app().asmDbg.regs.rax === "c", 6000);
    await shot("asm-2", 700);
    await dbgNext();
    await waitFor(() => app().debug.line === 9 && /^je\b/.test(app().asmDbg.insn ?? ""), 6000);
    await shot("asm-3", 700);
    await stopDebug();
    await debugStop();
    toggleBreakpoint(at.id, null, 7);

    // 4) C → Assembly gerado pelo GCC
    setMode("c");
    await theme("light");
    const sq = L("quadrado", "square");
    const ct = newTab(`#include <stdio.h>\n\nint ${sq}(int x) {\n    return x * x;\n}\n\nint main(void) {\n    printf("%d\\n", ${sq}(7));\n    return 0;\n}\n`, `${sq}.c`, undefined, "c");
    void ct;
    setS({ bottomH: 420 });
    await generateAsmView(0);
    await waitFor(() => (app().asmView?.entries.length ?? 0) > 0, 8000);
    await shot("c-asm", 800);

    // 5) trilhas: exercício passando
    setS({ bottomH: 250 });
    app().set({ bottomTab: "terminal" });
    app().set({ sideTab: "missions" });
    openItem("a-trocar");
    setDoc(activeTab(app()).id, "#include <stdio.h>\n\nvoid trocar(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n");
    await sleep(200);
    await testItem();
    await waitFor(() => app().learnRun?.status === "done", 20000);
    await shot("trilha", 900);

    // 6) visão geral no escuro com o inspetor (ajuda rápida)
    resetUi();
    app().set({ toasts: [] });
    await theme("dark");
    newTab(head.replace("    ", "    ") + line + ";" + tail, "main.c", undefined, "c");
    await build();
    setS({ inspector: true });
    app().set({ cursor: { line: 9, col: 7 }, sideTab: "files", bottomTab: "terminal" });
    await shot("visao-escura", 900);
    setS({ inspector: false });

    // 7) primeiros passos
    await theme("light");
    setS({ onboarded: false });
    await shot("onboarding", 900);
    setS({ onboarded: true });

    void t;
    void build;
  } catch (e) {
    await invoke("selftest_write", { name: "trailer-error.txt", content: String(e instanceof Error ? e.stack : e) });
  }
  await invoke("selftest_write", { name: "result.txt", content: `trailer: ${n} cenas` });
  await invoke("selftest_exit");
}
