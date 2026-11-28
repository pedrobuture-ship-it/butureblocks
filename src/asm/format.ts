// Formatador de assembly: rótulos na coluna 0, instruções recuadas, operandos e comentários alinhados.
// Só espaços mudam (confere no final) e nenhuma linha é criada ou removida: breakpoints seguem no lugar.
import { parseLine } from "./isa";

const INDENT = 4;
const OP_WIDTH = 8;
const COMMENT_COL = 36;

const STR = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/;

/** Remove os espaços de fora de aspas; o texto dentro de aspas é conteúdo e fica intacto. */
const noSpace = (s: string): string =>
  s
    .split(STR)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\s+/g, "")))
    .join("");

function tidyOperand(o: string): string {
  return o
    .split(STR)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\s+/g, " ").replace(/\[\s+/g, "[").replace(/\s+\]/g, "]")))
    .join("");
}

const joinOperands = (ops: string[]): string => ops.map(tidyOperand).join(", ");

function formatLine(raw: string): string {
  const line = raw.replace(/\s+$/, "");
  if (line.trim() === "") return "";
  // várias instruções com ';' ou texto estranho: só tira espaço do fim
  if (/;/.test(line.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/#.*$/, ""))) return line;
  const p = parseLine(line);
  if (p.op === undefined && p.label === undefined) {
    // só comentário: recuo 0 ou 4 conforme o original
    const lead = /^\s*/.exec(line)?.[0].length ?? 0;
    return `${" ".repeat(lead >= 2 ? INDENT : 0)}${(p.comment ?? "").trim()}`;
  }
  let code = "";
  if (p.label !== undefined) {
    code = `${p.label}:`;
    if (p.op !== undefined) code += " ";
  }
  if (p.op !== undefined) {
    const ops = joinOperands(p.operands);
    if (p.label === undefined) code = " ".repeat(INDENT);
    code += p.op;
    if (ops) code += `${" ".repeat(Math.max(1, OP_WIDTH - p.op.length))}${ops}`;
  }
  if (p.comment) {
    const pad = Math.max(2, COMMENT_COL - code.length);
    code += `${" ".repeat(pad)}${p.comment.trim()}`;
  }
  return code;
}

/** Devolve o código formatado. Lança erro se algo além de espaços mudaria (não deveria acontecer). */
export function formatAsm(src: string): string {
  const out = src
    .split("\n")
    .map((l) => formatLine(l.replace(/\r$/, "")))
    .join("\n");
  // proteção: o formatador nunca pode mudar o conteúdo, só o espaçamento
  if (noSpace(out) !== noSpace(src)) throw new Error("o formatador de assembly alteraria o conteúdo; nada foi mudado");
  return out;
}
