// Parser mínimo do GDB/MI (https://sourceware.org/gdb/current/onlinedocs/gdb.html/GDB_002fMI-Output-Syntax.html)

export type MiValue = string | MiValue[] | { [key: string]: MiValue };

export interface MiRecord {
  kind: "result" | "exec" | "notify" | "status" | "console" | "log" | "target" | "prompt" | "unknown";
  token?: number;
  cls?: string;
  data?: { [key: string]: MiValue };
  text?: string;
}

class Cursor {
  i = 0;
  constructor(readonly s: string) {}
  peek(): string {
    return this.s[this.i] ?? "";
  }
  eof(): boolean {
    return this.i >= this.s.length;
  }
}

function parseCString(c: Cursor): string {
  let out = "";
  c.i++; // aspas de abertura
  while (!c.eof()) {
    const ch = c.s[c.i++] ?? "";
    if (ch === '"') return out;
    if (ch === "\\") {
      const n = c.s[c.i++] ?? "";
      if (n === "n") out += "\n";
      else if (n === "t") out += "\t";
      else if (n >= "0" && n <= "7") {
        let oct = n;
        while (oct.length < 3 && (c.peek() >= "0" && c.peek() <= "7") && c.peek() !== "") oct += c.s[c.i++];
        out += String.fromCharCode(parseInt(oct, 8));
      } else out += n;
    } else out += ch;
  }
  return out;
}

function parseValue(c: Cursor): MiValue {
  const ch = c.peek();
  if (ch === '"') return parseCString(c);
  if (ch === "{") {
    c.i++;
    const obj: { [key: string]: MiValue } = {};
    while (!c.eof() && c.peek() !== "}") {
      const [k, v] = parsePair(c);
      obj[k] = v;
      if (c.peek() === ",") c.i++;
    }
    c.i++;
    return obj;
  }
  if (ch === "[") {
    c.i++;
    const arr: MiValue[] = [];
    while (!c.eof() && c.peek() !== "]") {
      // lista pode conter valores soltos ou pares chave=valor
      const save = c.i;
      let j = c.i;
      while (j < c.s.length && /[\w-]/.test(c.s[j] ?? "")) j++;
      if (j > c.i && c.s[j] === "=") {
        c.i = save;
        const [k, v] = parsePair(c);
        arr.push({ [k]: v });
      } else arr.push(parseValue(c));
      if (c.peek() === ",") c.i++;
    }
    c.i++;
    return arr;
  }
  return "";
}

function parsePair(c: Cursor): [string, MiValue] {
  let k = "";
  while (!c.eof() && c.peek() !== "=") k += c.s[c.i++];
  c.i++; // '='
  return [k, parseValue(c)];
}

function parseResults(c: Cursor): { [key: string]: MiValue } {
  const out: { [key: string]: MiValue } = {};
  while (!c.eof()) {
    if (c.peek() === ",") {
      c.i++;
      continue;
    }
    const [k, v] = parsePair(c);
    if (k) out[k] = v;
  }
  return out;
}

export function parseMi(line: string): MiRecord {
  const l = line.trim();
  if (l === "(gdb)" || l === "") return { kind: "prompt" };
  const m = /^(\d*)([\^*=+~@&])(.*)$/.exec(l);
  if (!m) return { kind: "unknown", text: l };
  const token = m[1] ? Number(m[1]) : undefined;
  const sigil = m[2];
  const rest = m[3] ?? "";
  if (sigil === "~" || sigil === "@" || sigil === "&") {
    const text = rest.startsWith('"') ? parseCString(new Cursor(rest)) : rest;
    return { kind: sigil === "~" ? "console" : sigil === "@" ? "target" : "log", text };
  }
  const comma = rest.indexOf(",");
  const cls = comma < 0 ? rest : rest.slice(0, comma);
  const data = comma < 0 ? {} : parseResults(new Cursor(rest.slice(comma + 1)));
  const kind = sigil === "^" ? "result" : sigil === "*" ? "exec" : sigil === "=" ? "notify" : "status";
  return { kind, token, cls, data };
}

export function asString(v: MiValue | undefined): string {
  return typeof v === "string" ? v : "";
}
export function asObject(v: MiValue | undefined): { [key: string]: MiValue } {
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
export function asList(v: MiValue | undefined): MiValue[] {
  return Array.isArray(v) ? v : [];
}
