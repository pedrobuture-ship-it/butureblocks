// O formato `.mer`: o modelo entidade-relacionamento em texto. O desenho e o mapeamento para tabelas leem este mesmo texto.
//   entidade Cliente (id PK, nome, email UNICO, telefones MULTI, endereco(rua, numero))
//   fraca Item (seq PK_PARCIAL, quantidade) dono Pedido
//   rel faz Cliente (0,N) -- Pedido (1,1) [atributo, outro]
//   espec Pessoa -> Cliente, Funcionario total disjunta
//   @pos Cliente (4,2)
export interface Attr {
  name: string;
  type?: string;
  pk: boolean;
  partial: boolean;
  unique: boolean;
  multi: boolean;
  derived: boolean;
  parts?: Attr[];
}
export interface Entity {
  name: string;
  weak: boolean;
  owner?: string;
  attrs: Attr[];
  line: number;
}
export interface End {
  entity: string;
  min: 0 | 1;
  max: "1" | "N";
}
export interface Rel {
  name: string;
  a: End;
  b: End;
  attrs: Attr[];
  line: number;
}
export interface Spec {
  parent: string;
  children: string[];
  total: boolean;
  disjoint: boolean;
}
export interface Model {
  entities: Entity[];
  rels: Rel[];
  specs: Spec[];
  pos: Record<string, [number, number]>;
  errors: { line: number; msg: string }[];
}

const FLAG: Record<string, keyof Pick<Attr, "pk" | "partial" | "unique" | "multi" | "derived">> = {
  PK: "pk", PK_PARCIAL: "partial", PARTIAL_PK: "partial", UNICO: "unique", UNIQUE: "unique", MULTI: "multi", DERIVADO: "derived", DERIVED: "derived",
};

function splitTop(s: string): string[] {
  const out: string[] = [];
  let d = 0;
  let cur = "";
  for (const c of s) {
    if (c === "(") d++;
    if (c === ")") d--;
    if (c === "," && d === 0) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

export function parseAttr(t: string): Attr {
  const comp = /^(\w+)\s*\((.*)\)$/.exec(t);
  const a: Attr = { name: "", pk: false, partial: false, unique: false, multi: false, derived: false };
  if (comp) {
    a.name = comp[1] as string;
    a.parts = splitTop(comp[2] as string).map(parseAttr);
    return a;
  }
  const words = t.split(/\s+/);
  const head = (words.shift() as string).split(":");
  a.name = head[0] as string;
  if (head[1]) a.type = head[1];
  for (const w of words) {
    const f = FLAG[w.toUpperCase()];
    if (f) a[f] = true;
  }
  return a;
}

export function parseMer(text: string): Model {
  const m: Model = { entities: [], rels: [], specs: [], pos: {}, errors: [] };
  text.split("\n").forEach((raw, i) => {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) return;
    const n = i + 1;
    let r: RegExpExecArray | null;
    if ((r = /^(entidade|entity|fraca|weak)\s+(\w+)\s*\((.*)\)\s*(?:(?:dono|owner)\s+(\w+))?$/i.exec(line))) {
      m.entities.push({ name: r[2] as string, weak: /^(fraca|weak)$/i.test(r[1] as string), ...(r[4] ? { owner: r[4] } : {}), attrs: splitTop(r[3] as string).map(parseAttr), line: n });
    } else if ((r = /^rel\s+(\w+)\s+(\w+)\s*\(\s*([01])\s*,\s*([1nN*])\s*\)\s*--\s*(\w+)\s*\(\s*([01])\s*,\s*([1nN*])\s*\)\s*(?:\[(.*)\])?$/.exec(line))) {
      const mx = (s: string): "1" | "N" => (s === "1" ? "1" : "N");
      m.rels.push({ name: r[1] as string, a: { entity: r[2] as string, min: Number(r[3]) as 0 | 1, max: mx(r[4] as string) }, b: { entity: r[5] as string, min: Number(r[6]) as 0 | 1, max: mx(r[7] as string) }, attrs: r[8] ? splitTop(r[8]).map(parseAttr) : [], line: n });
    } else if ((r = /^(?:espec|isa)\s+(\w+)\s*->\s*([\w\s,]+?)\s*(total|parcial|partial)?\s*(disjunta|disjoint|sobreposta|overlap)?$/i.exec(line))) {
      m.specs.push({ parent: r[1] as string, children: (r[2] as string).split(",").map((x) => x.trim()).filter(Boolean), total: /total/i.test(r[3] ?? ""), disjoint: !/sobreposta|overlap/i.test(r[4] ?? "") });
    } else if ((r = /^@pos\s+(\w+)\s*\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/.exec(line))) {
      m.pos[r[1] as string] = [Number(r[2]), Number(r[3])];
    } else m.errors.push({ line: n, msg: `não entendi: ${line}` });
  });
  const names = new Set(m.entities.map((e) => e.name));
  for (const e of m.entities) if (e.weak && (!e.owner || !names.has(e.owner))) m.errors.push({ line: e.line, msg: `a entidade fraca ${e.name} precisa de "dono" existente` });
  for (const r of m.rels) for (const x of [r.a, r.b]) if (!names.has(x.entity)) m.errors.push({ line: r.line, msg: `a entidade ${x.entity} não existe` });
  for (const s of m.specs) for (const x of [s.parent, ...s.children]) if (!names.has(x)) m.errors.push({ line: 0, msg: `a entidade ${x} (espec) não existe` });
  const seen = new Set<string>();
  for (const e of m.entities) {
    if (seen.has(e.name)) m.errors.push({ line: e.line, msg: `entidade repetida: ${e.name}` });
    seen.add(e.name);
  }
  return m;
}

/** Grava (ou troca) a linha `@pos` da entidade. */
export function setPos(text: string, name: string, x: number, y: number): string {
  const line = `@pos ${name} (${x},${y})`;
  const re = new RegExp(`^@pos\\s+${name}\\s*\\(.*\\)\\s*$`, "m");
  if (re.test(text)) return text.replace(re, line);
  return `${text.replace(/\n*$/, "\n")}${line}\n`;
}
