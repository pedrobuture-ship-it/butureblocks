// O documento de um circuito: componentes e fios numa grade, o formato de texto `.cir`, a conectividade e a netlist para o motor.
import { CATALOG, DEFS, LED_COLORS, presetFor, type PropVal } from "./catalog";
import { fmtEng, parseNum } from "./num";
import type { Elem, Netlist, P } from "./sim/engine";

export type Rot = 0 | 1 | 2 | 3;
export interface Part {
  id: string;
  type: string;
  x: number;
  y: number;
  rot: Rot;
  mir: boolean;
  p: Record<string, PropVal>;
}
export interface Wire {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
export interface Doc {
  title: string;
  parts: Part[];
  wires: Wire[];
  an: { tran?: { tstop: number; step: number }; ac?: { f1: number; f2: number; ppd: number } };
}
export const emptyDoc = (): Doc => ({ title: "", parts: [], wires: [], an: {} });

/* ───────── texto ───────── */

/** Número em texto estável para o arquivo: 2.2k, 100u, 4.7. */
export const plain = (v: number): string => {
  if (v === 0) return "0";
  if (!Number.isFinite(v)) return v > 0 ? "1e99" : "-1e99";
  const s = fmtEng(v, 6, false).replace(" ", "").replace("µ", "u");
  return s;
};

const fmtProp = (v: PropVal): string => (typeof v === "number" ? plain(v) : typeof v === "boolean" ? (v ? "1" : "0") : /\s/.test(v) ? v.replace(/\s/g, "_") : v);

export function serialize(doc: Doc): string {
  const out: string[] = [];
  if (doc.title) out.push(`# ${doc.title}`);
  if (doc.an.tran) out.push(`.tran ${plain(doc.an.tran.tstop)} ${plain(doc.an.tran.step)}`);
  if (doc.an.ac) out.push(`.ac ${plain(doc.an.ac.f1)} ${plain(doc.an.ac.f2)} ${doc.an.ac.ppd}`);
  for (const pt of doc.parts) {
    if (pt.type === "LBL") {
      out.push(`@${String(pt.p.name ?? "a")} ${pt.x},${pt.y}`);
      continue;
    }
    const def = DEFS.get(pt.type);
    const { value, ...rest } = pt.p;
    const kv = Object.entries(rest)
      .filter(([k]) => !(def && def.def[k] === rest[k] && k !== "model"))
      .map(([k, v]) => `${k}=${fmtProp(v)}`);
    out.push([pt.id, pt.type, `${pt.x},${pt.y}`, `r${pt.rot * 90}${pt.mir ? "m" : ""}`, ...(value !== undefined ? [fmtProp(value)] : []), ...kv].join(" "));
  }
  for (const w of doc.wires) out.push(`W ${w.x1},${w.y1} ${w.x2},${w.y2}`);
  return `${out.join("\n")}\n`;
}

export interface ParseError {
  line: number;
  pt: string;
  en: string;
}

/** Lê um `.cir`. Os `{nome}` do texto são trocados pelos valores de `subs`. */
export function parseCir(text: string, subs?: Record<string, number>): { doc: Doc; errors: ParseError[] } {
  const doc = emptyDoc();
  const errors: ParseError[] = [];
  const src = subs ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in subs ? plain(subs[k] as number) : m)) : text;
  const err = (line: number, pt: string, en: string) => errors.push({ line, pt, en });
  const pt2 = (s: string): [number, number] | null => {
    const m = /^(-?\d+),(-?\d+)$/.exec(s);
    return m ? [Number(m[1]), Number(m[2])] : null;
  };
  let first = true;
  src.split("\n").forEach((raw, idx) => {
    const ln = idx + 1;
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith("#")) {
      if (first && !doc.title) doc.title = line.replace(/^#\s*/, "");
      first = false;
      return;
    }
    first = false;
    const t = line.replace(/\s+#.*$/, "").split(/\s+/);
    const head = t[0] as string;
    if (head === ".tran") {
      const a = parseNum(t[1] ?? "");
      const b = parseNum(t[2] ?? "");
      if (a && b) doc.an.tran = { tstop: a, step: b };
      else err(ln, ".tran precisa de tempo total e passo.", ".tran needs a total time and a step.");
      return;
    }
    if (head === ".ac") {
      const a = parseNum(t[1] ?? "");
      const b = parseNum(t[2] ?? "");
      if (a && b) doc.an.ac = { f1: a, f2: b, ppd: Number(t[3]) || 20 };
      else err(ln, ".ac precisa de frequência inicial e final.", ".ac needs a start and stop frequency.");
      return;
    }
    if (head === "W") {
      const a = pt2(t[1] ?? "");
      const b = pt2(t[2] ?? "");
      if (!a || !b) return err(ln, "Fio com coordenadas inválidas.", "Wire with invalid coordinates.");
      if (a[0] !== b[0] && a[1] !== b[1]) return err(ln, "Os fios têm de ser retos (horizontais ou verticais).", "Wires must be straight (horizontal or vertical).");
      doc.wires.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
      return;
    }
    if (head.startsWith("@")) {
      const a = pt2(t[1] ?? "");
      if (!a) return err(ln, "Rótulo com coordenadas inválidas.", "Label with invalid coordinates.");
      doc.parts.push({ id: `NET${doc.parts.length + 1}`, type: "LBL", x: a[0], y: a[1], rot: 0, mir: false, p: { name: head.slice(1) } });
      return;
    }
    const type = t[1] ?? "";
    const def = DEFS.get(type);
    if (!def) return err(ln, `Não conheço o componente "${type}".`, `I do not know the component "${type}".`);
    const at = pt2(t[2] ?? "");
    if (!at) return err(ln, `Posição inválida em "${head}".`, `Invalid position in "${head}".`);
    const rm = /^r(0|90|180|270)(m?)$/.exec(t[3] ?? "");
    if (!rm) return err(ln, `Rotação inválida em "${head}" (use r0, r90, r180 ou r270).`, `Invalid rotation in "${head}" (use r0, r90, r180 or r270).`);
    const part: Part = { id: head, type, x: at[0], y: at[1], rot: (Number(rm[1]) / 90) as Rot, mir: rm[2] === "m", p: { ...def.def } };
    for (const tok of t.slice(4)) {
      const eq = tok.indexOf("=");
      if (eq < 0) {
        const n = parseNum(tok);
        if (n === null) {
          err(ln, `Valor inválido "${tok}" em ${head}.`, `Invalid value "${tok}" in ${head}.`);
          continue;
        }
        part.p.value = n;
      } else {
        const k = tok.slice(0, eq);
        const v = tok.slice(eq + 1);
        const n = parseNum(v);
        const cur = def.def[k];
        const pd = def.props.find((q) => q.key === k);
        if (pd?.kind === "bool" || typeof cur === "boolean") part.p[k] = v === "1" || v === "true";
        else if (pd?.kind === "num" && n !== null) part.p[k] = n;
        else part.p[k] = v;
      }
    }
    doc.parts.push(part);
  });
  return { doc, errors };
}

/* ───────── geometria ───────── */

export function rotPoint(x: number, y: number, rot: Rot, mir: boolean): [number, number] {
  const mx = mir ? -x : x;
  switch (rot) {
    case 0:
      return [mx, y];
    case 1:
      return [-y, mx];
    case 2:
      return [-mx, -y];
    default:
      return [y, -mx];
  }
}

export interface WorldPin {
  name: string;
  x: number;
  y: number;
}
export function pinsOf(part: Part): WorldPin[] {
  const def = DEFS.get(part.type);
  if (!def) return [];
  return def.pins.map((p) => {
    const [dx, dy] = rotPoint(p.x, p.y, part.rot, part.mir);
    return { name: p.name, x: part.x + dx, y: part.y + dy };
  });
}

/** Caixa do componente no mundo (grade): [x0, y0, x1, y1]. */
export function boxOf(part: Part): [number, number, number, number] {
  const def = DEFS.get(part.type);
  const w = def?.w ?? 2;
  const h = def?.h ?? 2;
  const pins = def?.pins ?? [];
  const xs = pins.map((p) => p.x);
  const ys = pins.map((p) => p.y);
  let lx0 = Math.min(...xs);
  let lx1 = Math.max(...xs);
  let ly0 = Math.min(...ys);
  let ly1 = Math.max(...ys);
  if (pins.length === 2) {
    if (ly0 === ly1) {
      ly0 -= h / 2;
      ly1 += h / 2;
    } else {
      lx0 -= w / 2;
      lx1 += w / 2;
    }
  } else if (pins.length === 1) {
    lx0 -= part.type === "LBL" ? 1.3 : 0.7;
    lx1 += part.type === "LBL" ? 1.3 : 0.7;
    if (part.type === "LBL") ly0 -= 1.5;
    else ly1 += 1.3;
  } else {
    lx0 = Math.min(lx0, 0);
    ly0 = Math.min(ly0, 0);
    lx1 = Math.max(lx1, w);
    ly1 = Math.max(ly1, h);
  }
  const corners: [number, number][] = [
    [lx0, ly0],
    [lx1, ly1],
  ];
  const px: number[] = [];
  const py: number[] = [];
  for (const [x, y] of corners) {
    const [dx, dy] = rotPoint(x, y, part.rot, part.mir);
    px.push(part.x + dx);
    py.push(part.y + dy);
  }
  return [Math.min(...px), Math.min(...py), Math.max(...px), Math.max(...py)];
}

const onSeg = (px: number, py: number, w: Wire): boolean =>
  px >= Math.min(w.x1, w.x2) && px <= Math.max(w.x1, w.x2) && py >= Math.min(w.y1, w.y2) && py <= Math.max(w.y1, w.y2) && (w.x1 === w.x2 ? px === w.x1 : py === w.y1);

const key = (x: number, y: number): string => `${x},${y}`;

/* ───────── conectividade ───────── */

export interface Conn {
  /** número do nó (0 = terra) de cada ponto da grade com terminal */
  nodeAt: Map<string, number>;
  names: string[];
  nodes: number;
  junctions: [number, number][];
  /** nó de cada pino: pinNode.get(`${part.id}.${pin}`) */
  pinNode: Map<string, number>;
}

export function connect(doc: Doc): Conn {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let r = parent.get(k) ?? k;
    if (!parent.has(k)) parent.set(k, k);
    while (r !== (parent.get(r) ?? r)) r = parent.get(r) as string;
    // compressão
    let c = k;
    while (c !== r) {
      const n = parent.get(c) as string;
      parent.set(c, r);
      c = n;
    }
    return r;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  const terms = new Map<string, [number, number]>();
  const addT = (x: number, y: number) => {
    terms.set(key(x, y), [x, y]);
    find(key(x, y));
  };
  const pinsByPart = new Map<string, WorldPin[]>();
  for (const p of doc.parts) {
    const ps = pinsOf(p);
    pinsByPart.set(p.id, ps);
    for (const q of ps) addT(q.x, q.y);
  }
  for (const w of doc.wires) {
    addT(w.x1, w.y1);
    addT(w.x2, w.y2);
  }
  for (const w of doc.wires) {
    const k0 = key(w.x1, w.y1);
    for (const [k, [x, y]] of terms) if (onSeg(x, y, w)) union(k0, k);
  }
  // rótulos de mesmo nome e terra
  const byLabel = new Map<string, string>();
  let gndKey: string | null = null;
  for (const p of doc.parts) {
    const q = pinsByPart.get(p.id)?.[0];
    if (!q) continue;
    if (p.type === "GND") {
      if (gndKey) union(gndKey, key(q.x, q.y));
      else gndKey = key(q.x, q.y);
    } else if (p.type === "LBL") {
      const name = String(p.p.name ?? "");
      const prev = byLabel.get(name);
      if (prev) union(prev, key(q.x, q.y));
      else byLabel.set(name, key(q.x, q.y));
    }
  }
  // um rótulo "0" ou "gnd" também é o terra
  for (const nm of ["0", "gnd", "GND"]) {
    const k = byLabel.get(nm);
    if (k) {
      if (gndKey) union(gndKey, k);
      else gndKey = k;
    }
  }
  const root = (k: string) => find(k);
  const num = new Map<string, number>();
  const names: string[] = ["0"];
  if (gndKey) num.set(root(gndKey), 0);
  const labelOf = new Map<string, string>();
  for (const [name, k] of byLabel) labelOf.set(root(k), name);
  const order = [...terms.keys()].sort((a, b) => {
    const [ax, ay] = terms.get(a) as [number, number];
    const [bx, by] = terms.get(b) as [number, number];
    return ay - by || ax - bx;
  });
  let auto = 1;
  const nodeAt = new Map<string, number>();
  for (const k of order) {
    const r = root(k);
    let n = num.get(r);
    if (n === undefined) {
      n = names.length;
      num.set(r, n);
      names.push(labelOf.get(r) ?? `n${auto++}`);
    }
    nodeAt.set(k, n);
  }
  // se o nome automático colide com um rótulo, não faz mal: nomes só servem para mostrar e para as perguntas
  const pinNode = new Map<string, number>();
  for (const p of doc.parts) for (const q of pinsByPart.get(p.id) ?? []) pinNode.set(`${p.id}.${q.name}`, nodeAt.get(key(q.x, q.y)) as number);
  // pontos de junção: três ou mais ligações
  const count = new Map<string, number>();
  const bump = (x: number, y: number) => count.set(key(x, y), (count.get(key(x, y)) ?? 0) + 1);
  for (const w of doc.wires) {
    bump(w.x1, w.y1);
    bump(w.x2, w.y2);
    for (const [x, y] of terms.values()) if (onSeg(x, y, w) && !((x === w.x1 && y === w.y1) || (x === w.x2 && y === w.y2))) bump(x, y);
  }
  const pinAt = new Set<string>();
  for (const ps of pinsByPart.values()) for (const q of ps) pinAt.add(key(q.x, q.y));
  const junctions: [number, number][] = [];
  for (const [k, c] of count) {
    const [x, y] = terms.get(k) as [number, number];
    if (c + (pinAt.has(k) ? 1 : 0) >= 3) junctions.push([x, y]);
  }
  return { nodeAt, names, nodes: names.length, junctions, pinNode };
}

/* ───────── netlist ───────── */

export interface Instrument {
  id: string;
  type: "VM" | "SCOPE" | "BODE";
  /** nós dos pinos, na ordem do catálogo */
  nodes: number[];
  p: Record<string, PropVal>;
}
export interface Built {
  nl: Netlist;
  conn: Conn;
  instruments: Instrument[];
  /** erros que impedem simular, no formato [pt, en] */
  problems: [string, string][];
}

const n = (v: PropVal | undefined, d: number): number => (typeof v === "number" ? v : d);

function modelP(part: Part): P {
  const def = DEFS.get(part.type);
  const model = String(part.p.model ?? "");
  const pre = presetFor(part.type, model);
  const out: P = {};
  switch (part.type) {
    case "D":
    case "SD":
    case "BR":
      if (model === "custom") return { model: "pwl", vf: n(part.p.vf, 0.7) };
      return { ...(pre ?? { model: "pwl", vf: 0.7 }) };
    case "Q":
    case "QP":
    case "DARL": {
      const pol = part.type === "QP" ? -1 : 1;
      if (model === "simple" || !pre) return { pol, model: "simple", beta: n(part.p.beta, 100), vbe: n(part.p.vbe, 0.7), vcesat: n(part.p.vcesat, 0.2) };
      return { pol, model: "gp", ...pre };
    }
    case "M":
    case "MP": {
      const base = { ...(pre ?? {}) };
      const custom = model === "generic" || !pre;
      return { pol: part.type === "MP" ? -1 : 1, vt: n(custom ? part.p.vt : (base.vt as number), 1), k: n(custom ? part.p.k : (base.k as number), 2e-3), lambda: n(custom ? part.p.lambda : (base.lambda as number), 0), cgs: base.cgs, cgd: base.cgd };
    }
    case "J":
    case "JP": {
      const base = { ...(pre ?? {}) };
      const custom = model === "generic" || !pre;
      const vp = n(custom ? part.p.vp : (base.vp as number), -2);
      return { pol: part.type === "JP" ? -1 : 1, vp: -Math.abs(vp), idss: n(custom ? part.p.idss : (base.idss as number), 5e-3), lambda: n(custom ? part.p.lambda : (base.lambda as number), 0), cgs: base.cgs, cgd: base.cgd };
    }
    case "OA": {
      const o: P = { ...(pre ?? {}) };
      for (const k of ["a0", "gbw", "vhi", "vlo", "vos"] as const) if (typeof part.p[k] === "number") o[k] = part.p[k] as number;
      return o;
    }
    default:
      void def;
      return out;
  }
}

export function buildNetlist(doc: Doc): Built {
  const conn = connect(doc);
  const names = conn.names.slice();
  let count = conn.nodes;
  const alloc = (nm: string): number => {
    names.push(nm);
    return count++;
  };
  const elems: Elem[] = [];
  const instruments: Instrument[] = [];
  const problems: [string, string][] = [];
  const hasGnd = doc.parts.some((p) => p.type === "GND") || doc.parts.some((p) => p.type === "LBL" && ["0", "gnd", "GND"].includes(String(p.p.name)));
  if (doc.parts.length > 0 && !hasGnd) problems.push(["Falta o terra (GND): sem ele não há como medir tensões.", "The ground (GND) is missing: without it, there is nothing to measure voltages against."]);
  const used = new Set<string>();
  for (const part of doc.parts) {
    if (used.has(part.id) && part.type !== "LBL") problems.push([`Há dois componentes chamados ${part.id}.`, `Two components are named ${part.id}.`]);
    used.add(part.id);
    const N = (pin: string): number => conn.pinNode.get(`${part.id}.${pin}`) ?? 0;
    const id = part.id;
    const push = (kind: string, name: string, nodes: number[], p: P) => elems.push({ kind, name, nodes, p });
    const v = part.p.value;
    switch (part.type) {
      case "R":
        push("R", id, [N("a"), N("b")], { r: n(v, 1000) });
        break;
      case "POT": {
        const pos = Math.min(Math.max(n(part.p.pos, 0.5), 0.001), 0.999);
        push("R", `${id}.a`, [N("a"), N("w")], { r: n(v, 1e4) * pos });
        push("R", `${id}.b`, [N("w"), N("b")], { r: n(v, 1e4) * (1 - pos) });
        break;
      }
      case "C":
      case "CP":
        push("C", id, [N("a"), N("b")], { c: n(v, 1e-6), ic: typeof part.p.ic === "number" ? part.p.ic : undefined });
        break;
      case "L":
        push("L", id, [N("a"), N("b")], { l: n(v, 1e-3), ic: typeof part.p.ic === "number" ? part.p.ic : undefined });
        break;
      case "T":
        push("T", id, [N("p1"), N("p2"), N("s1"), N("s2")], { n: n(v, 1) });
        break;
      case "TC":
        push("T", `${id}.a`, [N("p1"), N("p2"), N("s1"), N("sc")], { n: 2 * n(v, 1) });
        push("T", `${id}.b`, [N("p1"), N("p2"), N("sc"), N("s2")], { n: 2 * n(v, 1) });
        break;
      case "SW":
        push("SW", id, [N("a"), N("b")], { closed: part.p.closed !== false });
        break;
      case "V":
        push("V", id, [N("a"), N("b")], { dc: n(v, 0), ac: n(part.p.ac, 0) });
        break;
      case "VG":
        push("V", id, [N("a"), N("b")], { dc: n(v, 0), wave: String(part.p.wave ?? "sin"), amp: n(part.p.amp, 1), freq: n(part.p.freq, 1000), duty: n(part.p.duty, 0.5), phase: n(part.p.phase, 0), ac: n(part.p.ac, 1) });
        break;
      case "I":
        push("I", id, [N("a"), N("b")], { dc: n(v, 0), ac: n(part.p.ac, 0) });
        break;
      case "E":
        push("E", id, [N("op"), N("on"), N("cp"), N("cn")], { gain: n(v, 1) });
        break;
      case "G":
        push("G", id, [N("op"), N("on"), N("cp"), N("cn")], { gm: n(v, 1e-3) });
        break;
      case "H":
        push("H", id, [N("a"), N("b")], { rm: n(v, 1000), ctrl: String(part.p.ctrl ?? "") });
        break;
      case "F":
        push("F", id, [N("a"), N("b")], { gain: n(v, 1), ctrl: String(part.p.ctrl ?? "") });
        break;
      case "D":
      case "SD":
        push("D", id, [N("a"), N("b")], modelP(part));
        break;
      case "LED": {
        const vf = LED_COLORS.find((c) => c.id === part.p.color)?.vf ?? 1.8;
        push("D", id, [N("a"), N("b")], part.p.real ? { model: "exp", vf, n: 2 } : { model: "pwl", vf });
        break;
      }
      case "Z": {
        const vz = n(v, 5.1);
        push("D", id, [N("a"), N("b")], part.p.real ? { model: "exp", vf: 0.7, n: 1, vz } : { model: "pwl", vf: 0.7, vz });
        break;
      }
      case "BR": {
        const mp = modelP(part);
        push("D", `${id}.d1`, [N("ac1"), N("pos")], mp);
        push("D", `${id}.d2`, [N("ac2"), N("pos")], mp);
        push("D", `${id}.d3`, [N("neg"), N("ac1")], mp);
        push("D", `${id}.d4`, [N("neg"), N("ac2")], mp);
        break;
      }
      case "Q":
      case "QP":
        push("Q", id, [N("c"), N("b"), N("e")], modelP(part));
        break;
      case "DARL": {
        const mid = alloc(`${id}.m`);
        const mp = modelP(part);
        push("Q", `${id}.1`, [N("c"), N("b"), mid], mp);
        push("Q", `${id}.2`, [N("c"), mid, N("e")], mp);
        break;
      }
      case "M":
      case "MP":
        push("M", id, [N("d"), N("g"), N("s")], modelP(part));
        break;
      case "J":
      case "JP":
        push("J", id, [N("d"), N("g"), N("s")], modelP(part));
        break;
      case "OA":
        push("OA", id, [N("inp"), N("inn"), N("out")], modelP(part));
        break;
      case "REG":
        push("REG", id, [N("in"), N("out"), N("gnd")], { vreg: n(v, 5), vdo: n(part.p.vdo, 2) });
        break;
      case "N555": {
        // RESET solto = ligado ao Vcc (como o pull-up interno)
        const rstNode = N("rst");
        const rp = pinsOf(part).find((q) => q.name === "rst");
        let sharing = 0;
        for (const q of doc.parts) for (const pin of DEFS.get(q.type)?.pins ?? []) if (conn.pinNode.get(`${q.id}.${pin.name}`) === rstNode) sharing++;
        const wired = !!rp && doc.wires.some((w) => onSeg(rp.x, rp.y, w));
        push("N555", id, [N("gnd"), N("trig"), N("out"), sharing > 1 || wired ? rstNode : N("vcc"), N("ctrl"), N("thr"), N("dis"), N("vcc")], {});
        break;
      }
      case "AM":
        push("AM", id, [N("a"), N("b")], {});
        break;
      case "VM":
        instruments.push({ id, type: "VM", nodes: [N("a"), N("b")], p: part.p });
        break;
      case "SCOPE":
        instruments.push({ id, type: "SCOPE", nodes: [N("ch1"), N("ch2")], p: part.p });
        break;
      case "BODE":
        instruments.push({ id, type: "BODE", nodes: [N("in"), N("out")], p: part.p });
        break;
      default:
        break;
    }
  }
  for (const e of elems) {
    if ((e.kind === "H" || e.kind === "F") && !elems.some((x) => x.name === e.p.ctrl && (x.kind === "V" || x.kind === "AM"))) problems.push([`${e.name} precisa de uma fonte de tensão ou amperímetro chamado "${String(e.p.ctrl)}".`, `${e.name} needs a voltage source or ammeter named "${String(e.p.ctrl)}".`]);
  }
  return { nl: { nodes: count, names, elems }, conn, instruments, problems };
}

export { CATALOG };
