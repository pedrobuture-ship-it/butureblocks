// Roteiro de autoteste do app real. Só entra no bundle com VITE_SELFTEST=1 e só roda em debug com BUTURE_SELFTEST=<pasta>.
import { invoke } from "@tauri-apps/api/core";
import { dbgContinue, dbgFinish, dbgNext, dbgStep, readMemory, setForceRemote, toggleBreakpoint } from "@/debug/session";
import { api } from "@/lib/api";
import { applyTheme } from "@/lib/theme";
import { TEMPLATES } from "@/lib/templates";
import { termCtl } from "@/terminal/controller";
import { completionStatus } from "@codemirror/autocomplete";
import { redo, undo } from "@codemirror/commands";
import { formatDocument } from "@/format/apply";
import { getEditorView } from "@/editor/viewRef";
import {
  build, closeTab, toggleTermFull, stopRun, generateAsmView, openGeneratedAsm, setMode, insertTemplate, openPath, saveTab, newTab, openItem, openProject, runActive, scheduleLiveCheck,
  sendTerminalInput, setDoc, startDebug, stopDebug, testItem, runLab, confirmLab, completeItem,
} from "@/store/actions";
import { activeTab, helloTab, useApp } from "@/store/app";
import { useProgress } from "@/store/progress";
import { useSettings } from "@/store/settings";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runSelftest(dir: string): Promise<void> {
  const log: string[] = [];
  let failures = 0;
  const app = () => useApp.getState();
  const write = (name: string, content: string) => invoke("selftest_write", { name, content });
  const check = (name: string, ok: boolean, extra = "") => {
    if (!ok) failures++;
    log.push(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
  };
  /** Só o modo SQL: confirma que o PostgreSQL (WebAssembly) liga e responde dentro do WebKitGTK, com o CSP do app. */
  const sqlOnly = async (): Promise<void> => {
    try {
      const { useSql } = await import("@/sql/store");
      const { ensureDb, runSql, checkSql, explainSql } = await import("@/sql/actions");
      const { getItem } = await import("@/learn/tracks");
      setMode("sql");
      newTab("select count(*) as n from clientes;\nselect nome from clientes order by nome limit 2;", "t.sql", undefined, "sql");
      const t0 = Date.now();
      const up = await ensureDb("loja", true);
      check("sql: o motor liga no app", up, `${Date.now() - t0} ms`);
      await runSql("all");
      const rs = useSql.getState().results;
      check("sql: executa consultas", rs.length === 2 && rs[0]?.rows[0]?.[0] === "18", JSON.stringify(rs[0]?.rows));
      check("sql: o painel de esquema lê o catálogo", (useSql.getState().schema?.tables.length ?? 0) >= 6);
      await explainSql(false);
      check("sql: EXPLAIN devolve o plano", !!(useSql.getState().plan as { Plan?: unknown } | null)?.Plan);
      openItem("sql-2-top");
      await sleep(300);
      setDoc(activeTab(app()).id, getItem("sql-2-top")?.kind === "sql" ? (getItem("sql-2-top") as { solution: string }).solution : "");
      await checkSql();
      check("sql: conferir aceita a solução", useSql.getState().grade?.ok === true, JSON.stringify(useSql.getState().grade));
      await scene("sql", 600);
    } catch (e) {
      failures++;
      log.push(`FAIL exceção: ${String(e)} ${e instanceof Error ? e.stack : ""}`);
    }
    log.push(failures === 0 ? "TUDO OK" : `${failures} FALHA(S)`);
    await write("result.txt", log.join("\n"));
    await invoke("selftest_exit");
  };
  const waitFor = async (pred: () => boolean, ms = 8000): Promise<boolean> => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      if (pred()) return true;
      await sleep(40);
    }
    return pred();
  };
  const scene = async (n: string, settle = 450) => {
    await sleep(settle);
    await write(`scene-${n}`, "1");
    await waitFor(() => false, 0);
    const t0 = Date.now();
    while (Date.now() - t0 < 15000) {
      if (await invoke<boolean>("selftest_exists", { name: `ack-${n}` })) return;
      await sleep(100);
    }
  };

  /** Digita no editor de verdade (transações "input.type") e mede tecla → próximo frame. */
  const typingBench = async (label: string, extraCss = ""): Promise<void> => {
    const style = document.createElement("style");
    style.textContent = extraCss;
    document.head.appendChild(style);
    const big = Array.from({ length: 45 }, (_, i) => (TEMPLATES[i % TEMPLATES.length]?.code("pt") ?? "").replace(/main/g, `main${i}`)).join("\n");
    newTab(big + "\nint main(void) {\n    \n}\n", "bench.c");
    await sleep(600);
    const view = getEditorView();
    if (!view) return void check(`bench ${label}: editor`, false);
    view.focus();
    let pos = view.state.doc.length - 3;
    view.dispatch({ selection: { anchor: pos } });
    // espera tarefas pendentes (render do React, efeitos) sem depender de rAF, que o WebKit atrasa com a janela em segundo plano
    const macrotask = () =>
      new Promise<void>((r) => {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => r();
        ch.port2.postMessage(0);
      });
    const text = "int contador = 0; for (int i = 0; i < 10; i++) { contador += i; } printf(\"%d\", contador); pri";
    const times: number[] = [];
    const parts = { d: [] as number[], m: [] as number[], l: [] as number[] };
    let storeUpdates = 0;
    const unsub = useApp.subscribe(() => void storeUpdates++);
    let popupSeen = 0;
    const idle: number[] = [];
    for (let k = 0; k < 20; k++) {
      const a = performance.now();
      await macrotask();
      await macrotask();
      idle.push(performance.now() - a);
      await sleep(30);
    }
    let k = 0;
    for (const ch of text) {
      k++;
      if (view.state.doc.length < pos) {
        log.push(`BENCH ${label}: doc trocado no meio da digitação (tecla ${k}, doc=${view.state.doc.length}, pos=${pos}, aba ativa=${activeTab(app()).name}, abas=${app().tabs.map((t) => t.name).join(",")})`);
        break;
      }
      const t0 = performance.now();
      view.dispatch({ changes: { from: pos, insert: ch }, selection: { anchor: pos + 1 }, userEvent: "input.type" });
      pos++;
      const t1 = performance.now();
      await macrotask();
      await macrotask();
      const t2 = performance.now();
      view.coordsAtPos(pos); // força layout
      const t3 = performance.now();
      times.push(t3 - t0);
      parts.d.push(t1 - t0);
      parts.m.push(t2 - t1);
      parts.l.push(t3 - t2);
      if (completionStatus(view.state) === "active") popupSeen++;
      await sleep(30); // ritmo de digitação rápida (~30 teclas/s)
    }
    unsub();
    await sleep(900); // deixa a checagem ao vivo rodar
    const med = (xs: number[]) => ([...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0).toFixed(1);
    const sorted = [...times].sort((a, b) => a - b);
    const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] ?? 0;
    log.push(`BENCH ${label}: ${times.length} teclas, linhas=${view.state.doc.lines}, p50=${q(0.5).toFixed(1)}ms p95=${q(0.95).toFixed(1)}ms max=${Math.max(...times).toFixed(1)}ms, popup aberto em ${popupSeen} teclas, updates do store=${storeUpdates}; mediana dispatch=${med(parts.d)} fila=${med(parts.m)} layout=${med(parts.l)}; fila OCIOSA (sem tecla)=${med(idle)}`);
    style.remove();
    check(`digitação fluida (${label}): p50 < 30 ms e p95 < 80 ms`, q(0.5) < 30 && q(0.95) < 80, `p50=${q(0.5).toFixed(1)} p95=${q(0.95).toFixed(1)}`);
    const benchId = activeTab(app()).id;
    const rest = app().tabs.filter((t) => t.id !== benchId);
    app().set({ tabs: rest, activeId: (rest[0] as { id: string }).id });
    await sleep(1500);
  };
  const term = () => termCtl().text();
  const lineOf = (code: string, needle: string) => code.split("\n").findIndex((l) => l.includes(needle)) + 1;

  if (await invoke<boolean>("selftest_exists", { name: "sqlonly" })) return sqlOnly();
  try {
    useSettings.getState().set({ lang: "pt", mode: "light", sound: false });
    applyTheme();
    useProgress.getState().reset();
    const first = helloTab();
    first.doc = TEMPLATES[0]?.code("pt") ?? "";
    app().set({ tabs: [first], activeId: first.id, mode: "c", project: null, breakpoints: {}, profile: null, diagnostics: [] });
    delete document.documentElement.dataset.mode;
    useSettings.getState().set({ sidebar: true, onboarded: true, sound: false });
    await waitFor(() => app().toolchain !== undefined);
    check("toolchain detectada", !!app().toolchain, app().toolchain?.version ?? "");
    check("gdb detectado", !!app().toolchain?.gdb, app().toolchain?.gdb ?? "");
    app().set({ sideTab: "files" });
    check("modo claro é o padrão", document.documentElement.dataset.theme === "light", document.documentElement.dataset.theme ?? "");
    check("nenhuma animação rodando (CSS)", document.getAnimations().length === 0, String(document.getAnimations().length));
    await scene("01-light-main");
    const brandBtn = document.querySelector<HTMLButtonElement>("button.brand");
    check("logo existe na barra do topo", !!brandBtn && !!brandBtn.querySelector("img.brand-mark"));
    check("barra lateral visível no início", useSettings.getState().sidebar && !!document.querySelector(".sidebar"));
    brandBtn?.click();
    await sleep(150);
    check("clicar no logo recolhe a barra lateral", !useSettings.getState().sidebar && !document.querySelector(".sidebar"));
    await scene("00-sidebar-collapsed");
    brandBtn?.click();
    await sleep(500);
    check("clicar de novo mostra a barra lateral", useSettings.getState().sidebar && !!document.querySelector(".sidebar"));
    check("ícones svg nos menus e botões", document.querySelectorAll(".menubar svg").length >= 5, String(document.querySelectorAll(".menubar svg").length));
    await typingBench("digitação em arquivo de 700 linhas");
    await typingBench("repetição");


    // ── formatador (clang-format em WASM, dentro do app real)
    {
      const keepTabs = app().tabs;
      const keepActive = app().activeId;
      const messy = '#include <stdio.h>\nint main( void ){\nint i,total=0;\nfor(i=0;i<10;i++){ total+=i; }\nprintf("%d\\n",total);\nreturn 0;}\n';
      const ft = newTab(messy, "fmt.c");
      await sleep(500);
      const view = getEditorView();
      if (!view) check("formatador: editor disponível", false);
      else {
        toggleBreakpoint(ft.id, null, lineOf(messy, 'printf("%d'));
        const t0 = performance.now();
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyF", key: "F", altKey: true, shiftKey: true, bubbles: true, cancelable: true }));
        const changed = await waitFor(() => view.state.doc.toString() !== messy, 20000);
        const firstMs = performance.now() - t0;
        const after = view.state.doc.toString();
        check("Shift+Alt+F formata (WASM carregou sob a CSP)", changed, `${firstMs.toFixed(0)} ms na 1ª vez`);
        check("estilo ButureBlocks aplicado", after.includes("int main(void) {") && after.includes("    int i, total = 0;") && after.includes("for (i = 0; i < 10; i++) {"), JSON.stringify(after.slice(0, 120)));
        const moved = lineOf(after, 'printf("%d');
        check("breakpoint acompanhou a linha ao formatar", app().breakpoints[ft.id]?.length === 1 && app().breakpoints[ft.id]?.[0] === moved && moved !== lineOf(messy, 'printf("%d'), `bp=${JSON.stringify(app().breakpoints[ft.id])} linha agora=${moved}`);
        await scene("14-formatado", 300);
        undo(view);
        check("Ctrl+Z desfaz tudo de uma vez", view.state.doc.toString() === messy);
        check("breakpoint volta junto com o desfazer", app().breakpoints[ft.id]?.[0] === lineOf(messy, 'printf("%d'), JSON.stringify(app().breakpoints[ft.id]));
        redo(view);
        const t1 = performance.now();
        check("formatar de novo não muda nada", (await formatDocument(true)) === "same");
        log.push(`FORMAT 2ª vez (já formatado): ${(performance.now() - t1).toFixed(0)} ms`);

        // só a seleção
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: messy } });
        const l4 = view.state.doc.line(4);
        view.dispatch({ selection: { anchor: l4.from, head: l4.to } });
        await formatDocument(true);
        const part = view.state.doc.toString();
        check("formatar seleção mexe só nela", part.includes("int i,total=0;") && part.includes("for (i = 0; i < 10; i++) {"), JSON.stringify(part.slice(40, 140)));

        // estilo Allman
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: messy }, selection: { anchor: 0 } });
        useSettings.getState().set({ formatStyle: "allman" });
        await formatDocument(true);
        check("estilo Allman", view.state.doc.toString().includes("int main(void)\n{"));
        useSettings.getState().set({ formatStyle: "buture" });

        // arquivo grande: tempo
        const big = Array.from({ length: 45 }, (_, i) => (TEMPLATES[i % TEMPLATES.length]?.code("pt") ?? "").replace(/^ +/gm, "").replace(/main/g, `main${i}`)).join("\n");
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: big }, selection: { anchor: 0 } });
        const t2 = performance.now();
        await formatDocument(true);
        const bigMs = performance.now() - t2;
        log.push(`FORMAT arquivo de ${view.state.doc.lines} linhas: ${bigMs.toFixed(0)} ms (inclui diff e edição)`);
        check("formatar 700 linhas em < 400 ms", bigMs < 400, `${bigMs.toFixed(0)} ms`);
      }

      // formatar ao salvar (grava o arquivo já arrumado)
      const savePath = `${dir}/fmt/save.c`;
      await api.writeText(savePath, messy);
      await openPath(savePath);
      const st = app().tabs.find((x) => x.path === savePath);
      if (st) {
        useSettings.getState().set({ formatOnSave: true });
        await saveTab(st.id);
        const onDisk = await api.readText(savePath);
        useSettings.getState().set({ formatOnSave: false });
        check("formatar ao salvar grava o arquivo formatado", onDisk.includes("int main(void) {") && onDisk.includes("    int i, total = 0;"), JSON.stringify(onDisk.slice(0, 80)));
        check("sem formatar ao salvar, o arquivo fica como está", (await (async () => { await api.writeText(savePath, messy); app().updateTab(st.id, { doc: messy, saved: messy }); await saveTab(st.id); return api.readText(savePath); })()) === messy);
      } else check("abriu arquivo para salvar", false);

      // .clang-format ao lado do arquivo vence o estilo escolhido
      const cfgDir = `${dir}/fmtcfg`;
      await api.writeText(`${cfgDir}/.clang-format`, "BasedOnStyle: LLVM\nIndentWidth: 2\n");
      await api.writeText(`${cfgDir}/main.c`, messy);
      await openPath(`${cfgDir}/main.c`);
      await sleep(400);
      await formatDocument(true);
      const cv = getEditorView();
      check(".clang-format do projeto vence", !!cv && cv.state.doc.toString().includes("\n  int i = 0, total = 0;") === false && cv.state.doc.toString().includes("\n  int i, total = 0;"), JSON.stringify(cv?.state.doc.toString().slice(40, 110)));

      app().set({ tabs: keepTabs, activeId: keepActive, breakpoints: {}, project: null });
      await sleep(300);
    }

    // 1) compilar + executar Hello World
    await build();
    check("build ok (hello)", app().build.status === "ok", `${app().build.ms}ms; aba=${activeTab(app()).name} abas=${app().tabs.map((t) => t.name).join(",")}; doc=${JSON.stringify(activeTab(app()).doc.slice(0, 60))}; erro=${JSON.stringify(app().rawOutput.slice(0, 200))}`);
    check("sem animação após compilar", document.getAnimations().length === 0);
    await scene("02-light-built", 250);
    await runActive();
    await waitFor(() => app().profile != null);
    check("programa terminou com 0", app().profile?.exitCode === 0, JSON.stringify(app().profile));
    check("terminal mostra a saída", await waitFor(() => term().includes("Olá, mundo!")), JSON.stringify(term().slice(0, 80)));
    app().set({ bottomTab: "profile" });
    await scene("03-light-profile");

    // 2) erro de compilação traduzido
    const hello = activeTab(app());
    setDoc(hello.id, hello.doc.replace('mundo!\\n");', 'mundo!\\n")'));
    await sleep(100);
    await build();
    const d0 = app().diagnostics[0];
    check("build falha", app().build.status === "fail");
    check("erro traduzido (pt)", !!d0?.friendly?.title.includes("Faltou um `;`"), d0?.friendly?.title ?? "sem friendly");
    await scene("04-light-error", 300);
    await waitFor(() => (app().live?.diags.length ?? 0) > 0, 4000);
    check("checagem ao vivo achou o erro", (app().live?.diags.length ?? 0) > 0);
    useSettings.getState().set({ lang: "en" });
    await build();
    check("erro traduzido (en)", !!app().diagnostics[0]?.friendly?.title.includes("Missing"), app().diagnostics[0]?.friendly?.title ?? "");
    useSettings.getState().set({ lang: "pt" });

    // 3) programa interativo (scanf)
    insertTemplate("io");
    await runActive();
    await waitFor(() => term().includes("nome"));
    await sendTerminalInput("Ana\n");
    await waitFor(() => term().includes("anos"));
    await sendTerminalInput("30\n");
    await waitFor(() => term().includes("terá 40"));
    check("scanf interativo no PTY", term().includes("Ana") && term().includes("terá 40"), JSON.stringify(term().slice(-120)));
    app().set({ bottomTab: "terminal" });
    await scene("05-light-terminal");

    // 4) exercício com solução correta
    app().set({ sideTab: "missions" });
    openItem("m02-double");
    const mt = activeTab(app());
    setDoc(mt.id, '#include <stdio.h>\nint main(void){int n; scanf("%d",&n); printf("%d\\n", n*2); return 0;}\n');
    await sleep(100);
    const xp0 = useProgress.getState().xp();
    await testItem();
    check("exercício m02 passou", app().learnRun?.passed === true, JSON.stringify(app().learnRun?.results.map((r) => r.ok)));
    check("XP aumentou", useProgress.getState().xp() > xp0);
    await scene("06-light-mission", 600);

    // 5) exercício com solução errada
    setDoc(mt.id, '#include <stdio.h>\nint main(void){int n; scanf("%d",&n); printf("%d\\n", n+2); return 0;}\n');
    await sleep(100);
    await testItem();
    check("exercício errado reprova", app().learnRun?.passed === false && app().learnRun?.results.some((r) => !r.ok) === true);

    // 5b) trilhas: aula, quiz, função com harness, vazamento, arquivo, desempenho e laboratório
    openItem("a-l-programa");
    await sleep(300);
    check("aula abre em tela cheia", app().readId === "a-l-programa" && !!document.querySelector(".learn.full .md h4"));
    check("aula tem exemplo C com botão", !!document.querySelector(".mdcode .btn"));
    await scene("06b-lesson", 400);
    openItem("a-q-decisoes");
    await sleep(300);
    check("quiz aparece com perguntas", document.querySelectorAll(".qcard").length === 5);
    app().set({ readId: null });

    const solve = async (id: string, code: string): Promise<boolean> => {
      openItem(id);
      const t = activeTab(app());
      setDoc(t.id, code);
      await sleep(80);
      await testItem();
      return app().learnRun?.passed === true;
    };
    check("função com harness (a-trocar)", await solve("a-trocar", "#include <stdio.h>\nvoid trocar(int *a, int *b){int t=*a;*a=*b;*b=t;}\n"));
    await scene("06c-exercise-split", 500);
    const leaky = '#include <stdio.h>\n#include <stdlib.h>\nint main(void){int n;scanf("%d",&n);int*v=malloc(n*sizeof(int));long s=0;for(int i=0;i<n;i++){scanf("%d",&v[i]);s+=v[i];}printf("%ld\\n",s);return 0;}\n';
    check("vazamento é acusado", !(await solve("a-vetor-dinamico", leaky)) && (app().learnRun?.results[0]?.got ?? "").includes("VAZAMENTO"));
    check("sem vazamento passa", await solve("a-vetor-dinamico", leaky.replace("return 0;", "free(v);return 0;")));
    check(
      "exercício com arquivos",
      await solve("a-arquivo-contar", '#include <stdio.h>\n#include <string.h>\nint main(void){FILE*f=fopen("entrada.txt","r");FILE*o=fopen("saida.txt","w");char l[256];int ln=0,w=0;while(fgets(l,sizeof l,f)){ln++;for(char*t=strtok(l," \\t\\r\\n");t;t=strtok(NULL," \\t\\r\\n"))w++;}fprintf(o,"LINHAS: %d\\nPALAVRAS: %d\\n",ln,w);fclose(f);fclose(o);return 0;}\n')
    );
    const t0p = Date.now();
    check(
      "desempenho: solução eficiente passa dentro do limite",
      await solve("an-potencia", '#include <stdio.h>\nint main(void){long long a,b,m;scanf("%lld %lld %lld",&a,&b,&m);long long r=1%m;a%=m;while(b>0){if(b&1)r=r*a%m;a=a*a%m;b>>=1;}printf("%lld\\n",r);return 0;}\n'),
      `${Date.now() - t0p} ms`
    );
    check(
      "desempenho: solução lenta estoura o tempo",
      !(await solve("an-potencia", '#include <stdio.h>\nint main(void){long long a,b,m;scanf("%lld %lld %lld",&a,&b,&m);long long r=1%m;for(long long i=0;i<b;i++)r=r*(a%m)%m;printf("%lld\\n",r);return 0;}\n')) &&
        app().learnRun?.results.some((r) => r.timedOut) === true
    );
    // laboratório: código instrumentado → pontos, gráfico e confirmação
    openItem("an-lab-selecao");
    setDoc(activeTab(app()).id, '#include <stdio.h>\nint main(void){int n;scanf("%d",&n);long ops=0;for(int i=0;i<n-1;i++){for(int j=i+1;j<n;j++){ops++;}}printf("%ld\\n",ops);return 0;}\n');
    await sleep(80);
    await runLab();
    const lp = app().learnRun?.points ?? [];
    check("laboratório mediu todos os tamanhos", lp.length === 6 && !app().learnRun?.error, JSON.stringify(lp.map((p) => p.ops)));
    await sleep(300);
    check("gráfico desenhado", !!document.querySelector("svg.chart .cline"));
    await scene("06d-lab", 500);
    check("classificação errada é recusada", confirmLab("O(n)") === "choice");
    check("classificação certa conclui o laboratório", confirmLab("O(n²)") === "ok" && useProgress.getState().completed.includes("an-lab-selecao"));
    app().set({ learnRun: null });

    // 6) depurador: breakpoint, variáveis, passo, continuar
    app().set({ sideTab: "files" });
    insertTemplate("loops");
    const lt = activeTab(app());
    const bpLine = lineOf(lt.doc, 'printf("while');
    toggleBreakpoint(lt.id, null, bpLine);
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 12000);
    check("depurador parou no main/breakpoint", app().debug.status === "paused", `${app().debug.status} L${app().debug.line} ${app().debug.message ?? ""}`);
    await dbgContinue();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === bpLine, 8000);
    await sleep(500);
    const nVar = app().debug.vars.find((v) => v.name === "n");
    check("breakpoint na linha do while", app().debug.line === bpLine, `L${app().debug.line} esperado L${bpLine}`);
    check("variável n = 3", nVar?.value === "3", JSON.stringify(app().debug.vars));
    check("pilha tem main", app().debug.stack.some((f) => f.func === "main"));
    await scene("07-light-debug");
    await dbgNext();
    await waitFor(() => app().debug.status === "paused" && app().debug.line !== bpLine, 6000);
    check("next avança uma linha", app().debug.line === bpLine + 1, `L${app().debug.line}`);
    toggleBreakpoint(lt.id, null, bpLine);
    await sleep(300);
    await dbgContinue();
    await waitFor(() => app().debug.status === "exited", 8000);
    check("programa depurado termina", app().debug.status === "exited", app().debug.message ?? "");
    check("saída do programa depurado no terminal", term().includes("while: 3") && term().includes("for: 5"), JSON.stringify(term().slice(0, 100)));
    await stopDebug();
    check("depuração encerrada", app().debug.status === "off");

    // 6b) o mesmo pelo gdbserver (é o caminho do Windows: o programa roda no terminal do app, sem janela de console)
    {
      setForceRemote(true);
      toggleBreakpoint(lt.id, null, bpLine);
      await startDebug();
      await waitFor(() => app().debug.status === "paused", 15000);
      check("gdbserver: depurador para no main", app().debug.status === "paused" && app().debug.line != null, `${app().debug.status} L${app().debug.line} ${app().debug.message ?? ""}`);
      await dbgContinue();
      await waitFor(() => app().debug.status === "paused" && app().debug.line === bpLine, 8000);
      await sleep(400);
      check("gdbserver: breakpoint e variável n = 3", app().debug.line === bpLine && app().debug.vars.find((v) => v.name === "n")?.value === "3", `L${app().debug.line} ${JSON.stringify(app().debug.vars)}`);
      await dbgNext();
      await waitFor(() => app().debug.status === "paused" && app().debug.line !== bpLine, 6000);
      check("gdbserver: next avança uma linha", app().debug.line === bpLine + 1, `L${app().debug.line}`);
      toggleBreakpoint(lt.id, null, bpLine);
      await sleep(300);
      await dbgContinue();
      await waitFor(() => app().debug.status === "exited", 8000);
      check("gdbserver: programa termina", app().debug.status === "exited", app().debug.message ?? "");
      check("gdbserver: a saída aparece no terminal do app", term().includes("while: 3") && term().includes("for: 5"), JSON.stringify(term().replace(/\n+/g, "|").slice(0, 300)));
      check("gdbserver: o terminal não mostra a abertura do gdbserver", !term().includes("Listening on port"), JSON.stringify(term().slice(0, 100)));
      await stopDebug();
      check("gdbserver: depuração encerrada", app().debug.status === "off" && app().sessionId === null);
      setForceRemote(false);
      toggleBreakpoint(lt.id, null, bpLine);
      toggleBreakpoint(lt.id, null, bpLine);
    }

    // 7) mapa de memória (ponteiro -> variável)
    insertTemplate("pointers");
    const pt = activeTab(app());
    toggleBreakpoint(pt.id, null, lineOf(pt.doc, "dobra(&n)"));
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 12000);
    await dbgContinue();
    await waitFor(() => app().debug.status === "paused" && app().debug.vars.some((v) => v.name === "p"), 8000);
    await sleep(600);
    const pv = app().debug.vars.find((v) => v.name === "p");
    const nv = app().debug.vars.find((v) => v.name === "n");
    check("endereços das variáveis", !!nv?.addr && !!pv?.addr, JSON.stringify(app().debug.vars));
    check("ponteiro aponta para n", !!nv?.addr && !!pv?.value && nv.addr.includes(pv.value.replace(/^\(.*?\)\s*/, "").split(" ")[0] ?? "?"), `p=${pv?.value} &n=${nv?.addr}`);
    await scene("08-light-memory");
    await stopDebug();

    // 8) falha de segmentação
    const seg = newTab('#include <stdio.h>\nint main(void){\n    int *p = 0;\n    *p = 1;\n    printf("x\\n");\n    return 0;\n}\n', "segv.c");
    void seg;
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 12000);
    await dbgContinue();
    await waitFor(() => (app().debug.message ?? "").includes("SIGSEGV"), 8000);
    check("SIGSEGV explicado", (app().debug.message ?? "").includes("SIGSEGV"), app().debug.message ?? "");
    check("SIGSEGV na linha 4", app().debug.line === 4, `L${app().debug.line}`);
    await stopDebug();

    // 9) projeto com vários arquivos
    const proj = `${dir}/proj`;
    await api.writeText(`${proj}/main.c`, '#include <stdio.h>\n#include "util.h"\nint main(void){ printf("soma=%d\\n", soma(2,3)); return 0; }\n');
    await api.writeText(`${proj}/util.c`, '#include "util.h"\nint soma(int a, int b){ return a + b; }\n');
    await api.writeText(`${proj}/util.h`, "int soma(int a, int b);\n");
    await openProject(proj);
    await waitFor(() => activeTab(app()).name === "main.c");
    check("projeto listou 3 arquivos", app().project?.files.length === 3, JSON.stringify(app().project?.files.map((f) => f.name)));
    await runActive();
    await waitFor(() => app().profile != null);
    check("projeto multi-arquivo roda", app().profile?.exitCode === 0 && (await waitFor(() => term().includes("soma=5"))), JSON.stringify(term().slice(0, 60)));
    await scene("09-light-project");

    // 10) erro de linker traduzido
    await api.writeText(`${proj}/util.c`, '#include "util.h"\n');
    const ut = app().tabs.find((t) => t.name === "util.c");
    if (ut) app().updateTab(ut.id, { doc: '#include "util.h"\n' });
    await build();
    check("linker: undefined reference traduzido", app().diagnostics.some((d) => d.friendly?.title.includes("soma")), JSON.stringify(app().diagnostics.map((d) => d.message)));

    // 11) templates compilam
    for (const t of TEMPLATES) {
      newTab(t.code("pt"), `tpl-${t.id}.c`);
      // fora do projeto: aba solta
      app().set({ project: null });
      await build();
      check(`template ${t.id} compila`, app().build.status === "ok", app().rawOutput.slice(0, 200));
    }

    // 12) modo escuro e "sistema"
    useSettings.getState().set({ mode: "dark" });
    await sleep(200);
    check("modo escuro aplicado", document.documentElement.dataset.theme === "dark" && useSettings.getState().resolved === "dark");
    check("terminal segue o modo escuro", getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() === "#1f1f24");
    app().set({ bottomTab: "problems", sideTab: "missions" });
    await build();
    await scene("10-dark-main");
    app().set({ bottomTab: "terminal" });
    await runActive();
    await waitFor(() => app().profile != null);
    await scene("11-dark-terminal");
    app().set({ settingsOpen: true });
    await scene("12-dark-settings");
    app().set({ settingsOpen: false });
    useSettings.getState().set({ mode: "system" });
    await sleep(200);
    check("modo sistema resolve para claro/escuro", ["light", "dark"].includes(document.documentElement.dataset.theme ?? ""));
    useSettings.getState().set({ mode: "light" });
    await sleep(100);
    app().set({ settingsOpen: true });
    await scene("13-light-settings");
    app().set({ settingsOpen: false });
    check("nenhuma animação rodando (fim)", document.getAnimations().length === 0);

    // 9) modo Assembly (x86-64, sintaxe Intel)
    check("modo C é o padrão", app().mode === "c" && !!document.querySelector(".scheme > button"));
    const { ASM_TEMPLATES } = await import("@/asm/templates");
    (document.querySelector(".scheme > button") as HTMLButtonElement).click();
    await sleep(120);
    check("seletor de esquema lista C, Python e ASM", document.querySelectorAll(".scheme .dropdown button").length === 3 && document.querySelector(".scheme .dropdown button.cur")?.getAttribute("data-mode") === "c");
    (document.querySelector('.scheme .dropdown button[data-mode="asm"]') as HTMLButtonElement).click();
    await sleep(300);
    check("clicar em ASM troca o modo", app().mode === "asm" && document.documentElement.dataset.mode === "asm" && activeTab(app()).name === "main.s", `${app().mode} ${activeTab(app()).name}`);
    check("o nome da marca fica sempre ButureBlocks", document.querySelector(".brand-name")?.textContent === "ButureBlocks", document.querySelector(".brand-name")?.textContent ?? "");
    check("só as abas do modo aparecem", document.querySelectorAll(".tabbar .tab").length === 1);
    check("azul nos dois modos (como o Xcode)", getComputedStyle(document.documentElement).getPropertyValue("--brand-fill").trim() === "#007aff", getComputedStyle(document.documentElement).getPropertyValue("--brand-fill").trim());
    check("editor usa a linguagem asm", !!document.querySelector(".cm-line") && (getEditorView()?.state.doc.toString() ?? "").includes("print_str"));
    app().set({ bottomTab: "terminal" });
    await scene("20-asm-hello");
    await runActive();
    await waitFor(() => app().profile != null, 15000);
    check("asm: olá mundo compila e roda", app().build.status === "ok" && app().profile?.exitCode === 0, `${app().build.status} ${app().rawOutput.slice(0, 200)} ${JSON.stringify(app().profile)}`);
    check("asm: terminal mostra a saída", await waitFor(() => term().includes("Olá, mundo!")), JSON.stringify(term().slice(0, 80)));

    // todos os modelos montam e rodam
    for (const tp of ASM_TEMPLATES) {
      insertTemplate(tp.id);
      const out = await build();
      const run = out?.exe ? await api.runCaptured(out.exe, "7\n5\n", 5000) : null;
      check(`asm modelo ${tp.id} roda`, !!out?.ok && run?.code === 0 && (run?.stdout.trim().length ?? 0) > 0, `${app().rawOutput.slice(0, 160)} -> ${JSON.stringify(run?.stdout)}`);
      if (tp.id === "soma") check("asm: modelo soma lê 7 e 5 e imprime 12", !!run?.stdout.includes("12"), JSON.stringify(run?.stdout));
      if (tp.id === "recursao") check("asm: fatorial(5) = 120", !!run?.stdout.includes("120"), JSON.stringify(run?.stdout));
    }

    // erros traduzidos
    const bad = newTab("    .globl main\n    .text\nmain:\n    mvo rax, 1\n    mov [rbx], 1\n    ret # ok ; x\n", "ruim.s", undefined, "asm");
    await build();
    const ds = app().diagnostics;
    check("asm: erro de instrução tem linha 4", ds.some((d) => d.line === 4 && d.severity === "error"), JSON.stringify(ds.map((d) => [d.line, d.message])));
    check("asm: sugere mov", !!ds.find((d) => d.line === 4)?.friendly?.tip?.includes("mov"), JSON.stringify(ds.find((d) => d.line === 4)?.friendly));
    check("asm: tamanho ambíguo traduzido", !!ds.find((d) => d.line === 5)?.friendly?.tip?.includes("qword ptr"), JSON.stringify(ds.find((d) => d.line === 5)?.friendly));
    app().set({ bottomTab: "problems" });
    await scene("21-asm-errors");
    setDoc(bad.id, "    .text\nfoo:\n    ret\n");
    await build();
    check("asm: falta main é explicada", app().diagnostics.some((d) => d.friendly?.title.includes("main")), JSON.stringify(app().diagnostics.map((d) => d.friendly?.title ?? d.message)));
    setDoc(bad.id, "main:\n    mov rax, 1\n");
    useApp.getState().set({ live: null });
    scheduleLiveCheck();
    setDoc(bad.id, "main:\n    mov rax, 1 ; comentario\n");
    scheduleLiveCheck();
    await waitFor(() => (app().live?.diags.length ?? 0) > 0, 6000);
    check("asm: checagem ao vivo acha o ';'", !!app().live?.diags[0]?.friendly?.tip?.includes("#"), JSON.stringify(app().live?.diags[0]?.friendly));

    // formatador
    setDoc(bad.id, "    .globl main\n.text\nmain:\nmov rax,5 # cinco\n   add  rax,rbx\nret\n");
    await sleep(300);
    const fr = await formatDocument(true);
    check("asm: formatar alinha as instruções", fr === "changed" && (getEditorView()?.state.doc.toString() ?? "").includes("    mov     rax, 5"), JSON.stringify(getEditorView()?.state.doc.toString().slice(0, 100)));

    // depurador de instruções
    const dprog = [
      "    .globl main",
      "    .data",
      "vetor:  .quad 11, 22, 33",
      "    .text",
      "main:",
      "    mov rax, 5",
      "    mov rbx, 7",
      "    add rax, rbx",
      "    cmp rax, 12",
      "    je .igual",
      "    xor eax, eax",
      "    ret",
      ".igual:",
      "    push rax",
      "    mov rdi, rax",
      "    call print_int",
      "    pop rax",
      "    xor eax, eax",
      "    ret",
      "",
    ].join("\n");
    const dt = newTab(dprog, "dbg.s", undefined, "asm");
    toggleBreakpoint(dt.id, null, 8);
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 12000);
    check("asm: depurador para em main", app().debug.status === "paused" && app().debug.line === 6, `${app().debug.status} L${app().debug.line} ${app().debug.message ?? ""}`);
    await waitFor(() => Object.keys(app().asmDbg.regs).length > 5, 4000);
    check("asm: registradores chegaram", !!app().asmDbg.regs.rip && !!app().asmDbg.regs.rsp && !!app().asmDbg.regs.eflags, JSON.stringify(Object.keys(app().asmDbg.regs)));
    check("asm: instrução atual", /^mov\b/.test(app().asmDbg.insn ?? ""), app().asmDbg.insn ?? "null");
    await dbgContinue();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === 8, 6000);
    await waitFor(() => app().asmDbg.regs.rax === "5", 3000);
    check("asm: breakpoint na linha do add; rax=5, rbx=7", app().debug.line === 8 && app().asmDbg.regs.rax === "5" && app().asmDbg.regs.rbx === "7", `L${app().debug.line} rax=${app().asmDbg.regs.rax} rbx=${app().asmDbg.regs.rbx}`);
    await dbgNext();
    await waitFor(() => app().debug.line === 9, 6000);
    await waitFor(() => app().asmDbg.regs.rax === "c", 3000);
    check("asm: depois do add, rax = 12 e rax destacado", app().asmDbg.regs.rax === "c" && app().asmDbg.prev.rax === "5", `rax=${app().asmDbg.regs.rax} prev=${app().asmDbg.prev.rax}`);
    await dbgNext();
    await waitFor(() => app().debug.line === 10, 6000);
    await waitFor(() => /^je\b/.test(app().asmDbg.insn ?? ""), 3000);
    const flags = (await import("@/debug/regs")).flagsOf(app().asmDbg.regs);
    check("asm: depois do cmp, ZF = 1", flags?.ZF === true, JSON.stringify(flags));
    await sleep(300);
    app().set({ bottomTab: "debug" });
    await scene("22-asm-debug");
    check("asm: painel mostra a previsão do salto", !!document.querySelector(".jumpnote.taken"), document.querySelector(".jumpnote")?.textContent ?? "sem nota");
    check("asm: painel de registradores e flags desenhado", document.querySelectorAll(".regs tr").length === 17 && document.querySelectorAll(".flag").length === 6);
    await dbgNext();
    await waitFor(() => app().debug.line === 14, 6000);
    await dbgNext();
    await waitFor(() => app().debug.line === 15, 6000);
    await waitFor(() => app().asmDbg.stack[0]?.value === 12n, 4000);
    check("asm: push colocou 12 no topo da pilha", app().asmDbg.stack[0]?.value === 12n && app().asmDbg.stack[0]?.tags.includes("rsp") === true, JSON.stringify(app().asmDbg.stack.slice(0, 2).map((x) => [x.addr.toString(16), x.value.toString(), x.tags])));
    await readMemory("&vetor");
    await waitFor(() => !!app().asmDbg.mem?.data, 3000);
    const mb = app().asmDbg.mem?.data?.bytes ?? [];
    check("asm: memória de &vetor tem 11, 22, 33", mb[0] === 11 && mb[8] === 22 && mb[16] === 33, JSON.stringify(mb.slice(0, 24)));
    // entra na rotina da biblioteca (sem linha de código) e volta
    await dbgNext();
    await waitFor(() => app().debug.line === 16, 6000);
    await dbgStep();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === null, 6000);
    check("asm: stepi entra em print_int (sem linha de código)", app().debug.line === null && app().debug.stack[0]?.func === "print_int", JSON.stringify(app().debug.stack[0]));
    await dbgFinish();
    await waitFor(() => app().debug.status === "paused" && app().debug.line === 17, 8000);
    check("asm: sair da rotina volta à linha seguinte do call", app().debug.line === 17, `L${app().debug.line} ${app().debug.status}`);
    await dbgContinue();
    await waitFor(() => app().debug.status === "exited", 8000);
    check("asm: saída 12 apareceu no terminal", term().includes("12"), JSON.stringify(term().slice(0, 60)));
    await stopDebug();

    // falha em tempo de execução vira dica
    const crash = newTab("    .globl main\n    .text\nmain:\n    mov rax, 0\n    mov rbx, [rax]\n    ret\n", "crash.s", undefined, "asm");
    void crash;
    await startDebug();
    await waitFor(() => app().debug.status === "paused", 12000);
    await dbgContinue();
    await waitFor(() => (app().debug.message ?? "").includes("SIGSEGV"), 8000);
    await waitFor(() => !!app().asmDbg.hint, 4000);
    check("asm: SIGSEGV traduzido com dica", (app().debug.message ?? "").includes("SIGSEGV") && !!app().asmDbg.hint?.includes("memória"), `${app().debug.message} | ${app().asmDbg.hint}`);
    await stopDebug();

    // trilhas de assembly pelo app de verdade (inclui o harness em C compilado à parte)
    const { SOL: ASOL } = await import("@/learn/asm/solutions");
    const solveAsm = async (id: string, code: string): Promise<boolean> => {
      openItem(id);
      setDoc(activeTab(app()).id, code);
      await sleep(80);
      await testItem();
      await waitFor(() => app().learnRun?.status === "done", 25000);
      return app().learnRun?.passed === true;
    };
    const xpA = useProgress.getState().xp();
    check("asm: item abre como aba .s no modo ASM", (openItem("s1-p-soma"), app().mode === "asm" && activeTab(app()).name === "s1-p-soma.s" && activeTab(app()).learnId === "s1-p-soma"));
    check("asm: código inicial reprova", !(await solveAsm("s1-p-soma", activeTab(app()).doc)));
    check("asm: exercício de programa inteiro passa (s1-p-soma)", await solveAsm("s1-p-soma", ASOL["s1-p-soma"] ?? ""), JSON.stringify(app().learnRun?.results.map((r) => r.got)));
    check("asm: XP aumentou", useProgress.getState().xp() > xpA);
    check("asm: exercício de função com harness em C passa (s3-f-quadrado)", await solveAsm("s3-f-quadrado", ASOL["s3-f-quadrado"] ?? ""), `${app().rawOutput.slice(0, 200)} ${JSON.stringify(app().learnRun?.results.map((r) => r.got))}`);
    check(
      "asm: função que estraga rbx é reprovada com aviso",
      !(await solveAsm("s3-f-quadrado", "quadrado:\n    mov rbx, 5\n    mov rax, rdi\n    imul rax, rdi\n    ret\n")) && (app().learnRun?.results[0]?.got ?? "").includes("ERRO"),
      JSON.stringify(app().learnRun?.results[0]?.got),
    );
    check("asm: função recursiva passa (s3-f-fibonacci)", await solveAsm("s3-f-fibonacci", ASOL["s3-f-fibonacci"] ?? ""));
    check(
      "asm: desafio de tamanho reprova solução longa",
      !(await solveAsm("s4-f-minimo", "minimo:\n    mov rax, rdi\n    cmp rdi, rsi\n    jle .f\n    mov rax, rsi\n.f:\n    ret\n")) && (app().learnRun?.results[0]?.got ?? "").includes("instru"),
      JSON.stringify(app().learnRun?.results[0]),
    );
    check("asm: desafio de tamanho aceita a solução curta", await solveAsm("s4-f-minimo", ASOL["s4-f-minimo"] ?? ""));
    check("asm: SSE com double (s4-f-media)", await solveAsm("s4-f-media", ASOL["s4-f-media"] ?? ""), JSON.stringify(app().learnRun?.results.map((r) => r.got)));
    openItem("s1-l-regs");
    await sleep(300);
    check("asm: aula abre em tela cheia com exemplo ASM", !!document.querySelector(".learn.full .md") && !!document.querySelector(".mdcode .btn") || app().readId === "s1-l-regs", String(app().readId));
    openItem("s1-l-estrutura");
    await sleep(300);
    (document.querySelector(".mdcode .btn") as HTMLButtonElement | null)?.click();
    await sleep(300);
    check("asm: botão de exemplo abre aba .s", app().mode === "asm" && activeTab(app()).doc.includes("print_str"), activeTab(app()).name);
    app().set({ sideTab: "missions", readId: null });
    await sleep(300);
    check("asm: barra lateral mostra 4 trilhas de assembly", document.querySelectorAll(".tfolder").length === 4, String(document.querySelectorAll(".tfolder").length));
    await scene("24-asm-trails");

    // C → Assembly
    check("asm: troca de volta para C", setMode("c") && app().mode === "c" && document.documentElement.dataset.mode === "c");
    check("C: as abas do C voltam", activeTab(app()).mode === "c");
    insertTemplate("hello");
    await generateAsmView(0);
    const av = app().asmView;
    check("C→ASM: gerou instruções ligadas às linhas de C", !!av && av.entries.some((e) => e.kind === "ins" && e.cline != null) && av.entries.some((e) => e.text === "main:"), `${av?.entries.length} ${av?.error ?? ""}`);
    await scene("23-c-asmview");
    await generateAsmView(2);
    check("C→ASM: -O2 também gera", (app().asmView?.entries.length ?? 0) > 0 && app().asmView?.opt === 2);
    openGeneratedAsm();
    await sleep(300);
    check("C→ASM: abrir como programa ASM troca de modo", app().mode === "asm" && activeTab(app()).name.startsWith("gcc"), `${app().mode} ${activeTab(app()).name}`);
    const gen = await build();
    const grun = gen?.exe ? await api.runCaptured(gen.exe, "", 5000) : null;
    check("C→ASM: o assembly gerado monta e roda", !!gen?.ok && grun?.code === 0 && (grun?.stdout ?? "").includes("Olá, mundo!"), `${app().rawOutput.slice(0, 200)} ${JSON.stringify(grun?.stdout)}`);
    setMode("c");

    // 10) visual estilo Xcode: barra de ferramentas, navegadores, inspetor, busca rápida, atalhos e transparência
    const setS = (p: Partial<ReturnType<typeof useSettings.getState>>) => useSettings.getState().set(p);
    setS({ sidebar: true, bottomOpen: true, inspector: false });
    insertTemplate("hello");
    await sleep(200);
    check("interface usa Inter", getComputedStyle(document.body).fontFamily.includes("Inter"), getComputedStyle(document.body).fontFamily.slice(0, 60));
    await build();
    await sleep(200);
    check("área de atividade mostra o build", /concluído|succeeded/i.test(document.querySelector(".activity .what")?.textContent ?? ""), document.querySelector(".activity")?.textContent ?? "");
    app().set({ bottomTab: "debug" });
    await sleep(200);
    const flat = document.querySelector(".dbar .btn:not(.primary)") as HTMLElement | null;
    const fs = flat ? getComputedStyle(flat) : null;
    check("botões planos (sem sombra, raio pequeno)", !!fs && fs.boxShadow === "none" && parseFloat(fs.borderRadius) <= 8, `${fs?.boxShadow} ${fs?.borderRadius}`);
    const prim = document.querySelector(".dbar .btn.primary") as HTMLElement | null;
    check("botão primário azul sólido", !!prim && getComputedStyle(prim).backgroundImage === "none", prim ? getComputedStyle(prim).backgroundImage : "sem botão");
    app().set({ cursor: { line: 4, col: 1 } });
    await sleep(400);
    check("jump bar mostra arquivo e função", /main\d*\.c/.test(document.querySelector(".jumpbar")?.textContent ?? "") && (document.querySelector(".jumpbar")?.textContent ?? "").includes("main()"), document.querySelector(".jumpbar")?.textContent ?? "");
    check("abas têm ícone de tipo", !!document.querySelector(".tab .tfi"));
    check("minimapa aparece", !!document.querySelector(".cm-minimap-gutter, [class*='minimap']"));

    setS({ inspector: true });
    app().set({ cursor: { line: 4, col: 8 } });
    await sleep(300);
    check("inspetor mostra a ajuda de printf", document.querySelector(".qh-title")?.textContent === "printf", document.querySelector(".insp-body")?.textContent?.slice(0, 80) ?? "");
    setS({ inspector: false });

    // navegadores
    app().set({ sideTab: "search", navFilter: "" });
    await sleep(200);
    const sbox = document.querySelector(".navsearch input") as HTMLInputElement | null;
    if (sbox) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(sbox, "printf");
      sbox.dispatchEvent(new Event("input", { bubbles: true }));
    }
    await waitFor(() => document.querySelectorAll(".hit").length > 0, 3000);
    check("busca acha printf nas abas", document.querySelectorAll(".hit").length >= 1, String(document.querySelectorAll(".hit").length));
    const ht = activeTab(app());
    toggleBreakpoint(ht.id, null, 4);
    app().set({ sideTab: "breakpoints" });
    await sleep(200);
    check("navegador de breakpoints lista a seta", document.querySelectorAll(".bpitem .arrow").length >= 1);
    toggleBreakpoint(ht.id, null, 4);
    const brk = newTab("#include <stdio.h>\nint main(void) {\n    printf(\"x\")\n    return 0;\n}\n", "erro-ui.c", undefined, "c");
    await build();
    app().set({ sideTab: "problems" });
    await sleep(300);
    check("navegador de problemas lista o erro", document.querySelectorAll(".bpitem").length >= 1, String(document.querySelectorAll(".bpitem").length));
    check("erro aparece no fim da linha", !!document.querySelector(".cm-inline-diag.error"), document.querySelector(".cm-inline-diag")?.textContent ?? "sem");
    check("contagem de erros na barra de atividade", !!document.querySelector(".activity .counts .e"));
    void brk;
    insertTemplate("hello");

    // busca rápida
    app().set({ quickOpen: true });
    await sleep(250);
    const qin = document.querySelector(".quick input") as HTMLInputElement | null;
    check("busca rápida abre com lista", !!qin && document.querySelectorAll(".quick li").length > 0);
    if (qin) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(qin, "main");
      qin.dispatchEvent(new Event("input", { bubbles: true }));
    }
    await sleep(250);
    check("busca rápida filtra por símbolo", Array.from(document.querySelectorAll(".quick li")).some((l) => (l.textContent ?? "").includes("main")));
    app().set({ quickOpen: false });

    // atalhos estilo Xcode
    setS({ keyScheme: "xcode" });
    app().set({ profile: null });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "r", ctrlKey: true, bubbles: true, cancelable: true }));
    await waitFor(() => app().profile != null, 15000);
    check("Ctrl+R executa (esquema Xcode)", app().profile?.exitCode === 0 && app().build.status === "ok");
    app().set({ profile: null });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "F9", bubbles: true, cancelable: true }));
    await sleep(800);
    check("F9 não executa no esquema Xcode", app().profile == null && app().build.status === "ok" && !app().running);
    setS({ keyScheme: "buture" });

    // painéis redimensionáveis e escondíveis
    setS({ sidebarW: 320, bottomH: 260 });
    await sleep(200);
    check("larguras e alturas vêm das configurações", (document.querySelector(".sidebar") as HTMLElement | null)?.style.width === "320px" && (document.querySelector(".bottom") as HTMLElement | null)?.style.height === "260px");
    setS({ bottomOpen: false });
    await sleep(150);
    check("área de depuração some e volta", !document.querySelector(".bottom"));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "y", ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
    await sleep(150);
    check("Ctrl+Shift+Y reabre a área de depuração", !!document.querySelector(".bottom"));
    setS({ sidebarW: 264, bottomH: 300 });

    // reduzir transparência
    setS({ reduceTransparency: true });
    applyTheme();
    await sleep(150);
    check("reduzir transparência remove o vidro", document.documentElement.dataset.solid === "1" && getComputedStyle(document.querySelector(".sidebar") as HTMLElement).backdropFilter === "none");
    setS({ reduceTransparency: false });
    applyTheme();
    await sleep(100);
    check("vidro volta quando desligado", document.documentElement.dataset.solid === "0");

    // boas-vindas e configurações com abas
    app().set({ welcomeOpen: true });
    await sleep(200);
    check("boas-vindas com logo e ações", !!document.querySelector(".welcome img") && document.querySelectorAll(".welcome .act").length >= 4);
    await scene("25-welcome");
    app().set({ welcomeOpen: false, settingsOpen: true });
    await sleep(200);
    check("configurações têm 4 abas", document.querySelectorAll(".settabs button").length === 4);
    app().set({ settingsOpen: false });
    setS({ inspector: true });
    app().set({ sideTab: "files", cursor: { line: 4, col: 8 } });
    await sleep(300);
    await scene("26-xcode-light");
    setS({ mode: "dark" });
    applyTheme();
    await sleep(300);
    await scene("27-xcode-dark");
    setS({ mode: "light", inspector: false });
    applyTheme();

    // abas: arrastar com o mouse rola a barra, sem abrir a aba sob o ponteiro
    for (let i = 0; i < 14; i++) newTab(`int x${i};\n`, `aba-longa-${i}.c`, undefined, "c");
    await sleep(300);
    const bar = document.querySelector(".tabbar") as HTMLElement;
    bar.scrollLeft = bar.scrollWidth;
    await sleep(100);
    const before = bar.scrollLeft;
    const activeBefore = app().activeId;
    const r = bar.getBoundingClientRect();
    const y = r.top + r.height / 2;
    const pe = (type: string, x: number) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 7 }));
    pe("pointerdown", r.left + 200);
    pe("pointermove", r.left + 260);
    pe("pointermove", r.left + 500);
    pe("pointerup", r.left + 500);
    (document.elementFromPoint(r.left + 500, y) as HTMLElement | null)?.click();
    await sleep(150);
    check("arrastar rola as abas", bar.scrollLeft < before - 200, `${before} → ${bar.scrollLeft}`);
    check("soltar o arrasto não troca de aba", app().activeId === activeBefore);
    check("barra de rolagem das abas mais grossa", getComputedStyle(bar, "::-webkit-scrollbar").height === "10px" || bar.offsetHeight - bar.clientHeight >= 8, `${bar.offsetHeight - bar.clientHeight}px`);
    for (const t of app().tabs.filter((x) => x.name.startsWith("aba-longa-"))) app().set({ tabs: app().tabs.filter((y) => y.id !== t.id) });
    app().set({ activeId: app().tabs.find((x) => x.mode === app().mode)?.id ?? app().activeId });

    // som: no Linux o WebView não tem áudio; o app gera o WAV e toca por um reprodutor do sistema
    const { synth, toWav, SOUNDS } = await import("@/lib/sound");
    const wavB = toWav(synth(SOUNDS.granted, 60));
    let bin = "";
    for (const c of wavB) bin += String.fromCharCode(c);
    const player = await invoke<string>("play_wav", { wavB64: btoa(bin) }).catch((e) => `ERRO ${String(e)}`);
    check("som: o app toca por um reprodutor do sistema", /^(pw-play|paplay|aplay)$/.test(player), player);
    setS({ sound: true, volume: 60 });
    app().set({ settingsOpen: true });
    await sleep(250);
    const vol = document.querySelector('.volrow input[type="range"]') as HTMLInputElement | null;
    check("configurações têm o controle de volume", !!vol && vol.min === "0" && vol.max === "100" && vol.value === "60");
    if (vol) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(vol, "25");
      vol.dispatchEvent(new Event("input", { bubbles: true }));
    }
    await sleep(200);
    check("mexer no controle muda o volume salvo", useSettings.getState().volume === 25);
    app().set({ settingsOpen: false });
    setS({ sound: false, volume: 60 });

    // sons de interface (modo seco: não toca, só anota)
    const { dry } = await import("@/lib/sound");
    dry.on = true;
    dry.log.length = 0;
    setS({ sound: true, uiSounds: true, volume: 50 });
    const gap = () => sleep(110);
    const ta = newTab("int a;\n", "som-a.c", undefined, "c");
    await gap();
    const tb = newTab("int b;\n", "som-b.c", undefined, "c");
    await gap();
    (document.querySelector(".tabbar .tab:not(.on)") as HTMLElement).click();
    await gap();
    (document.querySelector(".menu > button") as HTMLButtonElement).click();
    await gap();
    (document.querySelector(".menu > button") as HTMLButtonElement).click();
    await gap();
    (document.querySelector(".navstrip button:not(.on)") as HTMLButtonElement).click();
    await gap();
    toggleBreakpoint(ta.id, null, 1);
    await gap();
    toggleBreakpoint(ta.id, null, 1);
    await gap();
    void closeTab(tb.id);
    await sleep(300);
    (document.querySelector(".confirm-dlg .btn.danger") as HTMLButtonElement | null)?.click();
    await sleep(300);
    const got = [...dry.log];
    check("som: nova aba, troca de aba, menu, navegador, breakpoint e fechar", got.includes("newtab") && got.some((x) => x.startsWith("tab")) && got.includes("open") && got.includes("select") && got.includes("pop") && got.includes("closetab"), got.join(","));
    setS({ uiSounds: false });
    dry.log.length = 0;
    (document.querySelector(".tabbar .tab:not(.on)") as HTMLElement | null)?.click();
    await gap();
    check("som: com os sons de interface desligados não toca nada", dry.log.length === 0, dry.log.join(","));
    setS({ uiSounds: true, sound: false });
    dry.log.length = 0;
    (document.querySelector(".navstrip button:not(.on)") as HTMLButtonElement).click();
    await gap();
    check("som: com os efeitos desligados não toca nada", dry.log.length === 0);
    dry.on = false;
    setS({ sound: false, volume: 60, uiSounds: true });
    for (const t of app().tabs.filter((x) => x.name.startsWith("som-"))) app().set({ tabs: app().tabs.filter((y) => y.id !== t.id) });
    app().set({ activeId: app().tabs.find((x) => x.mode === app().mode)?.id ?? app().activeId, sideTab: "files" });

    // mixer nativo (Linux): registra um som e toca pelo reprodutor sempre aberto, com mistura
    {
      const { synth: sy, SOUNDS: SN } = await import("@/lib/sound");
      const pcm = sy(SN.save, 100);
      const by = new Uint8Array(pcm.length * 2);
      const dv = new DataView(by.buffer);
      pcm.forEach((x, i) => dv.setInt16(i * 2, Math.round(x * 32767), true));
      let bs = "";
      for (const c of by) bs += String.fromCharCode(c);
      await invoke("sfx_register", { id: "selftest-save", pcmB64: btoa(bs) });
      const t0 = performance.now();
      const names = await Promise.all([invoke<string>("sfx_play", { id: "selftest-save", gain: 0.05 }), invoke<string>("sfx_play", { id: "selftest-save", gain: 0.05 })]);
      check("som: mixer nativo toca dois sons ao mesmo tempo", names.every((n) => /^(pw-cat|paplay|aplay)$/.test(n)), `${names.join(",")} em ${(performance.now() - t0).toFixed(0)} ms`);
      const bad = await invoke<string>("sfx_play", { id: "nao-existe", gain: 1 }).then(() => "tocou", (e) => String(e));
      check("som: pedir um som não registrado dá erro claro", bad.includes("não registrado"), bad);
    }

    // digitação: sons de teclado só no editor, só com a opção ligada
    {
      const { dry: d2 } = await import("@/lib/sound");
      d2.on = true;
      d2.log.length = 0;
      setS({ sound: true, keySounds: true, keyStyle: "soft", volume: 50 });
      app().set({ sideTab: "files" });
      const cm = document.querySelector(".cm-content") as HTMLElement;
      const fire = (key: string, o: KeyboardEventInit = {}) => cm.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...o }));
      fire("a");
      await sleep(40);
      fire(" ");
      await sleep(40);
      fire("Enter");
      await sleep(40);
      fire("Backspace");
      await sleep(40);
      fire("s", { ctrlKey: true });
      await sleep(40);
      fire("ArrowDown");
      await sleep(40);
      const klog = [...d2.log];
      check(
        "digitar: letra, espaço, Enter e apagar fazem som; atalho e seta não",
        klog.length === 4 && klog[0]?.startsWith("key:soft:key:") === true && klog[1] === "key:soft:space:0" && klog[2] === "key:soft:enter:0" && klog[3] === "key:soft:back:0",
        klog.join(","),
      );
      setS({ keyStyle: "wood" });
      d2.log.length = 0;
      await sleep(40);
      fire("b");
      await sleep(40);
      check("digitar: o estilo escolhido vale", d2.log[0]?.startsWith("key:wood:key:") === true, d2.log.join(","));
      d2.log.length = 0;
      (document.querySelector(".tabbar") as HTMLElement).dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
      await sleep(40);
      check("digitar: fora do editor não faz som", d2.log.length === 0);
      setS({ keySounds: false });
      d2.log.length = 0;
      await sleep(40);
      fire("c");
      await sleep(40);
      check("digitar: com a opção desligada não faz som", d2.log.length === 0);
      app().set({ settingsOpen: true });
      await sleep(250);
      check("configurações têm o sons ao digitar e o estilo", document.querySelectorAll('.modal select').length >= 2 && !!document.querySelector('.modal input[type="checkbox"]'));
      app().set({ settingsOpen: false });
      d2.on = false;
      setS({ sound: false, keySounds: false, keyStyle: "soft", volume: 60 });
    }

    // painel de baixo: arrastar para aumentar
    {
      setS({ bottomOpen: true, bottomMax: false, bottomH: 300, inspector: false, sidebar: true });
      app().set({ bottomTab: "terminal" });
      await sleep(300);
      const rz = () => document.querySelector(".bottom .rz.y") as HTMLElement;
      const bar = () => document.querySelector(".bottom .btabs") as HTMLElement;
      const hOf = () => (document.querySelector(".bottom") as HTMLElement).getBoundingClientRect().height;
      const ptr = (el: HTMLElement, type: string, y: number, btn = 0) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: 400, clientY: y, button: btn, pointerId: 9 }));
      const dragBy = (el: HTMLElement, dy: number) => {
        const y0 = 500;
        ptr(el, "pointerdown", y0);
        ptr(el, "pointermove", y0 - 10 * Math.sign(dy));
        ptr(el, "pointermove", y0 - dy);
        ptr(el, "pointerup", y0 - dy);
      };
      const hostH0 = (document.querySelector(".bottom") as HTMLElement).parentElement?.clientHeight ?? 0;
      const before = hOf();
      check("janela grande o bastante para os testes de arrastar", hostH0 - 150 - before >= 100, `janela ${window.innerWidth}x${window.innerHeight}, coluna ${hostH0}, painel ${before}`);
      check("alça do painel tem a pílula sempre visível", Math.round(parseFloat(getComputedStyle(rz(), "::before").width)) === 44, getComputedStyle(rz(), "::before").width);
      dragBy(rz(), 80);
      await sleep(250);
      check("arrastar a alça para cima aumenta o painel", Math.abs(hOf() - (before + 80)) <= 3, `${before} → ${hOf()}`);
      const h1 = hOf();
      dragBy(bar(), 50);
      await sleep(250);
      check("arrastar o espaço vazio da barra de abas também aumenta", Math.abs(hOf() - (h1 + 50)) <= 3, `${h1} → ${hOf()}`);
      const h2 = hOf();
      const tabBtn = document.querySelector(".bottom .btabs button:not(.on)") as HTMLElement;
      ptr(tabBtn, "pointerdown", 500);
      ptr(tabBtn, "pointermove", 420);
      ptr(tabBtn, "pointerup", 420);
      await sleep(200);
      check("pegar uma aba não redimensiona", Math.abs(hOf() - h2) <= 1, `${h2} → ${hOf()}`);
      dragBy(rz(), 5000);
      await sleep(250);
      const hostH = (document.querySelector(".bottom") as HTMLElement).parentElement?.clientHeight ?? 0;
      check("o máximo acompanha a coluna (sobra o editor)", hOf() <= hostH - 140 && hOf() >= hostH - 170, `${hOf()} de ${hostH}`);
      setS({ bottomH: 300 });
      await sleep(200);
      rz().dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      await sleep(250);
      const maxed = hOf();
      check("duplo clique maximiza", useSettings.getState().bottomMax === true && !!document.querySelector(".bottom.maxed") && maxed >= hostH - 170, `${maxed} de ${hostH}`);
      rz().dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
      await sleep(250);
      check("duplo clique de novo volta à altura anterior", useSettings.getState().bottomMax === false && Math.abs(hOf() - 300) <= 3, String(hOf()));
      const hk = hOf();
      rz().dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
      await sleep(200);
      check("seta para cima na alça aumenta 20 px", Math.abs(hOf() - (hk + 20)) <= 2, `${hk} → ${hOf()}`);
      dragBy(rz(), -2000);
      await sleep(250);
      check("puxar até o fim fecha o painel", useSettings.getState().bottomOpen === false && !document.querySelector(".bottom"));
      setS({ bottomOpen: true, bottomMax: false, bottomH: 300 });
      await sleep(250);
      check("reabrir volta numa altura utilizável", hOf() >= 190, String(hOf()));
      setS({ bottomH: 300 });
    }

    // tour guiado: percorre todos os passos em C e em Assembly e confere que o app volta como estava
    {
      const { startTour, endTour: endT } = await import("@/tour/flow");
      const { STEPS } = await import("@/tour/steps");
      const snapState = () => ({
        mode: app().mode,
        tabs: app().tabs.map((t) => t.id).join(","),
        active: app().activeId,
        bottomTab: app().bottomTab,
        sideTab: app().sideTab,
        bps: JSON.stringify(app().breakpoints),
        st: JSON.stringify([useSettings.getState().bottomOpen, useSettings.getState().bottomH, useSettings.getState().sidebar, useSettings.getState().inspector, useSettings.getState().bottomMax]),
      });
      const idle = () => !app().tour?.busy;
      const next = async () => {
        (document.querySelector(".tour-foot .btn.primary") as HTMLButtonElement).click();
        await sleep(120);
        await waitFor(idle, 40000);
        await sleep(450);
      };
      for (const m of ["c", "asm"] as const) {
        setMode(m);
        setS({ bottomOpen: true, bottomMax: false, bottomH: 300, inspector: false, sidebar: true });
        app().set({ bottomTab: "terminal", sideTab: "files", welcomeOpen: false });
        await sleep(300);
        const before = snapState();
        check(`tour (${m}): abre pelo menu Ajuda`, (() => {
          const ok = startTour();
          return ok && !!app().tour;
        })());
        await sleep(300);
        check(`tour (${m}): primeiro passo é o cartão central`, !!document.querySelector(".tour-card") && !document.querySelector(".tour-hole"));
        const missing: string[] = [];
        for (let i = 1; i < STEPS.length; i++) {
          await next();
          const st = STEPS[i];
          if (st?.target && !document.querySelector(".tour-hole")) {
            await sleep(600);
            if (!document.querySelector(".tour-hole")) missing.push(st.id);
          }
          if (m === "c" && st?.id === "editor") check("tour (c): abre o exemplo com erro numa aba temporária", activeTab(app()).name === "tour.c" && activeTab(app()).doc.includes("total)\n"), activeTab(app()).name);
          if (st?.id === "errors") check(`tour (${m}): o erro do exemplo aparece`, (app().live?.diags.length ?? 0) > 0 || app().diagnostics.length > 0);
          if (st?.id === "run") check(`tour (${m}): corrige e roda o exemplo`, app().profile?.exitCode === 0, JSON.stringify(app().profile));
          if (st?.id === "terminal") check(`tour (${m}): a saída aparece no terminal`, term().includes("42"), JSON.stringify(term().slice(0, 60)));
          if (st?.id === "breakpoint") check(`tour (${m}): coloca o breakpoint`, (app().breakpoints[activeTab(app()).id] ?? []).length === 1);
          if (st?.id === "debug") {
            check(`tour (${m}): para no breakpoint com o painel certo`, app().debug.status === "paused" && app().debug.line === (m === "c" ? 5 : 5) && app().bottomTab === "debug", `${app().debug.status} L${app().debug.line}`);
            if (m === "asm") check("tour (asm): mostra registradores", Object.keys(app().asmDbg.regs).length > 5);
            await scene(m === "c" ? "40-tour-debug" : "41-tour-debug-asm");
          }
          if (st?.id === "navigator") check(`tour (${m}): o depurador é encerrado antes dos próximos passos`, app().debug.status === "off");
          if (st?.id === "trails") check(`tour (${m}): mostra as trilhas`, app().sideTab === "missions" && !!document.querySelector(".tfolder"));
          if (st?.id === "panels") check(`tour (${m}): abre o inspetor`, useSettings.getState().inspector === true);
        }
        check(`tour (${m}): todo passo com alvo achou o elemento`, missing.length === 0, missing.join(","));
        check(`tour (${m}): último passo oferece concluir`, /Concluir|Finish/.test(document.querySelector(".tour-foot .btn.primary")?.textContent ?? ""));
        await next();
        await sleep(400);
        check(`tour (${m}): terminar fecha o tour`, app().tour === null && !document.querySelector(".tour"));
        const after = snapState();
        check(`tour (${m}): o app volta exatamente ao que era`, JSON.stringify(after) === JSON.stringify(before), `${JSON.stringify(before)} != ${JSON.stringify(after)}`);
      }
      // sair no meio com Esc também desfaz
      setMode("c");
      app().set({ bottomTab: "terminal", sideTab: "files" });
      await sleep(200);
      const b2 = snapState();
      startTour();
      await sleep(200);
      await next();
      await next();
      await next();
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      await sleep(900);
      check("tour: Esc no meio fecha e desfaz tudo", app().tour === null && JSON.stringify(snapState()) === JSON.stringify(b2), JSON.stringify(snapState()));
      // não começa com um programa rodando
      void endT;
      app().set({ welcomeOpen: true });
      await sleep(250);
      check("boas-vindas oferecem o tour", Array.from(document.querySelectorAll(".welcome .act b")).some((b) => /tour/i.test(b.textContent ?? "")));
      app().set({ welcomeOpen: false });
    }

    // seleção travada ao arrastar e interface não selecionável
    {
      const usOf = (el: Element): string => { const c = getComputedStyle(el) as CSSStyleDeclaration & { webkitUserSelect?: string }; return c.userSelect || c.webkitUserSelect || ""; };
      const us = (sel: string) => { const el = document.querySelector(sel); return el ? usOf(el) : "(sem elemento)"; };
      check("interface não selecionável, editor e terminal sim", us(".menubar") === "none" && us(".cm-content") === "text" && us(".bottom .xterm") !== "none", `${us(".menubar")}/${us(".cm-content")}/${us(".bottom .xterm")}`);
      const mm = document.querySelector(".cm-minimap-gutter");
      check("minimapa não é selecionável", !mm || usOf(mm) === "none", mm ? usOf(mm) : "sem minimapa");
      setS({ bottomOpen: true, bottomMax: false, bottomH: 300 });
      await sleep(250);
      const rzEl = document.querySelector(".bottom .rz.y") as HTMLElement;
      const sel0 = document.querySelector(".cm-content") as HTMLElement;
      const r0 = document.createRange();
      r0.selectNodeContents(sel0);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(r0);
      rzEl.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 400, clientY: 500, button: 0, pointerId: 11 }));
      await sleep(60);
      check("arrastar a alça trava a seleção e limpa a que existia", document.documentElement.dataset.drag === "y" && (window.getSelection()?.toString() ?? "") === "" && (window.getSelection()?.rangeCount ?? 0) === 0);
      rzEl.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: 400, clientY: 500, button: 0, pointerId: 11 }));
      await sleep(60);
      check("soltar destrava", document.documentElement.dataset.drag === undefined);
    }

    // terminal em tela cheia
    {
      const { termCtl: tc } = await import("@/terminal/controller");
      setMode("c");
      setS({ bottomOpen: true, bottomMax: false, bottomH: 300, nativeFull: false, fullOnRun: false, termFont: 16, inspector: false });
      app().set({ bottomTab: "terminal", termFull: false });
      const code = '#include <stdio.h>\n#include <sys/ioctl.h>\n#include <unistd.h>\nint main(void){struct winsize w;for(;;){ioctl(1,TIOCGWINSZ,&w);printf("SIZE %d %d\\n",w.ws_row,w.ws_col);fflush(stdout);usleep(150000);}return 0;}\n';
      newTab(code, "tela.c", undefined, "c");
      await sleep(300);
      const normal = tc().size();
      app().set({ profile: null });
      await runActive();
      await waitFor(() => /SIZE \d+ \d+/.test(term()), 8000);
      const lastSize = (): [number, number] | null => {
        const all = [...term().matchAll(/SIZE (\d+) (\d+)/g)];
        const m = all[all.length - 1];
        return m ? [Number(m[1]), Number(m[2])] : null;
      };
      const btns = [...document.querySelectorAll(".bottom .btabs .btabicon")] as HTMLButtonElement[];
      check("barra do painel tem os botões maximizar e tela cheia", btns.length === 2);
      btns[0]?.click();
      await sleep(300);
      check("botão maximizar do painel alterna", useSettings.getState().bottomMax === true && !!document.querySelector(".bottom.maxed"));
      btns[0]?.click();
      await sleep(250);
      check("e volta ao tamanho de antes", useSettings.getState().bottomMax === false);
      (document.querySelectorAll(".bottom .btabs .btabicon")[1] as HTMLButtonElement).click();
      await sleep(900);
      const bottom = document.querySelector(".bottom") as HTMLElement;
      const br = bottom.getBoundingClientRect();
      check("tela cheia: o terminal cobre a janela e o resto some", app().termFull && Math.abs(br.width - window.innerWidth) <= 2 && Math.abs(br.height - window.innerHeight) <= 2 && getComputedStyle(document.querySelector(".menubar") as HTMLElement).display === "none" && getComputedStyle(document.querySelector(".statusbar") as HTMLElement).display === "none", `${br.width}x${br.height} de ${window.innerWidth}x${window.innerHeight}`);
      check("tela cheia: faixa do topo mostra o estado e o botão de sair", /execu|running/i.test(document.querySelector(".tfbar .tfstate")?.textContent ?? "") && !!document.querySelector(".tfbar .btn"));
      const full = tc().size();
      await sleep(700);
      const ls = lastSize();
      check("tela cheia: o terminal ganha espaço (mais linhas)", full.rows > normal.rows && full.cols >= 40, `${normal.cols}x${normal.rows} → ${full.cols}x${full.rows}`);
      check("tela cheia: o programa em execução recebe o tamanho novo", !!ls && ls[0] === full.rows && ls[1] === full.cols, `programa vê ${ls?.join("x")}, terminal ${full.rows}x${full.cols}`);
      await scene("42-term-fullscreen");
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "F9", bubbles: true, cancelable: true }));
      await sleep(400);
      check("tela cheia: Esc e F9 não saem nem mexem no app (o teclado é do programa)", app().termFull && app().running);
      const f0 = useSettings.getState().termFont;
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "=", ctrlKey: true, bubbles: true, cancelable: true }));
      await sleep(300);
      check("tela cheia: Ctrl + aumenta só a letra do terminal", useSettings.getState().termFont === f0 + 2 && useSettings.getState().fontSize !== useSettings.getState().termFont);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "-", ctrlKey: true, bubbles: true, cancelable: true }));
      await sleep(200);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
      await sleep(700);
      check("Ctrl+Shift+Enter sai da tela cheia e o programa continua rodando", !app().termFull && app().running && getComputedStyle(document.querySelector(".menubar") as HTMLElement).display !== "none");
      check("ao sair, o terminal volta ao tamanho normal", Math.abs(tc().size().cols - normal.cols) <= 2, `${tc().size().cols} vs ${normal.cols}`);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true }));
      await sleep(500);
      check("o atalho entra de novo", app().termFull === true);
      await toggleTermFull(false);
      await stopRun();
      await waitFor(() => !app().running, 4000);
      // abrir em tela cheia ao executar
      setS({ fullOnRun: true });
      newTab('#include <stdio.h>\nint main(void){printf("oi\\n");return 0;}\n', "oi-full.c", undefined, "c");
      await sleep(250);
      await runActive();
      await sleep(600);
      check("opção: executar já abre o terminal em tela cheia", app().termFull === true);
      await waitFor(() => !app().running, 6000);
      check("programa que termina: a faixa avisa que acabou", /finaliz|finished/i.test(document.querySelector(".tfbar .tfstate")?.textContent ?? ""));
      await toggleTermFull(false);
      setS({ fullOnRun: false });
      app().set({ settingsOpen: true });
      await sleep(250);
      ([...document.querySelectorAll(".settabs button")][1] as HTMLButtonElement).click();
      await sleep(200);
      check("configurações (aba Editor) têm as opções de tela cheia", document.querySelectorAll('.modal input[type="checkbox"]').length >= 4 && /tela cheia|fullscreen/i.test(document.querySelector(".modal")?.textContent ?? ""));
      app().set({ settingsOpen: false });
      app().set({ tabs: app().tabs.filter((t) => !/^(tela|oi-full)\.c$/.test(t.name)) });
      app().set({ activeId: app().tabs.find((x) => x.mode === app().mode)?.id ?? app().activeId, termFull: false });
    }

    // 11) primeiros passos, contatos no Sobre e confirmação dentro do app
    setS({ onboarded: false, mode: "light", sound: false });
    applyTheme();
    await sleep(300);
    check("primeira vez: tela de primeiros passos aparece", !!document.querySelector(".onboarding") && document.querySelectorAll(".themecard").length === 3);
    check("não dá para fechar sem passar (sem botão X)", !document.querySelector(".onboarding .modal-head"));
    (document.querySelector('.themecard[data-mode="dark"]') as HTMLButtonElement).click();
    await sleep(200);
    check("escolher escuro aplica na hora", useSettings.getState().mode === "dark" && document.documentElement.dataset.theme === "dark");
    (document.querySelector('.soundrow input[type="checkbox"]') as HTMLInputElement).click();
    await sleep(150);
    check("ligar efeitos sonoros salva a opção", useSettings.getState().sound === true);
    await scene("28-onboarding-1");
    ([...document.querySelectorAll(".onb-foot .btn.primary")][0] as HTMLButtonElement).click();
    await sleep(250);
    check("segundo passo mostra a foto e os contatos", !!document.querySelector(".onb-photo") && (document.querySelector(".contacts")?.textContent ?? "").includes("pedrobuture-ship-it") && (document.querySelector(".contacts")?.textContent ?? "").includes("buture.bmfactorycode.com.br") && (document.querySelector(".contacts")?.textContent ?? "").includes("pedrobuture@gmail.com"), document.querySelector(".contacts")?.textContent ?? "");
    check("a foto carrega", await new Promise<boolean>((res) => { const im = document.querySelector(".onb-photo") as HTMLImageElement; if (im.complete) res(im.naturalWidth > 0); else { im.onload = () => res(true); im.onerror = () => res(false); } }));
    await scene("29-onboarding-2");
    ([...document.querySelectorAll(".onb-foot .btn")].find((b) => b.classList.contains("primary")) as HTMLButtonElement).click();
    await sleep(250);
    check("terminar fecha e não volta", useSettings.getState().onboarded === true && !document.querySelector(".onboarding"));
    app().set({ welcomeOpen: false });
    setS({ sound: false, mode: "light" });
    applyTheme();
    app().set({ aboutOpen: true });
    await sleep(250);
    check("Sobre tem a foto e os contatos", !!document.querySelector(".modal .onb-photo") && (document.querySelector(".modal")?.textContent ?? "").includes("pedrobuture@gmail.com") && (document.querySelector(".modal")?.textContent ?? "").includes("pedrobuture-ship-it") && (document.querySelector(".modal")?.textContent ?? "").includes("buture.bmfactorycode.com.br"));
    check("Sobre mostra a chave Pix com botão de copiar", (document.querySelector(".modal .support")?.textContent ?? "").includes("853777c5-b781-47fc-97b7-9238093c640f") && /Copiar|Copy/.test(document.querySelector(".modal .support .btn")?.textContent ?? ""));
    check("Sobre mostra o QR Code do Pix", !!document.querySelector(".modal .pix-qr") && (document.querySelector(".modal .pix-qr") as HTMLImageElement).naturalWidth > 0);
    await scene("30-about");
    app().set({ aboutOpen: false });
    // trilhas em inglês
    {
      const prevLang = useSettings.getState().lang;
      setS({ lang: "en" });
      await sleep(200);
      app().set({ readId: "a-l-programa" });
      await sleep(300);
      check("trilhas em inglês: aula traduzida", (document.querySelector(".learn h2")?.textContent ?? "") === "How a C program works" && (document.querySelector(".learn")?.textContent ?? "").includes("Every statement ends with"), document.querySelector(".learn h2")?.textContent ?? "");
      await scene("43-learn-en");
      app().set({ readId: "a-q-decisoes" });
      await sleep(250);
      check("trilhas em inglês: quiz traduzido", (document.querySelector(".learn")?.textContent ?? "").includes("What is the value of"));
      app().set({ readId: null });
      app().set({ tabs: app().tabs.filter((x) => x.learnId !== "m02-double") });
      openItem("m02-double");
      await sleep(300);
      check("trilhas em inglês: exercício abre com o comentário traduzido", activeTab(app()).doc.includes("read N and print N*2") && !activeTab(app()).doc.includes("leia N"), activeTab(app()).doc);
      app().set({ tabs: app().tabs.filter((x) => x.learnId !== "m02-double") });
      app().set({ activeId: app().tabs.find((x) => x.mode === app().mode)?.id ?? app().activeId });
      setS({ lang: prevLang });
      await sleep(200);
      app().set({ readId: "a-l-programa" });
      await sleep(250);
      check("trilhas voltam ao português", (document.querySelector(".learn h2")?.textContent ?? "") === "Como um programa em C funciona");
      app().set({ readId: null });
    }

    // gamificação das trilhas: cadeados, desbloqueio à força, desafio, revisão, painel de progresso
    {
      const snap = useProgress.getState().game;
      useProgress.getState().reset();
      setS({ freeMode: false, owlTips: true, dailyGoal: 20, lang: "pt" });
      setMode("c");
      app().set({ sideTab: "missions", readId: null });
      setS({ sidebar: true });
      await sleep(400);
      check("trilhas: cabeçalho com nível, meta e revisão", !!document.querySelector(".rank.game") && /Nível 1/.test(document.querySelector(".rank.game b")?.textContent ?? "") && !!document.querySelector(".rank.game .revbtn"), document.querySelector(".rank.game")?.textContent ?? "");
      check("trilhas: a coruja pergunta a meta na primeira vez", !!document.querySelector(".owlcard .owlgoals"));
      (document.querySelector(".owlgoals .btn") as HTMLButtonElement).click();
      await sleep(250);
      check("trilhas: escolher a meta guarda e some a pergunta", useProgress.getState().game.goalChosen && !document.querySelector(".owlcard .owlgoals") && useSettings.getState().dailyGoal === 10);
      setS({ dailyGoal: 20 });
      // abre a trilha de algoritmos
      const head = document.querySelector('[data-track="algoritmos"] .thead') as HTMLButtonElement | null;
      if (head && head.getAttribute("aria-expanded") !== "true") head.click();
      await sleep(300);
      const mod2 = () => document.querySelector('[data-module="a-decisoes"]') as HTMLElement | null;
      check("módulo 1 aberto e módulo 2 trancado", document.querySelector('[data-module="a-inicio"]')?.getAttribute("data-lock") === "first" && mod2()?.getAttribute("data-lock") === "locked", mod2()?.getAttribute("data-lock") ?? "sem");
      check("módulo trancado mostra o aviso, o desafio e o desbloqueio forçado", !!mod2()?.querySelector(".lockbox") && !!mod2()?.querySelector('[data-act="challenge"]') && !!mod2()?.querySelector('[data-act="force"]'));
      check("os itens do módulo trancado ficam desativados", [...(mod2()?.closest(".tmod")?.querySelectorAll("button.item") ?? [])].every((b) => (b as HTMLButtonElement).disabled));
      // desafio: abre um quiz de 5 perguntas
      (mod2()?.querySelector('[data-act="challenge"]') as HTMLButtonElement).click();
      await sleep(400);
      check("desafio do módulo abre com 5 perguntas", app().readId === "ch:a-decisoes" && document.querySelectorAll(".learn .qcard").length === 5, `${app().readId} ${document.querySelectorAll(".learn .qcard").length}`);
      await scene("44-challenge");
      app().set({ readId: null });
      await sleep(250);
      // desbloqueio à força
      (mod2()?.querySelector('[data-act="force"]') as HTMLButtonElement).click();
      await sleep(300);
      check("desbloquear mesmo assim abre o módulo e o marca", mod2()?.getAttribute("data-lock") === "forced" && !!mod2()?.querySelector(".relock") && ![...(mod2()?.closest(".tmod")?.querySelectorAll("button.item") ?? [])].some((b) => (b as HTMLButtonElement).disabled));
      (mod2()?.querySelector(".relock") as HTMLButtonElement).click();
      await sleep(250);
      check("dá para voltar a bloquear", mod2()?.getAttribute("data-lock") === "locked");
      // concluir 80% do módulo 1 abre o 2
      const m1 = ["a-l-programa", "m01-first-access", "a-l-variaveis", "m02-double", "a-media", "a-l-operadores", "a-segundos"];
      for (const id of m1) completeItem(id);
      await sleep(300);
      check("concluir 80% do módulo abre o próximo", mod2()?.getAttribute("data-lock") === "progress", mod2()?.getAttribute("data-lock") ?? "sem");
      check("XP, nível e estrelas aparecem", useProgress.getState().xp() > 0 && /\d+ \/ \d+ XP/.test(document.querySelector(".rank.game .xp")?.textContent ?? "") && !!document.querySelector(".istars"), document.querySelector(".rank.game .xp")?.textContent ?? "");
      // modo livre
      setS({ freeMode: true });
      await sleep(300);
      check("modo livre abre todos os módulos", [...document.querySelectorAll('[data-track="algoritmos"] [data-module]')].every((el) => el.getAttribute("data-lock") === "free"));
      setS({ freeMode: false });
      // revisão: item concluído com data vencida aparece em "Revisar hoje"
      useProgress.getState().complete("a-q-decisoes");
      const gm = structuredClone(useProgress.getState().game);
      for (const k of Object.keys(gm.review)) gm.review[k] = { due: "2000-01-01", step: 0 };
      useProgress.setState({ game: gm });
      await sleep(300);
      const rev = document.querySelector(".rank.game .revbtn") as HTMLButtonElement;
      check("revisão vencida habilita o botão com a contagem", !rev.disabled && /\d/.test(rev.textContent ?? ""), rev.textContent ?? "");
      rev.click();
      await sleep(400);
      check("a revisão abre como um quiz curto", app().readId?.startsWith("rv:") === true && document.querySelectorAll(".learn .qcard").length >= 1 && document.querySelectorAll(".learn .qcard").length <= 3);
      app().set({ readId: null });
      // painel Seu progresso
      app().set({ progressOpen: true });
      await sleep(350);
      check("painel de progresso: estatísticas, calendário e 30+ conquistas", !!document.querySelector(".pgrid") && !!document.querySelector(".heat") && document.querySelectorAll(".ach").length >= 30 && document.querySelectorAll(".ach.on").length >= 1, `${document.querySelectorAll(".ach").length} conquistas`);
      await scene("45-progress");
      app().set({ progressOpen: false });
      await sleep(200);
      useProgress.setState({ game: snap, completed: snap.completed, attempts: {} });
      setS({ freeMode: false });
      app().set({ sideTab: "files" });
    }
    const dirty = newTab("int x;\n", "sujo.c", undefined, "c");
    void closeTab(dirty.id);
    await sleep(300);
    check("fechar aba suja pergunta dentro do app", !!document.querySelector(".confirm-dlg") && (document.querySelector(".confirm-dlg")?.textContent ?? "").includes("alterações"));
    await scene("31-confirm");
    (document.querySelector(".confirm-dlg .btn:not(.danger)") as HTMLButtonElement).click();
    await sleep(250);
    check("cancelar mantém a aba", app().tabs.some((t) => t.id === dirty.id) && !document.querySelector(".confirm-dlg"));
    void closeTab(dirty.id);
    await sleep(300);
    (document.querySelector(".confirm-dlg .btn.danger") as HTMLButtonElement).click();
    await sleep(300);
    check("descartar fecha a aba", !app().tabs.some((t) => t.id === dirty.id));
    scheduleLiveCheck();
  } catch (e) {
    failures++;
    log.push(`FAIL exceção: ${String(e)} ${e instanceof Error ? e.stack : ""}`);
  }
  log.push(failures === 0 ? "TUDO OK" : `${failures} FALHA(S)`);
  await write("result.txt", log.join("\n"));
  await invoke("selftest_exit");
}
