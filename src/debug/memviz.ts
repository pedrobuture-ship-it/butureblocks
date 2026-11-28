// Interpreta o texto de valores do GDB (ex.: "{1, 2, 3}", "{x = 1, y = 2}", "0x7ffe… \"abc\"")
// numa árvore que a visualização de memória sabe desenhar.

export type Node =
  | { kind: "scalar"; text: string }
  | { kind: "pointer"; addr: string; text: string; str?: string }
  | { kind: "array"; items: Node[] }
  | { kind: "struct"; fields: { name: string; value: Node }[] };

const HEX = /^(?:\([^)]*\)\s*)?(0x[0-9a-fA-F]+)(?:\s+<[^>]*>)?(?:\s+("(?:[^"\\]|\\.)*"))?$/;

class P {
  i = 0;
  constructor(readonly s: string) {}
  ws(): void {
    while (this.s[this.i] === " ") this.i++;
  }
}

function parseNode(p: P): Node {
  p.ws();
  if (p.s[p.i] === "{") {
    p.i++;
    p.ws();
    const items: Node[] = [];
    const fields: { name: string; value: Node }[] = [];
    let isStruct = false;
    while (p.i < p.s.length && p.s[p.i] !== "}") {
      p.ws();
      const m = /^([A-Za-z_]\w*) = /.exec(p.s.slice(p.i));
      if (m) {
        isStruct = true;
        p.i += m[0].length;
        fields.push({ name: m[1] ?? "", value: parseNode(p) });
      } else {
        const n = parseNode(p);
        // "0 <repeats 15 times>" expande para uma célula especial
        const rep = /^\s*<repeats (\d+) times>/.exec(p.s.slice(p.i));
        if (rep) {
          p.i += rep[0].length;
          const count = Math.min(Number(rep[1]), 64);
          for (let k = 0; k < count; k++) items.push(n);
        } else items.push(n);
      }
      p.ws();
      if (p.s[p.i] === ",") p.i++;
      p.ws();
    }
    p.i++;
    return isStruct ? { kind: "struct", fields } : { kind: "array", items };
  }
  // escalar: lê até vírgula/chave no nível atual, respeitando aspas
  const start = p.i;
  let inStr = false;
  let inChr = false;
  while (p.i < p.s.length) {
    const c = p.s[p.i];
    if (c === "\\" && (inStr || inChr)) {
      p.i += 2;
      continue;
    }
    if (c === '"' && !inChr) inStr = !inStr;
    else if (c === "'" && !inStr) inChr = !inChr;
    else if (!inStr && !inChr && (c === "," || c === "}")) break;
    else if (!inStr && !inChr && c === "<" && p.s.startsWith("<repeats", p.i)) break;
    p.i++;
  }
  return leaf(p.s.slice(start, p.i).trim());
}

function leaf(text: string): Node {
  const m = HEX.exec(text);
  if (m) return { kind: "pointer", addr: m[1] ?? "", text, str: m[2] };
  // char[] impresso como string: "abc", '\000' <repeats 7 times>
  return { kind: "scalar", text };
}

export function parseGdbValue(value: string): Node {
  const v = value.trim();
  // string de char[]: "abc", '\000' <repeats N times>  → trata como uma string só
  if (v.startsWith('"')) return { kind: "scalar", text: v };
  const node = parseNode(new P(v));
  return node;
}

/** Endereço numérico (BigInt) de uma string "0x…", ou null. */
export function addrOf(text: string): bigint | null {
  const m = /0x[0-9a-fA-F]+/.exec(text);
  if (!m) return null;
  try {
    return BigInt(m[0]);
  } catch {
    return null;
  }
}
