import { snippetCompletion, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";

const KEYWORDS = [
  "and", "as", "assert", "break", "continue", "def", "elif", "else", "for", "from", "global", "if", "import",
  "in", "is", "not", "or", "pass", "return", "while", "True", "False", "None",
].map((label): Completion => ({ label, type: "keyword" }));

const BUILTINS = ["print", "input", "int", "float", "str", "bool", "len", "range", "abs", "min", "max", "sum", "round", "sorted", "enumerate", "zip", "list"].map(
  (label): Completion => ({ label, type: "function" }),
);

const METHODS: Completion[] = [
  "append", "pop", "insert", "remove", "index", "count", "sort", "reverse", "upper", "lower", "strip", "split", "join", "replace", "find", "startswith", "endswith", "isdigit", "isalpha",
].map((label) => ({ label, type: "method" }));

const SNIPPETS: Completion[] = [
  snippetCompletion("for ${i} in range(${n}):\n\t${}", { label: "for", detail: "laço for", type: "keyword", boost: 5 }),
  snippetCompletion("while ${cond}:\n\t${}", { label: "while", detail: "laço while", type: "keyword", boost: 5 }),
  snippetCompletion("if ${cond}:\n\t${}", { label: "if", detail: "condicional", type: "keyword", boost: 5 }),
  snippetCompletion("if ${cond}:\n\t${}\nelse:\n\t", { label: "ifelse", detail: "if / else", type: "keyword" }),
  snippetCompletion("def ${nome}(${x}: int) -> int:\n\t${}\n\treturn ${x}", { label: "def", detail: "função", type: "keyword", boost: 6 }),
  snippetCompletion('print(f"${texto} {${x}}")', { label: "print", detail: "imprime", type: "function", boost: 8 }),
  snippetCompletion('input("${pergunta}")', { label: "input", detail: "lê uma linha", type: "function", boost: 8 }),
  snippetCompletion("int(input(${\"\"}))", { label: "inputint", detail: "lê um inteiro", type: "function" }),
  snippetCompletion("for ${i}, ${x} in enumerate(${lista}):\n\t${}", { label: "enumerate", detail: "posição e valor", type: "function" }),
  snippetCompletion("[${x} for ${x} in ${lista}]", { label: "listcomp", detail: "compreensão de lista", type: "keyword" }),
];

const STATIC = [...SNIPPETS, ...KEYWORDS.filter((k) => !SNIPPETS.some((s) => s.label === k.label)), ...BUILTINS.filter((b) => !SNIPPETS.some((s) => s.label === b.label))];

export function pyCompletions(ctx: CompletionContext): CompletionResult | null {
  const word = ctx.matchBefore(/[A-Za-z_]\w*/);
  if (!word || (word.from === word.to && !ctx.explicit)) return null;
  const prev = ctx.state.doc.sliceString(Math.max(0, word.from - 1), word.from);
  if (prev === ".") return { from: word.from, options: METHODS, validFor: /^\w*$/ };
  // nomes definidos no próprio arquivo
  const names = new Map<string, Completion>();
  for (const m of ctx.state.doc.toString().matchAll(/^\s*def\s+([A-Za-z_]\w*)|^\s*([A-Za-z_]\w*)\s*(?::[^=\n]+)?=(?!=)/gm)) {
    const n = m[1] ?? m[2];
    if (n && n !== word.text) names.set(n, { label: n, type: m[1] ? "function" : "variable", boost: 3 });
  }
  return { from: word.from, options: [...names.values(), ...STATIC], validFor: /^\w*$/ };
}
