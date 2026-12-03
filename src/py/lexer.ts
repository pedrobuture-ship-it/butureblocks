// Lexer do Python: nomes, números, textos (inclusive f-strings), operadores e a indentação (INDENT/DEDENT).
import { PyError, type Pos } from "./ast";

export type TokKind = "name" | "int" | "float" | "str" | "op" | "newline" | "indent" | "dedent" | "eof";

export interface Tok extends Pos {
  kind: TokKind;
  text: string;
  /** textos: o conteúdo já sem as aspas (f-strings guardam o corpo cru) */
  body?: string;
  f?: boolean;
  raw?: boolean;
  bytes?: boolean;
}

const OPS = [
  "**=", "//=", ">>=", "<<=", "...", "->", ":=", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
  "//", "**", "<<", ">>", "+", "-", "*", "/", "%", "=", "<", ">", "(", ")", "[", "]", "{", "}", ",", ":", ".", ";", "&", "|", "^", "~", "@",
];

const isIdStart = (c: string): boolean => /[\p{L}_]/u.test(c);
const isIdPart = (c: string): boolean => /[\p{L}\p{N}_]/u.test(c);
const isDigit = (c: string | undefined): boolean => c != null && c >= "0" && c <= "9";

/** Interpreta as barras invertidas de um texto comum do Python (`\n`, `\t`, `é`…). */
export function unescape(s: string, pos: Pos): string {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i] as string;
    if (c !== "\\") {
      out += c;
      continue;
    }
    const n = s[++i];
    switch (n) {
      case "n": out += "\n"; break;
      case "t": out += "\t"; break;
      case "r": out += "\r"; break;
      case "\\": out += "\\"; break;
      case "'": out += "'"; break;
      case '"': out += '"'; break;
      case "a": out += "\x07"; break;
      case "b": out += "\b"; break;
      case "f": out += "\f"; break;
      case "v": out += "\v"; break;
      case "0": out += "\0"; break;
      case "\n": break; // barra no fim da linha: continua na próxima
      case "x": {
        const h = s.slice(i + 1, i + 3);
        out += String.fromCharCode(parseInt(h, 16));
        i += 2;
        break;
      }
      case "u": {
        out += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16));
        i += 4;
        break;
      }
      case "U": {
        out += String.fromCodePoint(parseInt(s.slice(i + 1, i + 9), 16));
        i += 8;
        break;
      }
      default:
        if (n == null) throw new PyError(pos, { pt: "Barra invertida no fim do texto.", en: "Backslash at the end of the string." });
        out += "\\" + n; // sequência desconhecida: o Python também mantém a barra
    }
  }
  return out;
}

export function tokenize(src: string): Tok[] {
  const toks: Tok[] = [];
  const text = src.replace(/\r\n?/g, "\n");
  const n = text.length;
  let i = 0;
  let line = 1;
  let lineStart = 0;
  let depth = 0;
  const indents = [0];
  const pos = (): Pos => ({ line, col: i - lineStart + 1 });
  const push = (kind: TokKind, t: string, p: Pos, extra?: Partial<Tok>): void => {
    toks.push({ kind, text: t, line: p.line, col: p.col, ...extra });
  };

  let atLineStart = true;
  while (i < n) {
    if (atLineStart && depth === 0) {
      // mede a indentação; linhas em branco e comentários não contam
      let col = 0;
      let j = i;
      while (j < n && (text[j] === " " || text[j] === "\t" || text[j] === "\f")) {
        col = text[j] === "\t" ? (Math.floor(col / 8) + 1) * 8 : col + 1;
        j++;
      }
      if (j >= n) {
        i = j;
        break;
      }
      if (text[j] === "\n") {
        i = j + 1;
        line++;
        lineStart = i;
        continue;
      }
      if (text[j] === "#") {
        while (j < n && text[j] !== "\n") j++;
        i = j;
        continue;
      }
      i = j;
      const p = pos();
      const top = indents[indents.length - 1] as number;
      if (col > top) {
        indents.push(col);
        push("indent", "", p);
      } else if (col < top) {
        while (col < (indents[indents.length - 1] as number)) {
          indents.pop();
          push("dedent", "", p);
        }
        if (col !== (indents[indents.length - 1] as number)) {
          throw new PyError(p, { pt: "A indentação não bate com nenhum bloco anterior.", en: "Unindent does not match any outer indentation level." });
        }
      }
      atLineStart = false;
    }
    const c = text[i] as string;
    if (c === "\n") {
      if (depth === 0) {
        const last = toks[toks.length - 1];
        if (last && last.kind !== "newline" && last.kind !== "indent" && last.kind !== "dedent") push("newline", "", pos());
        atLineStart = true;
      }
      i++;
      line++;
      lineStart = i;
      continue;
    }
    if (c === " " || c === "\t" || c === "\f") {
      i++;
      continue;
    }
    if (c === "#") {
      while (i < n && text[i] !== "\n") i++;
      continue;
    }
    if (c === "\\" && text[i + 1] === "\n") {
      i += 2;
      line++;
      lineStart = i;
      continue;
    }
    const p = pos();
    // textos, com prefixo opcional (f, r, b, u)
    const pm = /^([rRbBfFuU]{1,2})?('''|"""|'|")/.exec(text.slice(i, i + 5));
    if (pm) {
      const prefix = (pm[1] ?? "").toLowerCase();
      const q = pm[2] as string;
      if (/^(r|b|f|u|rb|br|fr|rf)?$/.test(prefix)) {
        i += (pm[1]?.length ?? 0) + q.length;
        let body = "";
        let closed = false;
        while (i < n) {
          const ch = text[i] as string;
          if (ch === "\\" && i + 1 < n) {
            body += ch + text[i + 1];
            if (text[i + 1] === "\n") {
              line++;
              lineStart = i + 2;
            }
            i += 2;
            continue;
          }
          if (text.startsWith(q, i)) {
            i += q.length;
            closed = true;
            break;
          }
          if (ch === "\n") {
            if (q.length === 1) break;
            line++;
            lineStart = i + 1;
          }
          body += ch;
          i++;
        }
        if (!closed) throw new PyError(p, { pt: "Texto sem aspas de fechamento.", en: "String is missing its closing quote." });
        push("str", "", p, { body, f: prefix.includes("f"), raw: prefix.includes("r"), bytes: prefix.includes("b") });
        continue;
      }
    }
    if (isIdStart(c)) {
      let j = i + 1;
      while (j < n && isIdPart(text[j] as string)) j++;
      push("name", text.slice(i, j), p);
      i = j;
      continue;
    }
    if (isDigit(c) || (c === "." && isDigit(text[i + 1]))) {
      const m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+)/.exec(text.slice(i));
      if (m) {
        push("int", m[0], p);
        i += m[0].length;
        continue;
      }
      const f = /^(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?/.exec(text.slice(i));
      const t = (f?.[0] ?? c) as string;
      if (/^[jJ]/.test(text.slice(i + t.length))) throw new PyError(p, { pt: "Números complexos ainda não são suportados.", en: "Complex numbers are not supported yet." });
      if (/^[A-Za-z_]/.test(text.slice(i + t.length, i + t.length + 1))) throw new PyError(p, { pt: "Número seguido de letras: faltou um operador ou um espaço?", en: "A number followed by letters: a missing operator or space?" });
      push(/[.eE]/.test(t) ? "float" : "int", t, p);
      i += t.length;
      continue;
    }
    const op = OPS.find((o) => text.startsWith(o, i));
    if (op) {
      if ("([{".includes(op)) depth++;
      else if (")]}".includes(op)) depth = Math.max(0, depth - 1);
      push("op", op, p);
      i += op.length;
      continue;
    }
    if (c === "!" || c === "$" || c === "?" || c === "`") {
      throw new PyError(p, { pt: `O caractere "${c}" não faz parte do Python.`, en: `The character "${c}" is not part of Python.` });
    }
    throw new PyError(p, { pt: `Caractere inesperado "${c}".`, en: `Unexpected character "${c}".` });
  }
  const end = pos();
  const last = toks[toks.length - 1];
  if (last && last.kind !== "newline" && last.kind !== "dedent") push("newline", "", end);
  while (indents.length > 1) {
    indents.pop();
    push("dedent", "", end);
  }
  push("eof", "", end);
  return toks;
}
