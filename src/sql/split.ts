// Divide um script SQL em instruções, respeitando textos, identificadores entre aspas, comentários e `$$ … $$`.
export interface Stmt {
  from: number;
  to: number;
  sql: string;
}

/** Instruções do script (sem o `;` final). Instruções vazias ou só de comentário são descartadas. */
export function splitSql(text: string): Stmt[] {
  const out: Stmt[] = [];
  let start = 0;
  let i = 0;
  let real = false;
  const flush = (end: number) => {
    const sql = text.slice(start, end).trim();
    if (real && sql) {
      const from = start + (text.slice(start, end).length - text.slice(start, end).trimStart().length);
      out.push({ from, to: from + sql.length, sql });
    }
    start = end + 1;
    real = false;
  };
  while (i < text.length) {
    const c = text[i] as string;
    const n = text[i + 1];
    if (c === "-" && n === "-") {
      while (i < text.length && text[i] !== "\n") i++;
    } else if (c === "/" && n === "*") {
      const e = text.indexOf("*/", i + 2);
      i = e < 0 ? text.length : e + 2;
    } else if (c === "'" || c === '"') {
      real = true;
      i++;
      while (i < text.length) {
        if (text[i] === c) {
          if (text[i + 1] === c) i += 2;
          else break;
        } else i++;
      }
      i++;
    } else if (c === "$") {
      const m = /^\$([A-Za-z_]\w*)?\$/.exec(text.slice(i));
      if (m) {
        real = true;
        const e = text.indexOf(m[0], i + m[0].length);
        i = e < 0 ? text.length : e + m[0].length;
      } else {
        real = true;
        i++;
      }
    } else if (c === ";") {
      flush(i);
      i++;
    } else {
      if (!/\s/.test(c)) real = true;
      i++;
    }
  }
  flush(text.length);
  return out;
}

/** A instrução em que o cursor está (ou a mais próxima antes dele). */
export function stmtAt(text: string, pos: number): Stmt | null {
  const all = splitSql(text);
  if (!all.length) return null;
  const hit = all.find((s) => pos >= s.from && pos <= s.to + 1);
  if (hit) return hit;
  const before = [...all].reverse().find((s) => s.to < pos);
  return before ?? (all[0] as Stmt);
}

/** O código sem comentários e sem o conteúdo dos textos: serve para procurar palavras (`JOIN`, `DISTINCT`…). */
export function stripSql(text: string): string {
  let o = "";
  let i = 0;
  while (i < text.length) {
    const c = text[i] as string;
    const n = text[i + 1];
    if (c === "-" && n === "-") {
      while (i < text.length && text[i] !== "\n") i++;
    } else if (c === "/" && n === "*") {
      const e = text.indexOf("*/", i + 2);
      i = e < 0 ? text.length : e + 2;
    } else if (c === "'") {
      i++;
      while (i < text.length) {
        if (text[i] === "'") {
          if (text[i + 1] === "'") i += 2;
          else break;
        } else i++;
      }
      i++;
      o += "''";
    } else {
      o += c;
      i++;
    }
  }
  return o;
}
