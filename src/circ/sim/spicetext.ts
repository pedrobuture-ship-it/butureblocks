// Netlist em texto no estilo SPICE → Netlist do motor. Serve aos testes (o mesmo texto vai para o ngspice) e a quem quiser levar um circuito para fora.
import { parseNum } from "../num";
import type { Elem, Netlist, P } from "./engine";

const kv = (s: string): P => {
  const out: P = {};
  for (const m of s.matchAll(/([a-z0-9_]+)\s*=\s*([^\s,()]+)/gi)) {
    const v = parseNum(m[2] as string);
    out[(m[1] as string).toLowerCase()] = v ?? (m[2] as string);
  }
  return out;
};

export function parseSpice(text: string): Netlist {
  const names: string[] = ["0"];
  const index = new Map<string, number>([["0", 0]]);
  const node = (s: string): number => {
    const k = s.toLowerCase();
    if (k === "gnd") return 0;
    let i = index.get(k);
    if (i === undefined) {
      i = names.length;
      names.push(s);
      index.set(k, i);
    }
    return i;
  };
  const models = new Map<string, { kind: string; p: P }>();
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("*") && !l.startsWith("#"));
  for (const l of lines) {
    const m = /^\.model\s+(\S+)\s+(\w+)\s*\(?(.*?)\)?\s*$/i.exec(l);
    if (m) models.set((m[1] as string).toLowerCase(), { kind: (m[2] as string).toLowerCase(), p: kv(m[3] as string) });
  }
  const elems: Elem[] = [];
  for (const l of lines) {
    if (l.startsWith(".")) continue;
    const t = l.split(/\s+/);
    const name = t[0] as string;
    const k = name[0]?.toUpperCase() ?? "";
    const num = (s: string | number | undefined, d = 0): number => (typeof s === "number" ? s : s === undefined ? d : (parseNum(s) ?? d));
    const rest = (n: number): string => t.slice(n).join(" ");
    switch (k) {
      case "R":
        elems.push({ kind: "R", name, nodes: [node(t[1] as string), node(t[2] as string)], p: { r: num(t[3]) } });
        break;
      case "C":
      case "L": {
        const p: P = k === "C" ? { c: num(t[3]) } : { l: num(t[3]) };
        const ic = /ic\s*=\s*(\S+)/i.exec(l);
        if (ic) p.ic = num(ic[1]);
        elems.push({ kind: k, name, nodes: [node(t[1] as string), node(t[2] as string)], p });
        break;
      }
      case "V":
      case "I": {
        const p: P = {};
        const body = rest(3);
        const dc = /(?:^|\s)(?:dc\s+)?(-?[0-9.]+[a-zµ]*)(?=\s|$)/i.exec(body);
        if (dc && !/^sin|^ac/i.test(body)) p.dc = num(dc[1]);
        const ac = /ac\s+(\S+)/i.exec(body);
        if (ac) p.ac = num(ac[1]);
        const sin = /sin\(\s*(\S+)\s+(\S+)\s+(\S+)(?:\s+\S+\s+\S+\s+(\S+))?\s*\)/i.exec(body);
        if (sin) {
          p.wave = "sin";
          p.dc = num(sin[1]);
          p.amp = num(sin[2]);
          p.freq = num(sin[3]);
          if (sin[4]) p.phase = num(sin[4]);
        }
        elems.push({ kind: k, name, nodes: [node(t[1] as string), node(t[2] as string)], p });
        break;
      }
      case "E":
      case "G":
        elems.push({ kind: k, name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string), node(t[4] as string)], p: k === "E" ? { gain: num(t[5]) } : { gm: num(t[5]) } });
        break;
      case "H":
      case "F":
        elems.push({ kind: k, name, nodes: [node(t[1] as string), node(t[2] as string)], p: { ctrl: t[3], ...(k === "H" ? { rm: num(t[4]) } : { gain: num(t[4]) }) } });
        break;
      case "D": {
        const mo = models.get((t[3] ?? "").toLowerCase());
        const p: P = { model: "exp", ...(mo?.p ?? {}) };
        if (mo?.kind === "pwld") p.model = "pwl";
        if (p.cjo !== undefined) p.cj = p.cjo;
        if (p.bv !== undefined) p.vz = p.bv;
        elems.push({ kind: "D", name, nodes: [node(t[1] as string), node(t[2] as string)], p });
        break;
      }
      case "Q": {
        const mo = models.get((t[4] ?? "").toLowerCase());
        const pol = mo?.kind === "pnp" || mo?.kind === "pnps" ? -1 : 1;
        const simple = mo?.kind === "npns" || mo?.kind === "pnps";
        const p: P = simple ? { pol, model: "simple", ...(mo?.p ?? {}) } : { pol, model: "gp", is: mo?.p.is, bf: mo?.p.bf, br: mo?.p.br, va: mo?.p.vaf };
        elems.push({ kind: "Q", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string)], p });
        break;
      }
      case "M": {
        const mo = models.get((t[5] ?? "").toLowerCase());
        const p: P = { pol: mo?.kind === "pmos" ? -1 : 1, vt: Math.abs(num(mo?.p.vto as string | number | undefined, 1)), k: mo?.p.kp ?? 2e-3, lambda: mo?.p.lambda ?? 0 };
        if (typeof mo?.p.kp === "number") p.k = mo.p.kp;
        elems.push({ kind: "M", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string)], p });
        break;
      }
      case "J": {
        const mo = models.get((t[4] ?? "").toLowerCase());
        const vto = typeof mo?.p.vto === "number" ? mo.p.vto : -2;
        const beta = typeof mo?.p.beta === "number" ? mo.p.beta : 1e-3;
        const pol = mo?.kind === "pjf" ? -1 : 1;
        const p: P = { pol, vp: pol === 1 ? vto : -Math.abs(vto), idss: beta * vto * vto, lambda: typeof mo?.p.lambda === "number" ? mo.p.lambda : 0 };
        elems.push({ kind: "J", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string)], p });
        break;
      }
      case "O": // amp-op: O nome in+ in- out [chave=valor …]
        elems.push({ kind: "OA", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string)], p: kv(rest(4)) });
        break;
      case "T": // transformador ideal: T p1 p2 s1 s2 n
        elems.push({ kind: "T", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string), node(t[4] as string)], p: { n: num(t[5], 1) } });
        break;
      case "N": // 555: N gnd trig out reset ctrl thr dis vcc
        elems.push({ kind: "N555", name, nodes: t.slice(1, 9).map(node), p: {} });
        break;
      case "Y": // regulador 78xx: Y nome in out gnd [vreg=5 vdo=2]
        elems.push({ kind: "REG", name, nodes: [node(t[1] as string), node(t[2] as string), node(t[3] as string)], p: kv(rest(4)) });
        break;
      default:
        break;
    }
  }
  return { nodes: names.length, names, elems };
}
