// Passos do tour guiado (Ajuda › Tour guiado). Só dados: o motor está em tour.ts e a tela em Tour.tsx.
import type { CodeMode } from "@/lib/modes";
import type { Lang } from "@/lib/i18n";

export interface Text {
  pt: string;
  en: string;
}
const T = (pt: string, en: string): Text => ({ pt, en });

/** Ações que o tour faz sozinho para mostrar na prática. */
export type TourAction = "sample" | "problems" | "fix-run" | "terminal" | "breakpoint" | "debug" | "navigator" | "trails" | "panels" | "menus" | "restore";

export interface TourStep {
  id: string;
  /** seletor CSS do que ganha o holofote (sem alvo, o cartão fica no centro) */
  target?: string;
  place: "bottom" | "top" | "left" | "right" | "center";
  title: Text;
  /** texto único, ou um por modo (C e Assembly) */
  text: Text | { c: Text; asm: Text; py: Text };
  action?: TourAction;
}

export const STEPS: TourStep[] = [
  {
    id: "welcome",
    place: "center",
    title: T("Um passeio de 2 minutos", "A 2-minute walk-through"),
    text: T(
      "Vou mostrar as partes principais do ButureBlocks. Algumas coisas acontecem sozinhas, numa aba temporária: nada do seu trabalho é tocado, e no fim tudo volta como estava. Use Enter ou as setas para andar, e Esc para sair.",
      "I'll show the main parts of ButureBlocks. Some things happen on their own, in a temporary tab: none of your work is touched, and everything goes back as it was at the end. Use Enter or the arrows to move, and Esc to leave.",
    ),
  },
  {
    id: "modes",
    target: ".scheme > button",
    place: "bottom",
    title: T("Três modos: C, Python e Assembly", "Three modes: C, Python and Assembly"),
    text: T(
      "Aqui você troca entre C, Python e Assembly x86-64. O Python é traduzido para C (e daí para assembly) para você ver o que acontece por baixo. Cada modo guarda as próprias abas e modelos.",
      "Switch between C, Python and x86-64 Assembly here. Python is translated to C (and from there to assembly) so you can see what happens underneath. Each mode keeps its own tabs and templates.",
    ),
  },
  {
    id: "editor",
    target: ".editor-col",
    place: "right",
    action: "sample",
    title: T("O editor", "The editor"),
    text: {
      c: T(
        "Aqui você escreve o código. Abri um exemplo com um erro de propósito: faltou um ponto e vírgula no fim do printf.",
        "This is where you write code. I opened an example with a deliberate mistake: a semicolon is missing after printf.",
      ),
      asm: T(
        "Aqui você escreve o código. Abri um exemplo com um erro de propósito: `mvo` não é uma instrução (era `mov`).",
        "This is where you write code. I opened an example with a deliberate mistake: `mvo` is not an instruction (it should be `mov`).",
      ),
      py: T(
        "Aqui você escreve o código. Abri um exemplo com um erro de propósito: faltou fechar o parêntese do print.",
        "This is where you write code. I opened an example with a deliberate mistake: the closing parenthesis of print is missing.",
      ),
    },
  },
  {
    id: "errors",
    target: ".cm-inline-diag, .editor-col",
    place: "bottom",
    action: "problems",
    title: T("Erros que dá para entender", "Errors you can understand"),
    text: T(
      "O erro aparece na própria linha, em português, com uma dica do que fazer. A lista completa fica na aba Problemas e no navegador à esquerda.",
      "The error shows on the line itself, in plain language, with a hint. The full list is in the Issues tab and in the navigator on the left.",
    ),
  },
  {
    id: "run",
    target: ".tbtn.run",
    place: "bottom",
    action: "fix-run",
    title: T("Compilar e rodar com um clique", "Build and run with one click"),
    text: T(
      "Corrigi o erro e apertei ▶ (atalho F9). O ButureBlocks compila com o GCC e roda o programa na hora.",
      "I fixed the mistake and pressed ▶ (shortcut F9). ButureBlocks builds with GCC and runs the program right away.",
    ),
  },
  {
    id: "terminal",
    target: ".bottom",
    place: "top",
    action: "terminal",
    title: T("O terminal", "The terminal"),
    text: T(
      "A saída do programa aparece aqui, e dá para digitar quando ele pede dados (scanf, read_int…). Arraste a pílula do topo do painel para deixá-lo maior.",
      "The program's output shows here, and you can type when it asks for input (scanf, read_int…). Drag the pill at the top of the panel to make it bigger.",
    ),
  },
  {
    id: "breakpoint",
    target: ".cm-bp-gutter",
    place: "right",
    action: "breakpoint",
    title: T("Breakpoints", "Breakpoints"),
    text: T(
      "Clicar no número de uma linha cria um breakpoint (a seta azul): o programa para ali quando for depurado.",
      "Clicking a line number adds a breakpoint (the blue arrow): the program stops there when debugged.",
    ),
  },
  {
    id: "debug",
    target: ".bottom",
    place: "top",
    action: "debug",
    title: T("O depurador", "The debugger"),
    text: {
      c: T(
        "Apertei F5. O programa parou no breakpoint e o painel mostra as variáveis, a pilha de chamadas e um mapa de memória. Use Próxima linha, Entrar e Sair para andar passo a passo.",
        "I pressed F5. The program stopped at the breakpoint and the panel shows variables, the call stack and a memory map. Use Next line, Step into and Step out to walk through it.",
      ),
      asm: T(
        "Apertei F5. O programa parou no breakpoint e o painel mostra registradores, flags, pilha e memória. Em um salto, ele diz se vai pular ou não. Use Próxima instrução para andar uma instrução por vez.",
        "I pressed F5. The program stopped at the breakpoint and the panel shows registers, flags, stack and memory. On a jump it tells you whether it will be taken. Use Next instruction to move one instruction at a time.",
      ),
      py: T(
        "Apertei F5. O programa parou no breakpoint, na linha do seu Python, e o painel mostra as variáveis e a pilha de chamadas. Use Próxima linha, Entrar e Sair para andar passo a passo.",
        "I pressed F5. The program stopped at the breakpoint, on a line of your Python, and the panel shows the variables and the call stack. Use Next line, Step into and Step out to walk through it.",
      ),
    },
  },
  {
    id: "navigator",
    target: ".sidebar .navstrip",
    place: "right",
    action: "navigator",
    title: T("O navegador", "The navigator"),
    text: T(
      "Projeto, Busca, Problemas, Breakpoints e Trilhas. O campo no rodapé filtra a lista. Ctrl+P abre qualquer arquivo, símbolo ou aula pelo nome.",
      "Project, Search, Issues, Breakpoints and Tracks. The field at the bottom filters the list. Ctrl+P opens any file, symbol or lesson by name.",
    ),
  },
  {
    id: "trails",
    target: ".sidebar",
    place: "right",
    action: "trails",
    title: T("Trilhas de estudo", "Study tracks"),
    text: T(
      "Aulas, quizzes e exercícios com testes automáticos, em C e em Assembly. Cada exercício é corrigido na hora e dá XP.",
      "Lessons, quizzes and exercises with automatic tests, in C and in Assembly. Each exercise is graded instantly and earns XP.",
    ),
  },
  {
    id: "panels",
    target: ".menubar .tgroup:last-child",
    place: "bottom",
    action: "panels",
    title: T("Painéis do seu jeito", "Panels your way"),
    text: T(
      "Estes botões mostram ou escondem a área de depuração e o inspetor. O inspetor mostra a ajuda do que está sob o cursor, como instruções, registradores e funções.",
      "These buttons show or hide the debug area and the inspector. The inspector shows help for whatever is under the cursor, like instructions, registers and functions.",
    ),
  },
  {
    id: "settings",
    target: ".menubar nav",
    place: "bottom",
    action: "menus",
    title: T("Ajustes e ajuda", "Settings and help"),
    text: T(
      "Em Exibir › Configurações ficam o tema claro e escuro, os sons, o volume, os atalhos (ButureBlocks ou estilo Xcode) e o formatador de código. Este tour fica em Ajuda.",
      "Under View › Settings you'll find light and dark themes, sounds, volume, shortcuts (ButureBlocks or Xcode style) and the code formatter. This tour lives under Help.",
    ),
  },
  {
    id: "end",
    place: "center",
    action: "restore",
    title: T("Pronto!", "That's it!"),
    text: T(
      "Vou desfazer o que o tour fez e deixar tudo como estava. Para rever, é só abrir Ajuda › Tour guiado. Bons estudos!",
      "I'll undo what the tour did and leave everything as it was. To see it again, open Help › Guided tour. Happy studying!",
    ),
  },
];

export const textOf = (step: TourStep, mode: CodeMode, lang: Lang): string => {
  const t = "pt" in step.text ? step.text : step.text[mode === "circ" || mode === "sql" ? "c" : mode];
  return t[lang];
};
