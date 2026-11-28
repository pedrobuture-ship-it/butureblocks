// Destaque, autocompletar e dicas ao passar o mouse para assembly x86-64 (sintaxe Intel do GAS).
import { snippetCompletion, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";
import { StreamLanguage, type StreamParser } from "@codemirror/language";
import { hoverTooltip, type Tooltip } from "@codemirror/view";
import { Tag, tags as t } from "@lezer/highlight";
import { useSettings } from "@/store/settings";
import { FLAG_HELP, INSTRUCTIONS, MNEMONICS, REGISTER_NAMES, instrOf, parseLine, regInfo, regRole } from "./isa";
import { DIRECTIVES, RUNTIME_API, RUNTIME_NAMES } from "./runtime";

export const regWide = Tag.define();
export const regMid = Tag.define();
export const regNarrow = Tag.define();

const MNEMONIC_SET = new Set(MNEMONICS);
const REG_SET = new Set(REGISTER_NAMES);
const SIZE_WORDS = new Set(["byte", "word", "dword", "qword", "ptr", "offset", "short", "xmmword"]);

interface State {
  /** já vimos o mnemônico nesta linha? */
  seenOp: boolean;
}

const parser: StreamParser<State> = {
  name: "asm",
  startState: () => ({ seenOp: false }),
  token(stream, state) {
    if (stream.sol()) state.seenOp = false;
    if (stream.eatSpace()) return null;
    if (stream.peek() === "#") {
      stream.skipToEnd();
      return "comment";
    }
    if (stream.match(/^"(?:[^"\\]|\\.)*"?/) || stream.match(/^'(?:[^'\\]|\\.)*'?/)) return "string";
    if (stream.match(/^-?(?:0x[\da-fA-F]+|0b[01]+|\d+)\b/)) return "number";
    if (stream.match(/^\.[A-Za-z_][\w.]*/)) {
      // .L1 / .fim são rótulos locais; .text/.globl são diretivas
      const w = stream.current();
      if (stream.peek() === ":" ) return "label";
      if (state.seenOp) return "label";
      state.seenOp = true;
      return /^\.L/.test(w) ? "label" : "directive";
    }
    if (stream.match(/^[A-Za-z_$][\w$]*/)) {
      const w = stream.current();
      const lw = w.toLowerCase();
      if (stream.peek() === ":" && !state.seenOp) {
        return "label";
      }
      if (!state.seenOp) {
        state.seenOp = true;
        return MNEMONIC_SET.has(lw) ? "mnemonic" : "invalid-op";
      }
      if (REG_SET.has(lw)) {
        const b = regInfo(lw)?.bits;
        return b === 64 ? "reg64" : b === 32 ? "reg32" : "reg8";
      }
      if (SIZE_WORDS.has(lw)) return "size";
      return "symbol";
    }
    if (stream.match(/^[:,[\]+\-*()]/)) return "punct";
    stream.next();
    return null;
  },
  tokenTable: {
    comment: t.comment,
    string: t.string,
    number: t.number,
    directive: t.meta,
    label: t.function(t.variableName),
    mnemonic: t.keyword,
    "invalid-op": t.keyword,
    reg64: regWide,
    reg32: regMid,
    reg8: regNarrow,
    size: t.modifier,
    symbol: t.variableName,
    punct: t.punctuation,
  },
};

export const asmLanguage = StreamLanguage.define(parser);

/* ───────────── autocompletar ───────────── */

const lang = () => useSettings.getState().lang;

function labelsIn(doc: string): string[] {
  const out = new Set<string>();
  for (const line of doc.split("\n")) {
    const m = /^\s*([A-Za-z_.$][\w.$]*):/.exec(line);
    if (m?.[1]) out.add(m[1]);
  }
  return [...out];
}

const BRANCH = /^(j[a-z]{1,3}|loop|call)$/i;

export function asmCompletions(ctx: CompletionContext): CompletionResult | null {
  const word = ctx.matchBefore(/[.\w$]*/);
  if (!word || (word.from === word.to && !ctx.explicit)) return null;
  const line = ctx.state.doc.lineAt(ctx.pos);
  const before = line.text.slice(0, word.from - line.from).replace(/#.*$/, "");
  const inCode = before.replace(/^\s*[A-Za-z_.$][\w.$]*:/, "");
  const l = lang();
  const doc = ctx.state.doc.toString();

  // início da linha (depois de um possível rótulo): instruções e diretivas
  if (inCode.trim() === "") {
    const ins: Completion[] = INSTRUCTIONS.map((i) => ({
      label: i.op,
      type: "keyword",
      detail: i.syntax.slice(i.op.length).trim() || undefined,
      info: l === "pt" ? i.pt : i.en,
      boost: i.group === "dados" || i.group === "desvio" ? 2 : 0,
    }));
    const dirs: Completion[] = DIRECTIVES.map((d) => ({ label: d.name, type: "namespace", info: l === "pt" ? d.pt : d.en }));
    const snippets = [
      snippetCompletion("${nome}:\n    ${}", { label: "rótulo", detail: "nome:", type: "function", boost: 3 }),
      snippetCompletion("    .globl main\n    .text\nmain:\n    ${}\n    xor eax, eax\n    ret", { label: "main", detail: "função principal", type: "function", boost: 6 }),
      snippetCompletion("lea rdi, [rip+${msg}]\ncall print_str", { label: "imprimir texto", detail: "print_str", type: "function", boost: 4 }),
    ];
    return { from: word.from, options: [...ins, ...dirs, ...snippets], validFor: /^[.\w$]*$/ };
  }

  const op = /^\s*(\S+)/.exec(inCode)?.[1] ?? "";
  const labels = labelsIn(doc).map((n): Completion => ({ label: n, type: "variable", boost: BRANCH.test(op) ? 8 : 1 }));
  const rt = RUNTIME_API.map(
    (f): Completion => ({ label: f.name, type: "function", info: l === "pt" ? f.pt : f.en, boost: op.toLowerCase() === "call" ? 9 : -2 }),
  );
  const regs: Completion[] = REGISTER_NAMES.filter((r) => !r.startsWith("xmm") || /xmm/.test(op) || op.endsWith("sd") || op.endsWith("ss")).map((r) => {
    const fam = regInfo(r)?.family ?? r;
    return { label: r, type: "variable", info: regRole(fam, l), boost: BRANCH.test(op) ? -4 : 1 };
  });
  const sizes: Completion[] = ["byte ptr", "word ptr", "dword ptr", "qword ptr", "offset"].map((s) => ({ label: s, type: "keyword", boost: -1 }));
  return { from: word.from, options: [...labels, ...rt, ...regs, ...sizes], validFor: /^[.\w$]*$/ };
}

/* ───────────── dica ao passar o mouse ───────────── */

function box(...nodes: (HTMLElement | string)[]): HTMLElement {
  const d = document.createElement("div");
  d.style.cssText = "padding:8px 12px;max-width:380px;font-size:13px;line-height:1.5";
  for (const n of nodes) {
    if (typeof n === "string") d.append(n);
    else d.append(n);
  }
  return d;
}

function row(text: string, css = ""): HTMLElement {
  const e = document.createElement("div");
  e.textContent = text;
  e.style.cssText = css;
  return e;
}

export const asmHover = hoverTooltip((view, pos): Tooltip | null => {
  const line = view.state.doc.lineAt(pos);
  const re = /[.\w$]+/g;
  const l = lang();
  for (let m = re.exec(line.text); m; m = re.exec(line.text)) {
    const from = line.from + m.index;
    const to = from + m[0].length;
    if (pos < from || pos > to) continue;
    const word = m[0].toLowerCase();
    const parsed = parseLine(line.text);
    const isOp = parsed.op?.toLowerCase() === word && line.text.indexOf(m[0]) === m.index;
    const ins = isOp ? instrOf(word) : undefined;
    if (ins) {
      return {
        pos: from,
        end: to,
        above: true,
        create: () => ({
          dom: box(
            row(ins.syntax, "font-family:var(--font-mono);font-weight:650"),
            row(l === "pt" ? ins.pt : ins.en, "margin-top:4px"),
            row(`${l === "pt" ? "Flags" : "Flags"}: ${ins.flags}`, "margin-top:4px;opacity:.7;font-size:12px"),
          ),
        }),
      };
    }
    const reg = regInfo(word);
    if (reg && !isOp) {
      return {
        pos: from,
        end: to,
        above: true,
        create: () => {
          const role = regRole(reg.family, l);
          const parts = reg.parts.length > 1 ? reg.parts.join(" ⊃ ") : "";
          return {
            dom: box(
              row(`${m[0]} · ${reg.bits} bits`, "font-family:var(--font-mono);font-weight:650"),
              ...(parts ? [row(parts, "margin-top:4px;font-family:var(--font-mono);opacity:.8")] : []),
              ...(role ? [row(role, "margin-top:4px")] : []),
            ),
          };
        },
      };
    }
    if (RUNTIME_NAMES.includes(word)) {
      const fn = RUNTIME_API.find((f) => f.name === word);
      if (fn)
        return {
          pos: from,
          end: to,
          above: true,
          create: () => ({ dom: box(row(fn.name, "font-family:var(--font-mono);font-weight:650"), row(l === "pt" ? fn.pt : fn.en, "margin-top:4px")) }),
        };
    }
    if (word in FLAG_HELP) return null;
  }
  return null;
});

export const MNEMONIC_COUNT = MNEMONICS.length;
