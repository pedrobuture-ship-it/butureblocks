// Roteiro de autoteste do app real. Só entra no bundle com VITE_SELFTEST=1 e só roda em debug com BUTURE_SELFTEST=<pasta>.
import { invoke } from "@tauri-apps/api/core";
import { dbgContinue, dbgNext, toggleBreakpoint } from "@/debug/session";
import { api } from "@/lib/api";
import { applyTheme } from "@/lib/theme";
import { TEMPLATES } from "@/lib/templates";
import { termCtl } from "@/terminal/controller";
import { completionStatus } from "@codemirror/autocomplete";
import { redo, undo } from "@codemirror/commands";
import { formatDocument } from "@/format/apply";
import { getEditorView } from "@/editor/viewRef";
import {
  build, insertTemplate, openPath, saveTab, newTab, openItem, openProject, runActive, scheduleLiveCheck,
  sendTerminalInput, setDoc, startDebug, stopDebug, testItem, runLab, confirmLab,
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

  try {
    useSettings.getState().set({ lang: "pt", mode: "light", sound: false });
    applyTheme();
    useProgress.getState().reset();
    const first = helloTab();
    first.doc = TEMPLATES[0]?.code("pt") ?? "";
    app().set({ tabs: [first], activeId: first.id, project: null, breakpoints: {}, profile: null, diagnostics: [] });
    await waitFor(() => app().toolchain !== undefined);
    check("toolchain detectada", !!app().toolchain, app().toolchain?.version ?? "");
    check("gdb detectado", !!app().toolchain?.gdb, app().toolchain?.gdb ?? "");
    app().set({ sideTab: "templates" });
    check("modo claro é o padrão", document.documentElement.dataset.theme === "light", document.documentElement.dataset.theme ?? "");
    check("nenhuma animação rodando (CSS)", document.getAnimations().length === 0, String(document.getAnimations().length));
    await scene("01-light-main");
    const wolf = document.querySelector<HTMLButtonElement>("button.brand");
    check("lobo existe na barra do topo", !!wolf && !!wolf.querySelector("img.brand-mark"));
    check("barra lateral visível no início", useSettings.getState().sidebar && !!document.querySelector(".sidebar"));
    wolf?.click();
    await sleep(150);
    check("clicar no lobo recolhe a barra lateral", !useSettings.getState().sidebar && !document.querySelector(".sidebar"));
    await scene("00-sidebar-collapsed");
    wolf?.click();
    await sleep(150);
    check("clicar de novo mostra a barra lateral", useSettings.getState().sidebar && !!document.querySelector(".sidebar"));
    check("ícones svg nos menus e botões", document.querySelectorAll(".menubar svg").length >= 7, String(document.querySelectorAll(".menubar svg").length));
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
        check("estilo C-Buture aplicado", after.includes("int main(void) {") && after.includes("    int i, total = 0;") && after.includes("for (i = 0; i < 10; i++) {"), JSON.stringify(after.slice(0, 120)));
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
    app().set({ sideTab: "templates" });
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
    check("terminal segue o modo escuro", getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() === "#171c22");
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
    scheduleLiveCheck();
  } catch (e) {
    failures++;
    log.push(`FAIL exceção: ${String(e)} ${e instanceof Error ? e.stack : ""}`);
  }
  log.push(failures === 0 ? "TUDO OK" : `${failures} FALHA(S)`);
  await write("result.txt", log.join("\n"));
  await invoke("selftest_exit");
}
