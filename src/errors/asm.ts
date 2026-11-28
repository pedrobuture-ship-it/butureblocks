// Tradutor dos erros do montador (GNU as) e do ligador para português claro, no modo Assembly.
import type { Lang } from "@/lib/i18n";
import { MNEMONICS } from "@/asm/isa";
import { RUNTIME_NAMES } from "@/asm/runtime";
import type { Diagnostic } from "./diagnostics";
import { MAX_DIAGNOSTICS } from "./diagnostics";
import type { Friendly } from "./rules";

type Text = { pt: string; en: string };
const T = (pt: string, en: string): Text => ({ pt, en });
const q = (s: string | undefined): string => `\`${s ?? ""}\``;

/** Distância de edição com troca de letras vizinhas (mvo → mov vale 1), para sugerir “você quis dizer…?”. */
export function distance(a: string, b: string): number {
  const at = (m: number[][], i: number, j: number): number => m[i]?.[j] ?? 0;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) (d[0] as number[])[j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(at(d, i - 1, j) + 1, at(d, i, j - 1) + 1, at(d, i - 1, j - 1) + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, at(d, i - 2, j - 2) + 1);
      (d[i] as number[])[j] = v;
    }
  return at(d, a.length, b.length);
}

export function suggestMnemonic(word: string): string | undefined {
  const w = word.toLowerCase();
  if (w.length < 2) return undefined;
  let best: string | undefined;
  let bestScore = 99;
  for (const m of MNEMONICS) {
    const dist = distance(w, m);
    if (dist > 2) continue;
    // empate: prefere a que começa com a mesma letra
    const score = dist * 10 + (m[0] === w[0] ? 0 : 5);
    if (score < bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}

interface Ctx {
  d: Diagnostic;
  /** texto da linha com o erro (para dicas que dependem dele) */
  line: string;
}

interface Rule {
  re: RegExp;
  build: (m: RegExpExecArray, c: Ctx) => { title: Text; tip?: Text };
}

const RULES: Rule[] = [
  {
    re: /^no such instruction: [`'](\S+?)(?:\s.*)?'$/,
    build: (m, c) => {
      const word = m[1] ?? "";
      if (/;/.test(c.line))
        return {
          title: T("Comentário com `;` não funciona aqui.", "A `;` comment does not work here."),
          tip: T("No assembler do GNU, `;` separa instruções. Para comentar, use `#`: `mov rax, 1  # comentário`.", "In GNU as, `;` separates instructions. To comment, use `#`: `mov rax, 1  # comment`."),
        };
      if (/^(section|global|extern|bits|default|db|dw|dd|dq|resb|resq|equ)$/i.test(word))
        return {
          title: T(`${q(word)} é de outro montador (NASM).`, `${q(word)} is from another assembler (NASM).`),
          tip: T("Aqui usamos o montador do GNU: `.globl main`, `.data`, `.quad 5`, `.asciz \"texto\"`, `.zero 8`.", "Here we use GNU as: `.globl main`, `.data`, `.quad 5`, `.asciz \"text\"`, `.zero 8`."),
        };
      const s = suggestMnemonic(word);
      return {
        title: T(`${q(word)} não é uma instrução.`, `${q(word)} is not an instruction.`),
        tip: s
          ? T(`Você quis dizer ${q(s)}? Confira também se não esqueceu o ${q(":")} depois de um rótulo.`, `Did you mean ${q(s)}? Also check you did not forget the ${q(":")} after a label.`)
          : T(`Confira a grafia. Se era um rótulo, ele precisa terminar com ${q(":")}.`, `Check the spelling. If it was a label, it must end with ${q(":")}.`),
      };
    },
  },
  {
    re: /^number of operands mismatch for [`'](\w+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} recebeu a quantidade errada de operandos.`, `${q(m[1])} got the wrong number of operands.`),
      tip: T(
        `${q("mov")}, ${q("add")}, ${q("sub")}, ${q("cmp")} pedem dois (destino, origem); ${q("inc")}, ${q("push")}, ${q("call")} pedem um. Passe o mouse sobre a instrução para ver o formato.`,
        `${q("mov")}, ${q("add")}, ${q("sub")}, ${q("cmp")} take two (destination, source); ${q("inc")}, ${q("push")}, ${q("call")} take one. Hover the instruction to see its format.`,
      ),
    }),
  },
  {
    re: /^operand type mismatch for [`'](\w+)'/,
    build: (m) => ({
      title: T(`Os operandos de ${q(m[1])} não combinam.`, `The operands of ${q(m[1])} do not match.`),
      tip: T(
        "Os tamanhos precisam ser iguais (rax tem 64 bits, eax 32, al 8) e não pode haver memória nos dois lados. Para copiar de memória para memória, passe por um registrador.",
        "Sizes must be equal (rax is 64 bits, eax 32, al 8) and there cannot be memory on both sides. To copy memory to memory, go through a register.",
      ),
    }),
  },
  {
    re: /^ambiguous operand size for [`'](\w+)'/,
    build: (m) => ({
      title: T(`Não dá para saber o tamanho em ${q(m[1])}.`, `Cannot tell the size in ${q(m[1])}.`),
      tip: T(
        "Quando só há memória e um número, diga o tamanho: `mov qword ptr [rax], 1` (qword = 64 bits, dword = 32, word = 16, byte = 8).",
        "When there is only memory and a number, state the size: `mov qword ptr [rax], 1` (qword = 64 bits, dword = 32, word = 16, byte = 8).",
      ),
    }),
  },
  {
    re: /^too many memory references for [`'](\w+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} não aceita memória nos dois operandos.`, `${q(m[1])} does not accept memory in both operands.`),
      tip: T("Copie primeiro para um registrador: `mov rax, [a]` e depois `mov [b], rax`.", "Copy to a register first: `mov rax, [a]` then `mov [b], rax`."),
    }),
  },
  {
    re: /^junk at end of line, first unrecognized character is [`'](.*)'/,
    build: (m, c) => ({
      title: T(`Sobrou algo no fim da instrução (${q(m[1])}).`, `Something is left at the end of the instruction (${q(m[1])}).`),
      tip: /[;/]/.test(c.line)
        ? T("Para comentar use `#`. Em GNU as, `;` e `//` não são comentários.", "To comment use `#`. In GNU as, `;` and `//` are not comments.")
        : T("Confira vírgulas a mais, operandos demais ou um comentário sem `#`.", "Check for extra commas, too many operands or a comment without `#`."),
    }),
  },
  {
    re: /^junk [`'](.*)' after expression/,
    build: (m) => ({
      title: T(`Texto inesperado depois do valor (${q(m[1])}).`, `Unexpected text after the value (${q(m[1])}).`),
      tip: T("Falta uma vírgula entre os operandos, ou um comentário sem `#`.", "A comma is missing between operands, or a comment lacks `#`."),
    }),
  },
  {
    re: /^unknown pseudo-op: [`'](\S+)'/,
    build: (m) => ({
      title: T(`A diretiva ${q(m[1])} não existe.`, `The directive ${q(m[1])} does not exist.`),
      tip: T("As mais usadas: `.globl`, `.text`, `.data`, `.bss`, `.asciz`, `.quad`, `.long`, `.byte`, `.zero`.", "The most used: `.globl`, `.text`, `.data`, `.bss`, `.asciz`, `.quad`, `.long`, `.byte`, `.zero`."),
    }),
  },
  {
    re: /^symbol [`'](.+)' is already defined/,
    build: (m) => ({
      title: T(`O rótulo ${q(m[1])} já existe.`, `The label ${q(m[1])} already exists.`),
      tip: T("Cada rótulo só pode ser definido uma vez. Renomeie um deles.", "Each label can be defined once. Rename one of them."),
    }),
  },
  {
    re: /^bad register name [`'](.+)'/,
    build: (m) => ({
      title: T(`${q(m[1])} não é um registrador.`, `${q(m[1])} is not a register.`),
      tip: T("Os de 64 bits são rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp e r8 a r15. Aqui não se usa `%` nem `$`.", "The 64-bit ones are rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp and r8 to r15. No `%` or `$` here."),
    }),
  },
  {
    re: /^(?:missing or invalid immediate expression|expecting operand after|missing operand)/,
    build: () => ({
      title: T("Falta um operando ou ele está inválido.", "An operand is missing or invalid."),
      tip: T("Depois da vírgula precisa vir um registrador, um número ou um endereço entre colchetes.", "After the comma there must be a register, a number or an address in brackets."),
    }),
  },
  {
    re: /^value of (\S+) too large for field of (\d+) bytes?/,
    build: (m) => ({
      title: T(`O valor ${m[1]} não cabe em ${m[2]} byte(s).`, `The value ${m[1]} does not fit in ${m[2]} byte(s).`),
      tip: T("Use um registrador/dado maior (ex.: `.quad` em vez de `.long`) ou `movabs` para constantes de 64 bits.", "Use a larger register/data (e.g. `.quad` instead of `.long`) or `movabs` for 64-bit constants."),
    }),
  },
  {
    re: /^(?:missing '"'|end of file in string)/,
    build: () => ({
      title: T("Texto sem aspas de fechamento.", "Text without a closing quote."),
      tip: T('Feche as aspas: `.asciz "olá"`.', 'Close the quote: `.asciz "hello"`.'),
    }),
  },
  {
    re: /^(?:invalid character|bad expression|bad or irreducible absolute expression)/,
    build: () => ({
      title: T("Expressão inválida.", "Invalid expression."),
      tip: T("Confira colchetes, sinais e operandos. Endereços usam o formato `[base + índice*escala + deslocamento]`.", "Check brackets, signs and operands. Addresses use `[base + index*scale + displacement]`."),
    }),
  },
  {
    re: /^undefined reference to ['`"](\w+)['`"]/,
    build: (m) => {
      const name = (m[1] ?? "") === "__real_main" ? "main" : (m[1] ?? "");
      if (name === "main")
        return {
          title: T("Falta a função principal `main`.", "The `main` function is missing."),
          tip: T("Escreva `.globl main`, a seção `.text` e o rótulo `main:` — o programa começa ali. Termine com `ret`.", "Write `.globl main`, the `.text` section and the `main:` label — the program starts there. End with `ret`."),
        };
      const s = [...RUNTIME_NAMES, ...MNEMONICS].find((n) => distance(n, name) <= 1);
      return {
        title: T(`O rótulo ${q(name)} não foi definido.`, `The label ${q(name)} is not defined.`),
        tip: s
          ? T(`Você quis dizer ${q(s)}?`, `Did you mean ${q(s)}?`)
          : T(`Crie ${q(`${name}:`)} no código, ou confira o nome. Funções da biblioteca: ${RUNTIME_NAMES.join(", ")}.`, `Define ${q(`${name}:`)} in the code, or check the name. Library functions: ${RUNTIME_NAMES.join(", ")}.`),
      };
    },
  },
  {
    re: /^multiple definition of ['`"](\w+)['`"]/,
    build: (m) => ({
      title: T(`${q(m[1])} foi definido mais de uma vez.`, `${q(m[1])} was defined more than once.`),
      tip: T("Dois arquivos (ou dois trechos) definem o mesmo rótulo global. Deixe só um.", "Two files (or two places) define the same global label. Keep only one."),
    }),
  },
  {
    re: /^relocation .*(?:PIE|-fPIC)/,
    build: () => ({
      title: T("Endereço absoluto em um programa relocável.", "Absolute address in a relocatable program."),
      tip: T("Use endereçamento relativo ao `rip`: `lea rdi, [rip + msg]`.", "Use `rip`-relative addressing: `lea rdi, [rip + msg]`."),
    }),
  },
];

export function explainAsm(d: Diagnostic, lang: Lang, line = ""): Friendly | undefined {
  for (const r of RULES) {
    const m = r.re.exec(d.message);
    if (m) {
      const b = r.build(m, { d, line });
      return { title: b.title[lang], tip: b.tip?.[lang] };
    }
  }
  return undefined;
}

const GAS = /^(.+?):(\d+):\s*(Error|Warning):\s*(.*)$/;
const GAS_NOLINE = /^(.+?):\s*(Error|Warning):\s*(.*)$/;
const LINK = /^(?:(.+?):(\d+):\s*)?(?:\(\.\w+\+0x[0-9a-f]+\):\s*)?(undefined reference to|multiple definition of)\s+[`'"]([^`'"]+)['`"]/;
const LINK_LOC = /^(.+?):(?:(\d+):)?\s*(?:\(\.\w+\+0x[0-9a-f]+\):\s*)?(undefined reference to|multiple definition of)\s+[`'"]([^`'"]+)['`"]/;

/** Interpreta a saída de texto do montador e do ligador. `source` ajuda dicas que dependem da linha com o erro. */
export function parseAsmOutput(stderr: string, lang: Lang = "pt", source?: string): Diagnostic[] {
  const lines = source?.split("\n") ?? [];
  const out: Diagnostic[] = [];
  for (const raw of stderr.split(/\r?\n/)) {
    if (out.length >= MAX_DIAGNOSTICS) break;
    let d: Diagnostic | null = null;
    const m = GAS.exec(raw);
    if (m && !/^\s*\/usr\/bin\/ld/.test(raw)) {
      d = { file: m[1] === "{standard input}" ? "<stdin>" : (m[1] ?? ""), line: Number(m[2]), col: 1, severity: m[3] === "Warning" ? "warning" : "error", message: m[4] ?? "", notes: [] };
    } else {
      const lk = LINK_LOC.exec(raw.replace(/^\/\S*\/ld(?:\.\w+)?:\s*/, "")) ?? LINK.exec(raw);
      if (lk) {
        const file = lk[1] && !/\.(o|a)$|^\/usr\/|crt\w*\.o/.test(lk[1]) ? lk[1] : "";
        d = { file, line: Number(lk[2] ?? 0), col: 1, severity: "error", message: `${lk[3]} '${lk[4]}'`, notes: [] };
      } else {
        const g = GAS_NOLINE.exec(raw);
        if (g && !/Assembler messages/.test(raw)) d = { file: g[1] ?? "", line: 0, col: 1, severity: g[2] === "Warning" ? "warning" : "error", message: g[3] ?? "", notes: [] };
      }
    }
    if (!d) continue;
    d.friendly = explainAsm(d, lang, d.line > 0 ? (lines[d.line - 1] ?? "") : "");
    out.push(d);
  }
  const seen = new Set<string>();
  return out.filter((d) => {
    const k = `${d.file}:${d.line}:${d.message}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
