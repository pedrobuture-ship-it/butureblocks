// Roteiro de cenas para o trailer do site. Só entra no build de autoteste (VITE_SELFTEST=1) e só roda
// quando a pasta de BUTURE_SELFTEST tem um arquivo "trailer". Cada cena grava `scene-NNNN-nome` e espera
// `ack-NNNN-nome`: o script de captura (sitecbuture/trailer/capture.sh) tira o print da janela nesse intervalo.
import { invoke } from "@tauri-apps/api/core";
import { dbgContinue, dbgNext, debugStop, toggleBreakpoint } from "@/debug/session";
import { applyTheme } from "@/lib/theme";
import {
  build, generateAsmView, newTab, openItem, runActive, scheduleLiveCheck, setDoc, setMode, showGeneratedC, startDebug, stopDebug, testItem,
} from "@/store/actions";
import { astable555 } from "@/circ/content/topo";
import { getItem } from "@/learn/tracks";
import { PY_SOLUTIONS } from "@/learn/py/solutions";
import { bookOf } from "@/library/books";
import { useLibrary } from "@/library/state";
import { ensureDb, runSql } from "@/sql/actions";
import { useSql } from "@/sql/store";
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

    // 6) Python que vira C
    resetUi();
    setMode("py");
    const fib = L("# Fibonacci recursivo\n", "# Recursive Fibonacci\n") + "def fib(n: int) -> int:\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\n\nfor i in range(10):\n    print(i, fib(i))\n";
    newTab(fib, "fib.py", undefined, "py");
    setS({ bottomH: 360 });
    await sleep(400);
    showGeneratedC();
    await shot("py", 1200);

    // 7) IA e Machine Learning: descida do gradiente passando nos testes
    setS({ bottomH: 250 });
    app().set({ sideTab: "missions", bottomTab: "terminal" });
    openItem("py-m-gd-linear");
    await sleep(300);
    setDoc(activeTab(app()).id, PY_SOLUTIONS["py-m-gd-linear"] ?? "");
    await sleep(200);
    await testItem();
    await waitFor(() => app().learnRun?.status === "done", 30000);
    await shot("ia", 900);

    // 8) Circuitos: 555 na bancada com o osciloscópio
    resetUi();
    localStorage.setItem("buture.circ.split", "0.3");
    setMode("circ");
    await theme("dark");
    const cir = `${astable555({ vcc: "5", r1: "1k", r2: "10k", c: "100n" })}OSC SCOPE 30,2 r0 tstop=6m step=4u\n@out 30,3\n@thr 30,5\n`;
    const ct2 = newTab(cir, L("pisca555.cir", "blinker555.cir"), undefined, "circ");
    localStorage.setItem(
      `buture.circ.notes.tab-${ct2.id}`,
      JSON.stringify({
        text: L(
          "f = 1,44 / ((R1 + 2·R2) · C)\nf = 1,44 / ((1k + 20k) · 100n)\nf = 686 Hz\n\nT = 1 / f = 1,46 ms",
          "f = 1.44 / ((R1 + 2·R2) · C)\nf = 1.44 / ((1k + 20k) · 100n)\nf = 686 Hz\n\nT = 1 / f = 1.46 ms",
        ),
        ink: [],
      }),
    );
    // o caderno lê a anotação ao montar: troca de aba e volta
    app().set({ activeId: app().tabs[0]?.id ?? ct2.id });
    await sleep(200);
    app().set({ activeId: ct2.id });
    await sleep(900);
    const scopeBtn = [...document.querySelectorAll<HTMLButtonElement>("[role=tab]")].find((b) => /Osciloscópio|Oscilloscope/.test(b.textContent ?? ""));
    scopeBtn?.click();
    await sleep(1500);
    await shot("circ", 900);
    localStorage.removeItem("buture.circ.split");

    // 9) SQL: PostgreSQL dentro do app
    resetUi();
    setMode("sql");
    await theme("light");
    const q = L(
      "-- Quem mais comprou na loja?\nselect c.nome, count(distinct p.id) as pedidos,\n       sum(i.quantidade * i.preco_unit) as gasto\nfrom clientes c\njoin pedidos p on p.cliente_id = c.id\njoin itens i on i.pedido_id = p.id\ngroup by c.nome\norder by gasto desc\nlimit 8;\n",
      "-- Who bought the most?\nselect c.nome, count(distinct p.id) as pedidos,\n       sum(i.quantidade * i.preco_unit) as gasto\nfrom clientes c\njoin pedidos p on p.cliente_id = c.id\njoin itens i on i.pedido_id = p.id\ngroup by c.nome\norder by gasto desc\nlimit 8;\n",
    );
    newTab(q, L("clientes.sql", "customers.sql"), undefined, "sql");
    await ensureDb("loja", true);
    await runSql("all");
    await waitFor(() => useSql.getState().results.length > 0 && !useSql.getState().busy, 10000);
    useSql.setState({ tab: "result" });
    await shot("sql", 900);
    useSql.setState({ tab: "er" });
    await shot("sql-diagrama", 1000);
    useSql.setState({ tab: "result" });

    // 10) SQL: simulador de transações (deadlock)
    app().set({ sideTab: "missions" });
    openItem("sgbd-7-t5");
    await sleep(600);
    for (let i = 0; i < 6; i++) {
      const next = document.querySelectorAll<HTMLButtonElement>(".btn.small.primary");
      next[0]?.click();
      await sleep(150);
    }
    await shot("sql-tx", 900);

    // 11) SQL: modelo conceitual (.mer) com o diagrama de Chen
    resetUi();
    setS({ sidebar: false });
    const mer = getItem("mod-10-modelo");
    const merText = mer?.kind === "sql" ? mer.solution : "";
    newTab(en ? merText.replace(/^entidade /gm, "entity ") : merText, L("clinica.mer", "clinic.mer"), undefined, "sql");
    await sleep(1200);
    await shot("sql-mer", 900);
    const crow = [...document.querySelectorAll<HTMLButtonElement>("button")].find((b) => /pé de galinha|crow/.test(b.textContent ?? ""));
    crow?.click();
    await shot("sql-der", 900);
    setS({ sidebar: true });

    // 12) Biblioteca
    resetUi();
    setMode("c");
    useLibrary.getState().toShelf();
    useLibrary.getState().show();
    await shot("biblioteca", 1400);
    useLibrary.getState().openBook("ciber", bookOf("ciber")?.track?.modules[2]?.items[0]?.id);
    await shot("biblioteca-livro", 1400);
    useLibrary.getState().hide();
    useLibrary.getState().toShelf();

    // 13) visão geral no escuro com o inspetor (ajuda rápida)
    resetUi();
    app().set({ toasts: [] });
    setMode("c");
    await theme("dark");
    newTab(head.replace("    ", "    ") + line + ";" + tail, "main.c", undefined, "c");
    await build();
    setS({ inspector: true });
    app().set({ cursor: { line: 9, col: 7 }, sideTab: "files", bottomTab: "terminal" });
    await shot("visao-escura", 900);
    setS({ inspector: false });

    // 14) primeiros passos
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
