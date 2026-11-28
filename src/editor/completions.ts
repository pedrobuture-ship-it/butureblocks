import { snippetCompletion, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";

const kw = (label: string, type = "keyword"): Completion => ({ label, type });

const KEYWORDS = [
  "auto", "break", "case", "char", "const", "continue", "default", "do", "double", "else", "enum",
  "extern", "float", "for", "goto", "if", "int", "long", "register", "return", "short", "signed",
  "sizeof", "static", "struct", "switch", "typedef", "union", "unsigned", "void", "volatile", "while",
  "NULL", "bool", "true", "false", "size_t",
].map((k) => kw(k));

const SNIPPETS: Completion[] = [
  snippetCompletion("for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}", { label: "for", detail: "laço for", type: "keyword", boost: 5 }),
  snippetCompletion("while (${cond}) {\n\t${}\n}", { label: "while", detail: "laço while", type: "keyword", boost: 5 }),
  snippetCompletion("do {\n\t${}\n} while (${cond});", { label: "do", detail: "do/while", type: "keyword" }),
  snippetCompletion("if (${cond}) {\n\t${}\n}", { label: "if", detail: "condicional", type: "keyword", boost: 5 }),
  snippetCompletion("if (${cond}) {\n\t${}\n} else {\n\t\n}", { label: "ifelse", detail: "if / else", type: "keyword" }),
  snippetCompletion("switch (${x}) {\n\tcase ${1}:\n\t\t${}\n\t\tbreak;\n\tdefault:\n\t\tbreak;\n}", { label: "switch", detail: "switch", type: "keyword" }),
  snippetCompletion("int main(void) {\n\t${}\n\treturn 0;\n}", { label: "main", detail: "função principal", type: "function", boost: 6 }),
  snippetCompletion("struct ${Nome} {\n\t${int campo;}\n};", { label: "struct", detail: "definir struct", type: "keyword" }),
  snippetCompletion('printf("${%d}\\n", ${x});', { label: "printf", detail: "stdio.h · imprime", type: "function", boost: 8 }),
  snippetCompletion('scanf("${%d}", &${x});', { label: "scanf", detail: "stdio.h · lê", type: "function", boost: 8 }),
  snippetCompletion("fgets(${buf}, sizeof(${buf}), stdin);", { label: "fgets", detail: "stdio.h · lê linha", type: "function" }),
  snippetCompletion("puts(${\"texto\"});", { label: "puts", detail: "stdio.h", type: "function" }),
  snippetCompletion("malloc(${n} * sizeof(${int}))", { label: "malloc", detail: "stdlib.h · aloca", type: "function" }),
  snippetCompletion("free(${p});", { label: "free", detail: "stdlib.h · libera", type: "function" }),
  snippetCompletion("strlen(${s})", { label: "strlen", detail: "string.h", type: "function" }),
  snippetCompletion("strcpy(${dest}, ${src});", { label: "strcpy", detail: "string.h", type: "function" }),
  snippetCompletion("strcmp(${a}, ${b})", { label: "strcmp", detail: "string.h", type: "function" }),
  snippetCompletion("strcat(${dest}, ${src});", { label: "strcat", detail: "string.h", type: "function" }),
  snippetCompletion("sqrt(${x})", { label: "sqrt", detail: "math.h", type: "function" }),
  snippetCompletion("pow(${base}, ${exp})", { label: "pow", detail: "math.h", type: "function" }),
  snippetCompletion("abs(${x})", { label: "abs", detail: "stdlib.h", type: "function" }),
  snippetCompletion("rand() % ${n}", { label: "rand", detail: "stdlib.h", type: "function" }),
  snippetCompletion("srand(time(NULL));", { label: "srand", detail: "stdlib.h + time.h", type: "function" }),
  snippetCompletion("FILE *${f} = fopen(${\"arquivo.txt\"}, \"r\");", { label: "fopen", detail: "stdio.h · abre arquivo", type: "function" }),
];

const HEADERS = [
  "stdio.h", "stdlib.h", "string.h", "math.h", "ctype.h", "time.h", "stdbool.h",
  "stdint.h", "stddef.h", "limits.h", "float.h", "assert.h", "errno.h", "unistd.h",
].map((h) => ({ label: h, type: "namespace" }) as Completion);

const STATIC = [...SNIPPETS, ...KEYWORDS.filter((k) => !SNIPPETS.some((s) => s.label === k.label))];

export function cCompletions(ctx: CompletionContext): CompletionResult | null {
  const line = ctx.state.doc.lineAt(ctx.pos);
  const before = line.text.slice(0, ctx.pos - line.from);
  const inc = /#\s*include\s*[<"]([\w./]*)$/.exec(before);
  if (inc) {
    return { from: ctx.pos - (inc[1]?.length ?? 0), options: HEADERS, validFor: /^[\w./]*$/ };
  }
  const word = ctx.matchBefore(/[A-Za-z_]\w*/);
  if (!word || (word.from === word.to && !ctx.explicit)) return null;
  if (/^\s*#\s*\w*$/.test(before)) {
    return {
      from: ctx.pos - (/\w*$/.exec(before)?.[0].length ?? 0),
      options: ["include", "define", "ifdef", "ifndef", "endif", "pragma"].map((d) => ({ label: d, type: "keyword" })),
    };
  }
  // identificadores já presentes no arquivo (variáveis e funções do aluno)
  // identificadores do arquivo (limita a varredura em arquivos enormes)
  const doc = ctx.state.doc;
  const text = doc.length > 300_000 ? doc.sliceString(Math.max(0, ctx.pos - 150_000), ctx.pos + 150_000) : doc.toString();
  const seen = new Set<string>(STATIC.map((c) => c.label));
  const own: Completion[] = [];
  for (const m of text.matchAll(/\b[A-Za-z_]\w{2,}\b/g)) {
    const id = m[0];
    if (seen.has(id) || id === word.text) continue;
    seen.add(id);
    own.push({ label: id, type: "variable", boost: -1 });
  }
  return { from: word.from, options: [...STATIC, ...own], validFor: /^\w*$/ };
}
