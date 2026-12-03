/* eslint-disable @typescript-eslint/no-unused-vars */
// Simulador de circuitos: análise nodal modificada (MNA) com Newton-Raphson para os componentes não lineares
// e iteração de estados para os modelos lineares por partes (diodo ideal, transistor simples, amp-op com saturação).
import { luSolve, luSolveC } from "./linalg";

export type P = Record<string, number | string | boolean | undefined>;
export interface Elem {
  kind: string;
  name: string;
  nodes: number[];
  p: P;
}
/** `nodes` conta o terra (nó 0). `names[i]` é o nome do nó i. */
export interface Netlist {
  nodes: number;
  names: string[];
  elems: Elem[];
}

export const VT = 0.025852;
const GMIN = 1e-12;
const TWO_PI = 2 * Math.PI;

const nm = (v: unknown, d: number): number => (typeof v === "number" && !Number.isNaN(v) ? v : d);

/* ───────────── contexto de montagem ───────────── */

type Mode = "dc" | "tran" | "ac";
interface Ctx {
  mode: Mode;
  n: number;
  x: Float64Array;
  A: Float64Array;
  Ai: Float64Array | null;
  b: Float64Array;
  bi: Float64Array | null;
  t: number;
  h: number;
  order: 1 | 2;
  w: number;
  scale: number;
  limited: boolean;
  /** a transitória começa das condições iniciais (ic) dos capacitores e indutores */
  uic: boolean;
}

const ix = (node: number): number => node - 1;
const add = (c: Ctx, r: number, k: number, v: number): void => {
  if (r >= 0 && k >= 0) c.A[r * c.n + k] = (c.A[r * c.n + k] as number) + v;
};
const addI = (c: Ctx, r: number, k: number, v: number): void => {
  if (r >= 0 && k >= 0 && c.Ai) c.Ai[r * c.n + k] = (c.Ai[r * c.n + k] as number) + v;
};
const rhs = (c: Ctx, r: number, v: number): void => {
  if (r >= 0) c.b[r] = (c.b[r] as number) + v;
};
const cond = (c: Ctx, a: number, b: number, g: number): void => {
  add(c, a, a, g);
  add(c, b, b, g);
  add(c, a, b, -g);
  add(c, b, a, -g);
};
const condI = (c: Ctx, a: number, b: number, g: number): void => {
  addI(c, a, a, g);
  addI(c, b, b, g);
  addI(c, a, b, -g);
  addI(c, b, a, -g);
};
const vOf = (c: Ctx, node: number): number => (node === 0 ? 0 : (c.x[node - 1] as number));
const vx = (x: Float64Array, node: number): number => (node === 0 ? 0 : (x[node - 1] as number));

/** Valor de uma fonte (tensão ou corrente) no instante t; t = null é o ponto de operação (só o nível DC). */
export function waveAt(p: P, t: number | null): number {
  const dc = nm(p.dc, 0);
  const w = p.wave as string | undefined;
  if (t === null || !w || w === "dc") return dc;
  const f = nm(p.freq, 1000);
  const amp = nm(p.amp, 1);
  const ph = nm(p.phase, 0) / 360;
  const duty = nm(p.duty, 0.5);
  const fr = (((t * f + ph) % 1) + 1) % 1;
  if (w === "sin") return dc + amp * Math.sin(TWO_PI * (t * f + ph));
  if (w === "square") return dc + (fr < duty ? amp : -amp);
  if (w === "pulse") return fr < duty ? dc + amp : dc;
  if (w === "tri") return dc + amp * (fr < 0.25 ? 4 * fr : fr < 0.75 ? 2 - 4 * fr : 4 * fr - 4);
  return dc;
}

/* ───────────── dispositivos ───────────── */

abstract class Dev {
  b0 = 0;
  nb = 0;
  nl = false;
  pwl = false;
  constructor(public el: Elem) {}
  get nodes(): number[] {
    return this.el.nodes;
  }
  bi(k: number, base: number): number {
    return base + this.b0 + k;
  }
  abstract stamp(c: Ctx, nbase: number): void;
  /** Passo da transitória aceito: guarda o estado. */
  accept(_c: Ctx, _nbase: number): void {}
  /** Começo da análise transitória: guarda o estado do ponto de operação. */
  initTran(_x: Float64Array, _nbase: number): void {}
  /** Quanto o estado atual do modelo linear por partes está errado na solução x (> 0: precisa mudar). */
  violation(_c: Ctx, _x: Float64Array, _nbase: number): number {
    return 0;
  }
  flip(_c: Ctx, _x: Float64Array, _nbase: number): void {}
  resetState(): void {}
  /** Correntes que entram no dispositivo por cada terminal. */
  terms(_c: Ctx, _x: Float64Array, _nbase: number): number[] {
    return [];
  }
  /** Corrente complexa que entra pelo primeiro terminal (só passivos e fontes de tensão). */
  acTerm0(_xr: Float64Array, _xi: Float64Array, _w: number, _nbase: number): [number, number] | null {
    return null;
  }
  region(_x: Float64Array, _nbase: number): string | undefined {
    return undefined;
  }
  /** Parâmetros de pequenos sinais no ponto de operação. */
  small(_x: Float64Array, _nbase: number): Record<string, number> | undefined {
    return undefined;
  }
}

class Res extends Dev {
  g(): number {
    return 1 / Math.max(nm(this.el.p.r, 1e3), 1e-9);
  }
  override stamp(c: Ctx): void {
    const [a, b] = this.nodes as [number, number];
    cond(c, ix(a), ix(b), this.g());
  }
  override terms(_c: Ctx, x: Float64Array): number[] {
    const [a, b] = this.nodes as [number, number];
    const i = (vx(x, a) - vx(x, b)) * this.g();
    return [i, -i];
  }
  override acTerm0(xr: Float64Array, xi: Float64Array): [number, number] {
    const [a, b] = this.nodes as [number, number];
    return [(vx(xr, a) - vx(xr, b)) * this.g(), (vx(xi, a) - vx(xi, b)) * this.g()];
  }
}

class Switch extends Res {
  override g(): number {
    return this.el.p.closed === false || this.el.p.closed === 0 ? 1e-9 : 1e3;
  }
}

class Cap extends Dev {
  vn = 0;
  vn1 = 0;
  k(c: Ctx): number {
    return ((c.order === 2 ? 1.5 : 1) * nm(this.el.p.c, 1e-6)) / c.h;
  }
  ieq(c: Ctx): number {
    const C = nm(this.el.p.c, 1e-6);
    return c.order === 2 ? (C / c.h) * (2 * this.vn - 0.5 * this.vn1) : (C / c.h) * this.vn;
  }
  override stamp(c: Ctx): void {
    const [a, b] = this.nodes as [number, number];
    if (c.mode === "ac") condI(c, ix(a), ix(b), c.w * nm(this.el.p.c, 1e-6));
    else if (c.mode === "dc") {
      if (c.uic && typeof this.el.p.ic === "number") {
        cond(c, ix(a), ix(b), 1e6);
        rhs(c, ix(a), 1e6 * this.el.p.ic);
        rhs(c, ix(b), -1e6 * this.el.p.ic);
      }
    } else if (c.mode === "tran") {
      cond(c, ix(a), ix(b), this.k(c));
      const q = this.ieq(c);
      rhs(c, ix(a), q);
      rhs(c, ix(b), -q);
    }
  }
  override initTran(x: Float64Array): void {
    const [a, b] = this.nodes as [number, number];
    const ic = this.el.p.ic;
    this.vn = this.vn1 = typeof ic === "number" ? ic : vx(x, a) - vx(x, b);
  }
  override accept(c: Ctx): void {
    const [a, b] = this.nodes as [number, number];
    this.vn1 = this.vn;
    this.vn = vOf(c, a) - vOf(c, b);
  }
  override terms(c: Ctx, x: Float64Array): number[] {
    if (c.mode !== "tran") return [0, 0];
    const [a, b] = this.nodes as [number, number];
    const i = this.k(c) * (vx(x, a) - vx(x, b)) - this.ieq(c);
    return [i, -i];
  }
  override acTerm0(xr: Float64Array, xi: Float64Array, w: number): [number, number] {
    const [a, b] = this.nodes as [number, number];
    const C = nm(this.el.p.c, 1e-6);
    const vr = vx(xr, a) - vx(xr, b);
    const vi = vx(xi, a) - vx(xi, b);
    return [-w * C * vi, w * C * vr];
  }
}

class Ind extends Dev {
  override nb = 1;
  in1 = 0;
  in2 = 0;
  override stamp(c: Ctx, nbase: number): void {
    const [a, b] = this.nodes as [number, number];
    const ib = this.bi(0, nbase);
    const L = nm(this.el.p.l, 1e-3);
    add(c, ix(a), ib, 1);
    add(c, ix(b), ib, -1);
    if (c.mode === "dc" && c.uic && typeof this.el.p.ic === "number") {
      add(c, ib, ib, 1);
      rhs(c, ib, this.el.p.ic);
      return;
    }
    add(c, ib, ix(a), 1);
    add(c, ib, ix(b), -1);
    if (c.mode === "tran") {
      const k = ((c.order === 2 ? 1.5 : 1) * L) / c.h;
      add(c, ib, ib, -k);
      rhs(c, ib, c.order === 2 ? -(L / c.h) * (2 * this.in1 - 0.5 * this.in2) : -(L / c.h) * this.in1);
    } else if (c.mode === "ac") addI(c, ib, ib, -c.w * L);
  }
  override initTran(x: Float64Array, nbase: number): void {
    const ic = this.el.p.ic;
    this.in1 = this.in2 = typeof ic === "number" ? ic : (x[this.bi(0, nbase)] as number);
  }
  override accept(c: Ctx, nbase: number): void {
    this.in2 = this.in1;
    this.in1 = c.x[this.bi(0, nbase)] as number;
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i];
  }
  override acTerm0(xr: Float64Array, xi: Float64Array, _w: number, nbase: number): [number, number] {
    return [xr[this.bi(0, nbase)] as number, xi[this.bi(0, nbase)] as number];
  }
}

/** Fonte de tensão independente. A corrente do ramo entra pelo terminal + (negativa quando a fonte entrega energia). */
class VSrc extends Dev {
  override nb = 1;
  override stamp(c: Ctx, nbase: number): void {
    const [p, n] = this.nodes as [number, number];
    const ib = this.bi(0, nbase);
    add(c, ix(p), ib, 1);
    add(c, ix(n), ib, -1);
    add(c, ib, ix(p), 1);
    add(c, ib, ix(n), -1);
    if (c.mode === "ac") rhs(c, ib, nm(this.el.p.ac, 0));
    else rhs(c, ib, waveAt(this.el.p, c.mode === "tran" ? c.t : null) * c.scale);
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i];
  }
  override acTerm0(xr: Float64Array, xi: Float64Array, _w: number, nbase: number): [number, number] {
    return [xr[this.bi(0, nbase)] as number, xi[this.bi(0, nbase)] as number];
  }
}

/** Amperímetro: uma fonte de 0 V em série. */
class Ammeter extends Dev {
  override nb = 1;
  override stamp(c: Ctx, nbase: number): void {
    const [a, b] = this.nodes as [number, number];
    const ib = this.bi(0, nbase);
    add(c, ix(a), ib, 1);
    add(c, ix(b), ib, -1);
    add(c, ib, ix(a), 1);
    add(c, ib, ix(b), -1);
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i];
  }
  override acTerm0(xr: Float64Array, xi: Float64Array, _w: number, nbase: number): [number, number] {
    return [xr[this.bi(0, nbase)] as number, xi[this.bi(0, nbase)] as number];
  }
}

class ISrc extends Dev {
  override stamp(c: Ctx): void {
    const [a, b] = this.nodes as [number, number];
    const v = c.mode === "ac" ? nm(this.el.p.ac, 0) : waveAt(this.el.p, c.mode === "tran" ? c.t : null) * c.scale;
    rhs(c, ix(a), -v);
    rhs(c, ix(b), v);
  }
  override terms(c: Ctx): number[] {
    const v = waveAt(this.el.p, c.mode === "tran" ? c.t : null);
    return [v, -v];
  }
}

class VCVS extends Dev {
  override nb = 1;
  override stamp(c: Ctx, nbase: number): void {
    const [op, on, cp, cn] = this.nodes as [number, number, number, number];
    const ib = this.bi(0, nbase);
    const mu = nm(this.el.p.gain, 1);
    add(c, ix(op), ib, 1);
    add(c, ix(on), ib, -1);
    add(c, ib, ix(op), 1);
    add(c, ib, ix(on), -1);
    add(c, ib, ix(cp), -mu);
    add(c, ib, ix(cn), mu);
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i, 0, 0];
  }
}

class VCCS extends Dev {
  override stamp(c: Ctx): void {
    const [op, on, cp, cn] = this.nodes as [number, number, number, number];
    const g = nm(this.el.p.gm, 1e-3);
    add(c, ix(op), ix(cp), g);
    add(c, ix(op), ix(cn), -g);
    add(c, ix(on), ix(cp), -g);
    add(c, ix(on), ix(cn), g);
  }
  override terms(_c: Ctx, x: Float64Array): number[] {
    const [, , cp, cn] = this.nodes as [number, number, number, number];
    const i = nm(this.el.p.gm, 1e-3) * (vx(x, cp) - vx(x, cn));
    return [i, -i, 0, 0];
  }
}

class CCVS extends Dev {
  override nb = 1;
  ctrl: Dev | undefined;
  override stamp(c: Ctx, nbase: number): void {
    const [op, on] = this.nodes as [number, number];
    const ib = this.bi(0, nbase);
    add(c, ix(op), ib, 1);
    add(c, ix(on), ib, -1);
    add(c, ib, ix(op), 1);
    add(c, ib, ix(on), -1);
    if (this.ctrl) add(c, ib, this.ctrl.bi(0, nbase), -nm(this.el.p.rm, 1e3));
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i];
  }
}

class CCCS extends Dev {
  ctrl: Dev | undefined;
  override stamp(c: Ctx, nbase: number): void {
    const [op, on] = this.nodes as [number, number];
    if (!this.ctrl) return;
    const k = this.ctrl.bi(0, nbase);
    const g = nm(this.el.p.gain, 1);
    add(c, ix(op), k, g);
    add(c, ix(on), k, -g);
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = this.ctrl ? nm(this.el.p.gain, 1) * (x[this.ctrl.bi(0, nbase)] as number) : 0;
    return [i, -i];
  }
}

/** Transformador ideal: v(p1,p2) = n·v(s1,s2) e n·i1 + i2 = 0. */
class Transformer extends Dev {
  override nb = 2;
  override stamp(c: Ctx, nbase: number): void {
    const [p1, p2, s1, s2] = this.nodes as [number, number, number, number];
    const i1 = this.bi(0, nbase);
    const i2 = this.bi(1, nbase);
    const n = nm(this.el.p.n, 1);
    add(c, ix(p1), i1, 1);
    add(c, ix(p2), i1, -1);
    add(c, ix(s1), i2, 1);
    add(c, ix(s2), i2, -1);
    add(c, i1, ix(p1), 1);
    add(c, i1, ix(p2), -1);
    add(c, i1, ix(s1), -n);
    add(c, i1, ix(s2), n);
    add(c, i2, i1, n);
    add(c, i2, i2, 1);
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i1 = x[this.bi(0, nbase)] as number;
    const i2 = x[this.bi(1, nbase)] as number;
    return [i1, -i1, i2, -i2];
  }
}

/* ── componentes não lineares com derivada numérica ── */

function jac(F: (v: number[]) => number[], v0: number[]): { i0: number[]; J: number[][] } {
  const m = v0.length;
  const i0 = F(v0);
  const J: number[][] = i0.map(() => new Array<number>(m).fill(0));
  for (let k = 0; k < m; k++) {
    const d = 1e-6;
    const vp = v0.slice();
    const vm = v0.slice();
    vp[k] = (vp[k] as number) + d;
    vm[k] = (vm[k] as number) - d;
    const ip = F(vp);
    const im = F(vm);
    for (let a = 0; a < i0.length; a++) (J[a] as number[])[k] = ((ip[a] as number) - (im[a] as number)) / (2 * d);
  }
  return { i0, J };
}

function stampNL(c: Ctx, nodes: number[], F: (v: number[]) => number[], v0: number[]): void {
  const { i0, J } = jac(F, v0);
  const m = nodes.length;
  for (let a = 0; a < m; a++) {
    const ra = ix(nodes[a] as number);
    let r = -(i0[a] as number);
    for (let k = 0; k < m; k++) {
      const g = (J[a] as number[])[k] as number;
      add(c, ra, ix(nodes[k] as number), g);
      r += g * (v0[k] as number);
    }
    if (c.mode !== "ac") rhs(c, ra, r);
  }
}

const expl = (x: number): number => Math.exp(Math.min(x, 60));

function pnjlim(vnew: number, vold: number, vt: number, vcrit: number): number {
  if (vnew > vcrit && Math.abs(vnew - vold) > 2 * vt) {
    if (vold > 0) {
      const arg = 1 + (vnew - vold) / vt;
      return arg > 0 ? vold + vt * Math.log(arg) : vcrit;
    }
    return vt * Math.log(vnew / vt);
  }
  return vnew;
}

/** Diodo de Shockley (inclui LED e Zener com joelho de ruptura). */
class DiodeExp extends Dev {
  override nl = true;
  vlast = 0;
  is = 1e-14;
  nn = 1;
  constructor(el: Elem) {
    super(el);
    this.nn = nm(el.p.n, 1);
    const vf = el.p.vf;
    // com `vf`, a corrente Is é escolhida para que haja vf volts a 10 mA (LED, Schottky)
    this.is = typeof vf === "number" ? 0.01 / Math.exp(vf / (this.nn * VT)) : nm(el.p.is, 1e-14);
  }
  f(v: number): number {
    const vz = this.el.p.vz;
    let i = this.is * (expl(v / (this.nn * VT)) - 1);
    if (typeof vz === "number") i -= 1e-3 * expl(-(v + vz) / VT);
    return i;
  }
  override stamp(c: Ctx): void {
    const [a, k] = this.nodes as [number, number];
    let v = vOf(c, a) - vOf(c, k);
    if (c.mode !== "ac") {
      const vcrit = this.nn * VT * Math.log((this.nn * VT) / (Math.SQRT2 * this.is));
      const lim = pnjlim(v, this.vlast, this.nn * VT, vcrit);
      if (Math.abs(lim - v) > 1e-9) c.limited = true;
      v = lim;
      this.vlast = v;
    } else v = this.vlast;
    stampNL(
      c,
      [a, k],
      (q) => {
        const i = this.f((q[0] as number) - (q[1] as number));
        return [i, -i];
      },
      [v, 0],
    );
  }
  override terms(_c: Ctx, x: Float64Array): number[] {
    const [a, k] = this.nodes as [number, number];
    const i = this.f(vx(x, a) - vx(x, k));
    return [i, -i];
  }
  override small(x: Float64Array): Record<string, number> {
    const [a, k] = this.nodes as [number, number];
    const v = vx(x, a) - vx(x, k);
    const d = 1e-6;
    const g = (this.f(v + d) - this.f(v - d)) / (2 * d);
    return { gd: g, rd: g > 0 ? 1 / g : Infinity };
  }
  override initTran(x: Float64Array): void {
    const [a, k] = this.nodes as [number, number];
    this.vlast = vx(x, a) - vx(x, k);
  }
}

/** Diodo linear por partes: desligado, conduzindo com queda vf, ou em ruptura (Zener) com queda -vz. */
class DiodePwl extends Dev {
  override nb = 1;
  override pwl = true;
  state = 0; // 0 desligado, 1 direto, 2 ruptura
  override resetState(): void {
    this.state = 0;
  }
  vf(): number {
    return nm(this.el.p.vf, 0);
  }
  override stamp(c: Ctx, nbase: number): void {
    const [a, k] = this.nodes as [number, number];
    const ib = this.bi(0, nbase);
    add(c, ix(a), ib, 1);
    add(c, ix(k), ib, -1);
    if (this.state === 0) {
      add(c, ib, ib, 1);
      return;
    }
    add(c, ib, ix(a), 1);
    add(c, ib, ix(k), -1);
    if (c.mode !== "ac") rhs(c, ib, this.state === 1 ? this.vf() : -nm(this.el.p.vz, 5));
  }
  override violation(_c: Ctx, x: Float64Array, nbase: number): number {
    const [a, k] = this.nodes as [number, number];
    const v = vx(x, a) - vx(x, k);
    const i = x[this.bi(0, nbase)] as number;
    const vz = this.el.p.vz;
    if (this.state === 0) {
      if (v > this.vf() + 1e-9) return v - this.vf();
      if (typeof vz === "number" && v < -vz - 1e-9) return -vz - v;
      return 0;
    }
    if (this.state === 1) return i < -1e-12 ? -i : 0;
    return i > 1e-12 ? i : 0;
  }
  override flip(_c: Ctx, x: Float64Array): void {
    const [a, k] = this.nodes as [number, number];
    const v = vx(x, a) - vx(x, k);
    if (this.state !== 0) this.state = 0;
    else this.state = v > this.vf() ? 1 : 2;
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const i = x[this.bi(0, nbase)] as number;
    return [i, -i];
  }
  override region(): string {
    return this.state === 0 ? "off" : this.state === 1 ? "on" : "zener";
  }
}

/** BJT simplificado: corte, ativa (Vbe fixa, Ic = β·Ib) e saturação (Vce = Vce,sat). */
class BjtSimple extends Dev {
  override nb = 2;
  override pwl = true;
  state = 0;
  override resetState(): void {
    this.state = 0;
  }
  get s(): number {
    return nm(this.el.p.pol, 1);
  }
  override stamp(c: Ctx, nbase: number): void {
    const [nc, nb, ne] = this.nodes.map(ix) as [number, number, number];
    const ib = this.bi(0, nbase);
    const ic = this.bi(1, nbase);
    const s = this.s;
    const beta = nm(this.el.p.beta, 100);
    add(c, nb, ib, 1);
    add(c, nc, ic, 1);
    add(c, ne, ib, -1);
    add(c, ne, ic, -1);
    if (this.state === 0) {
      add(c, ib, ib, 1);
      add(c, ic, ic, 1);
      return;
    }
    add(c, ib, nb, s);
    add(c, ib, ne, -s);
    if (c.mode !== "ac") rhs(c, ib, s * nm(this.el.p.vbe, 0.7) * s);
    if (this.state === 1) {
      add(c, ic, ic, 1);
      add(c, ic, ib, -beta);
    } else {
      add(c, ic, nc, s);
      add(c, ic, ne, -s);
      if (c.mode !== "ac") rhs(c, ic, nm(this.el.p.vcesat, 0.2));
    }
  }
  override violation(_c: Ctx, x: Float64Array, nbase: number): number {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    const s = this.s;
    const ib = x[this.bi(0, nbase)] as number;
    const ic = x[this.bi(1, nbase)] as number;
    const beta = nm(this.el.p.beta, 100);
    const vbe = s * (vx(x, nb) - vx(x, ne));
    const vce = s * (vx(x, nc) - vx(x, ne));
    const von = nm(this.el.p.vbe, 0.7);
    const vsat = nm(this.el.p.vcesat, 0.2);
    if (this.state === 0) return vbe > von + 1e-9 ? vbe - von : 0;
    if (s * ib < -1e-12) return -s * ib;
    if (this.state === 1) return vce < vsat - 1e-9 ? vsat - vce : 0;
    const d = s * (ic - beta * ib);
    return d > 1e-12 ? d : 0;
  }
  override flip(_c: Ctx, x: Float64Array, nbase: number): void {
    const ib = x[this.bi(0, nbase)] as number;
    const ic = x[this.bi(1, nbase)] as number;
    const s = this.s;
    const beta = nm(this.el.p.beta, 100);
    const [nc, , ne] = this.nodes as [number, number, number];
    if (this.state === 0) this.state = 1;
    else if (s * ib < -1e-12) this.state = 0;
    else if (this.state === 1) this.state = s * (vx(x, nc) - vx(x, ne)) < nm(this.el.p.vcesat, 0.2) ? 2 : 1;
    else if (s * (ic - beta * ib) > 0) this.state = 1;
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const ib = x[this.bi(0, nbase)] as number;
    const ic = x[this.bi(1, nbase)] as number;
    return [ic, ib, -(ib + ic)];
  }
  override region(): string {
    return this.state === 0 ? "cutoff" : this.state === 1 ? "active" : "saturation";
  }
  override small(x: Float64Array, nbase: number): Record<string, number> {
    const ic = Math.abs(x[this.bi(1, nbase)] as number);
    const beta = nm(this.el.p.beta, 100);
    const gm = ic / VT;
    return { ic, gm, rpi: beta / Math.max(gm, 1e-18), ro: Infinity };
  }
}

/** BJT de Ebers-Moll com efeito Early (Gummel-Poon sem capacitâncias; elas viram capacitores à parte). */
class BjtGp extends Dev {
  override nl = true;
  vbe = 0;
  vbc = 0;
  get s(): number {
    return nm(this.el.p.pol, 1);
  }
  is(): number {
    return nm(this.el.p.is, 1e-14);
  }
  /** Correntes que entram por C, B e E para as tensões (c, b, e). */
  f(v: number[]): number[] {
    const s = this.s;
    const is = this.is();
    const bf = nm(this.el.p.bf, 100);
    const br = nm(this.el.p.br, 1);
    const va = nm(this.el.p.va, Infinity);
    const be = s * ((v[1] as number) - (v[2] as number));
    const bc = s * ((v[1] as number) - (v[0] as number));
    const eb = expl(be / VT);
    const ec = expl(bc / VT);
    const early = Number.isFinite(va) ? Math.max(1 - bc / va, 0.05) : 1;
    const ic = is * (eb - ec) * early - (is / br) * (ec - 1);
    const ib = (is / bf) * (eb - 1) + (is / br) * (ec - 1);
    return [s * ic, s * ib, -s * (ic + ib)];
  }
  override stamp(c: Ctx): void {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    const s = this.s;
    let vbe = s * (vOf(c, nb) - vOf(c, ne));
    let vbc = s * (vOf(c, nb) - vOf(c, nc));
    if (c.mode !== "ac") {
      const vcrit = VT * Math.log(VT / (Math.SQRT2 * this.is()));
      const lbe = pnjlim(vbe, this.vbe, VT, vcrit);
      const lbc = pnjlim(vbc, this.vbc, VT, vcrit);
      if (Math.abs(lbe - vbe) > 1e-9 || Math.abs(lbc - vbc) > 1e-9) c.limited = true;
      vbe = lbe;
      vbc = lbc;
      this.vbe = vbe;
      this.vbc = vbc;
    } else {
      vbe = this.vbe;
      vbc = this.vbc;
    }
    // tensões nos terminais coerentes com as junções limitadas
    const ve = 0;
    const vb = ve + s * vbe;
    const vc = vb - s * vbc;
    stampNL(c, [nc, nb, ne], (q) => this.f(q), [vc, vb, ve]);
  }
  override initTran(x: Float64Array): void {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    this.vbe = this.s * (vx(x, nb) - vx(x, ne));
    this.vbc = this.s * (vx(x, nb) - vx(x, nc));
  }
  override terms(_c: Ctx, x: Float64Array): number[] {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    return this.f([vx(x, nc), vx(x, nb), vx(x, ne)]);
  }
  override region(x: Float64Array): string {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    const s = this.s;
    const vbe = s * (vx(x, nb) - vx(x, ne));
    const vbc = s * (vx(x, nb) - vx(x, nc));
    if (vbe < 0.4) return vbc > 0.4 ? "reverse" : "cutoff";
    return vbc > 0.4 ? "saturation" : "active";
  }
  override small(x: Float64Array): Record<string, number> {
    const [nc, nb, ne] = this.nodes as [number, number, number];
    const { i0, J } = jac((q) => this.f(q), [vx(x, nc), vx(x, nb), vx(x, ne)]);
    // colunas: tensão em C, B, E; linhas: corrente em C, B, E
    const gm = (J[0] as number[])[1] as number;
    const go = (J[0] as number[])[0] as number;
    const gpi = (J[1] as number[])[1] as number;
    return { ic: Math.abs(i0[0] as number), gm, rpi: 1 / Math.max(gpi, 1e-18), ro: 1 / Math.max(go, 1e-18) };
  }
}

/** MOSFET de enriquecimento, nível 1 (corpo ligado à fonte). */
class Mos extends Dev {
  override nl = true;
  get pol(): number {
    return nm(this.el.p.pol, 1);
  }
  id(vd: number, vg: number, vs: number): number {
    const pol = this.pol;
    const k = nm(this.el.p.k, 2e-3);
    const vt = nm(this.el.p.vt, 1);
    const lam = nm(this.el.p.lambda, 0);
    let vgs = pol * (vg - vs);
    let vds = pol * (vd - vs);
    let sw = false;
    if (vds < 0) {
      vgs = pol * (vg - vd);
      vds = -vds;
      sw = true;
    }
    const vov = vgs - vt;
    let id = 0;
    if (vov > 0) id = vds < vov ? k * (vov * vds - (vds * vds) / 2) * (1 + lam * vds) : (k / 2) * vov * vov * (1 + lam * vds);
    return pol * (sw ? -id : id);
  }
  f(v: number[]): number[] {
    const i = this.id(v[0] as number, v[1] as number, v[2] as number);
    return [i, 0, -i];
  }
  override stamp(c: Ctx): void {
    const [d, g, s] = this.nodes as [number, number, number];
    stampNL(c, [d, g, s], (q) => this.f(q), [vOf(c, d), vOf(c, g), vOf(c, s)]);
  }
  override terms(_c: Ctx, x: Float64Array): number[] {
    const [d, g, s] = this.nodes as [number, number, number];
    return this.f([vx(x, d), vx(x, g), vx(x, s)]);
  }
  override region(x: Float64Array): string {
    const [d, g, s] = this.nodes as [number, number, number];
    const pol = this.pol;
    const vt = nm(this.el.p.vt, 1);
    let vgs = pol * (vx(x, g) - vx(x, s));
    let vds = pol * (vx(x, d) - vx(x, s));
    if (vds < 0) {
      vgs = pol * (vx(x, g) - vx(x, d));
      vds = -vds;
    }
    return vgs <= vt ? "cutoff" : vds < vgs - vt ? "triode" : "saturation";
  }
  override small(x: Float64Array): Record<string, number> {
    const [d, g, s] = this.nodes as [number, number, number];
    const { i0, J } = jac((q) => this.f(q), [vx(x, d), vx(x, g), vx(x, s)]);
    return { id: Math.abs(i0[0] as number), gm: Math.abs((J[0] as number[])[1] as number), ro: 1 / Math.max(Math.abs((J[0] as number[])[0] as number), 1e-18) };
  }
}

/** JFET: lei quadrática de Shockley. `vp` (tensão de estrangulamento) é negativa; em canal P vale o espelho. */
class Jfet extends Mos {
  override id(vd: number, vg: number, vs: number): number {
    const pol = this.pol;
    const idss = nm(this.el.p.idss, 5e-3);
    const vp = nm(this.el.p.vp, -2);
    const lam = nm(this.el.p.lambda, 0);
    let vgs = pol * (vg - vs);
    let vds = pol * (vd - vs);
    let sw = false;
    if (vds < 0) {
      vgs = pol * (vg - vd);
      vds = -vds;
      sw = true;
    }
    let id = 0;
    if (vgs > vp) {
      const vov = vgs - vp;
      id = vds < vov ? (idss / (vp * vp)) * (2 * vov * vds - vds * vds) * (1 + lam * vds) : idss * (1 - vgs / vp) ** 2 * (1 + lam * vds);
    }
    return pol * (sw ? -id : id);
  }
  override region(x: Float64Array): string {
    const [d, g, s] = this.nodes as [number, number, number];
    const pol = this.pol;
    const vp = nm(this.el.p.vp, -2);
    let vgs = pol * (vx(x, g) - vx(x, s));
    let vds = pol * (vx(x, d) - vx(x, s));
    if (vds < 0) {
      vgs = pol * (vx(x, g) - vx(x, d));
      vds = -vds;
    }
    return vgs <= vp ? "cutoff" : vds < vgs - vp ? "triode" : "saturation";
  }
}

/** Amplificador operacional: ideal (curto virtual) ou com ganho finito, polo único e saturação nos trilhos. */
class OpAmp extends Dev {
  override pwl = true;
  state = 0; // 0 linear, 1 saturado em cima, 2 saturado embaixo
  xn = 0;
  xn1 = 0;
  constructor(el: Elem) {
    super(el);
    this.nb = this.pole() ? 2 : 1;
  }
  ideal(): boolean {
    const a = this.el.p.a0;
    return a === undefined || !Number.isFinite(nm(a, Infinity));
  }
  pole(): boolean {
    return !this.ideal() && nm(this.el.p.gbw, 0) > 0;
  }
  rails(): [number, number] {
    return [nm(this.el.p.vhi, Infinity), nm(this.el.p.vlo, -Infinity)];
  }
  override resetState(): void {
    this.state = 0;
  }
  override stamp(c: Ctx, nbase: number): void {
    const [p, n, o] = this.nodes.map(ix) as [number, number, number];
    const io = this.bi(0, nbase);
    const [vhi, vlo] = this.rails();
    const rout = nm(this.el.p.rout, 0);
    const vos = nm(this.el.p.vos, 0);
    add(c, o, io, 1);
    if (this.ideal()) {
      if (this.state === 0) {
        add(c, io, p, 1);
        add(c, io, n, -1);
        if (c.mode !== "ac") rhs(c, io, -vos);
      } else {
        add(c, io, o, 1);
        if (c.mode !== "ac") rhs(c, io, this.state === 1 ? vhi : vlo);
      }
      return;
    }
    const a0 = nm(this.el.p.a0, 1e5);
    add(c, io, o, 1);
    add(c, io, io, -rout);
    if (this.pole()) {
      const xk = this.bi(1, nbase);
      const tau = a0 / (TWO_PI * nm(this.el.p.gbw, 1e6));
      add(c, xk, p, -a0);
      add(c, xk, n, a0);
      if (c.mode !== "ac") rhs(c, xk, a0 * vos);
      add(c, xk, xk, 1);
      if (c.mode === "tran") {
        const k = ((c.order === 2 ? 1.5 : 1) * tau) / c.h;
        add(c, xk, xk, k);
        rhs(c, xk, c.order === 2 ? (tau / c.h) * (2 * this.xn - 0.5 * this.xn1) : (tau / c.h) * this.xn);
      } else if (c.mode === "ac") addI(c, xk, xk, c.w * tau);
      if (this.state === 0) add(c, io, xk, -1);
      else if (c.mode !== "ac") rhs(c, io, this.state === 1 ? vhi : vlo);
    } else if (this.state === 0) {
      add(c, io, p, -a0);
      add(c, io, n, a0);
      if (c.mode !== "ac") rhs(c, io, a0 * vos);
    } else if (c.mode !== "ac") rhs(c, io, this.state === 1 ? vhi : vlo);
  }
  /** Valor interno sem limitar (antes da saturação). */
  unclamped(x: Float64Array, nbase: number): number {
    const [p, n] = this.nodes as [number, number, number];
    const vos = nm(this.el.p.vos, 0);
    if (this.pole()) return x[this.bi(1, nbase)] as number;
    return nm(this.el.p.a0, 1e5) * (vx(x, p) - vx(x, n) + vos);
  }
  override violation(_c: Ctx, x: Float64Array, nbase: number): number {
    const [vhi, vlo] = this.rails();
    if (!Number.isFinite(vhi) && !Number.isFinite(vlo)) return 0;
    const [p, n, o] = this.nodes as [number, number, number];
    const vd = vx(x, p) - vx(x, n) + nm(this.el.p.vos, 0);
    if (this.ideal()) {
      const vo = vx(x, o);
      if (this.state === 0) return vo > vhi + 1e-9 ? vo - vhi : vo < vlo - 1e-9 ? vlo - vo : 0;
      return this.state === 1 ? (vd < -1e-12 ? -vd : 0) : vd > 1e-12 ? vd : 0;
    }
    const u = this.unclamped(x, nbase);
    if (this.state === 0) return u > vhi + 1e-9 ? u - vhi : u < vlo - 1e-9 ? vlo - u : 0;
    return this.state === 1 ? (u < vhi - 1e-9 ? vhi - u : 0) : u > vlo + 1e-9 ? u - vlo : 0;
  }
  override flip(_c: Ctx, x: Float64Array, nbase: number): void {
    const [vhi, vlo] = this.rails();
    const o = this.nodes[2] as number;
    if (this.state !== 0) {
      this.state = 0;
      return;
    }
    const v = this.ideal() ? vx(x, o) : this.unclamped(x, nbase);
    this.state = v > vhi ? 1 : v < vlo ? 2 : 0;
  }
  override initTran(x: Float64Array, nbase: number): void {
    if (this.pole()) this.xn = this.xn1 = x[this.bi(1, nbase)] as number;
  }
  override accept(c: Ctx, nbase: number): void {
    if (this.pole()) {
      this.xn1 = this.xn;
      this.xn = c.x[this.bi(1, nbase)] as number;
    }
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    return [0, 0, x[this.bi(0, nbase)] as number];
  }
  override region(): string {
    return this.state === 0 ? "linear" : this.state === 1 ? "sat+" : "sat-";
  }
}

/** Regulador de tensão de 3 terminais (78xx): regula em `vreg` ou, sem folga, segue a entrada menos `vdo`. */
class Regulator extends Dev {
  override nb = 1;
  override pwl = true;
  state = 0; // 0 regulando, 1 em queda (dropout)
  override resetState(): void {
    this.state = 0;
  }
  override stamp(c: Ctx, nbase: number): void {
    const [i, o, g] = this.nodes.map(ix) as [number, number, number];
    const ib = this.bi(0, nbase);
    add(c, o, ib, 1);
    add(c, i, ib, -1);
    if (this.state === 0) {
      add(c, ib, o, 1);
      add(c, ib, g, -1);
      if (c.mode !== "ac") rhs(c, ib, nm(this.el.p.vreg, 5));
    } else {
      add(c, ib, o, 1);
      add(c, ib, i, -1);
      if (c.mode !== "ac") rhs(c, ib, -nm(this.el.p.vdo, 2));
    }
  }
  override violation(_c: Ctx, x: Float64Array): number {
    const [i, , g] = this.nodes as [number, number, number];
    const vreg = nm(this.el.p.vreg, 5);
    const vdo = nm(this.el.p.vdo, 2);
    const vin = vx(x, i) - vx(x, g);
    if (this.state === 0) return vin < vreg + vdo - 1e-9 ? vreg + vdo - vin : 0;
    return vin > vreg + vdo + 1e-9 ? vin - vreg - vdo : 0;
  }
  override flip(): void {
    this.state = 1 - this.state;
  }
  override terms(_c: Ctx, x: Float64Array, nbase: number): number[] {
    const ib = x[this.bi(0, nbase)] as number;
    return [-ib, ib, 0];
  }
  override region(): string {
    return this.state === 0 ? "regulating" : "dropout";
  }
}

/** 555 comportamental: dois comparadores e um flip-flop; a saída e a descarga são resistências para os níveis. */
class Timer555 extends Dev {
  q = 0;
  override stamp(c: Ctx): void {
    // nós: gnd, trig, out, reset, ctrl, thr, dis, vcc, ref
    const [gnd, , out, , , , dis, vcc] = this.nodes as number[] as [number, number, number, number, number, number, number, number];
    const g = 1 / 20;
    const vh = vOf(c, vcc) - 1.7;
    const vl = vOf(c, gnd) + 0.1;
    const vo = this.q ? Math.max(vh, vl) : vl;
    add(c, ix(out), ix(out), g);
    rhs(c, ix(out), g * vo);
    cond(c, ix(dis), ix(gnd), this.q ? 1e-9 : 1 / 10);
  }
  override accept(c: Ctx): void {
    const [gnd, trig, , reset, ctrl, thr, , , ref] = this.nodes as number[] as [number, number, number, number, number, number, number, number, number];
    const v = (n: number) => vOf(c, n) - vOf(c, gnd);
    if (v(reset) < 0.4) this.q = 0;
    else if (v(trig) < v(ref)) this.q = 1;
    else if (v(thr) > v(ctrl)) this.q = 0;
  }
  override resetState(): void {
    this.q = 0;
  }
  override region(): string {
    return this.q ? "high" : "low";
  }
}

/* ───────────── o circuito montado ───────────── */

export interface OpResult {
  ok: boolean;
  error?: string;
  warnings: string[];
  /** tensão de cada nó (índice = número do nó; 0 é o terra) */
  v: number[];
  x: Float64Array;
}

export interface TranResult {
  ok: boolean;
  error?: string;
  t: number[];
  /** v[nó][k] */
  v: number[][];
  /** corrente (entrando pelo primeiro terminal) de alguns elementos, por nome */
  i: Record<string, number[]>;
}

export interface AcResult {
  ok: boolean;
  error?: string;
  f: number[];
  /** partes real e imaginária de cada nó por frequência: re[nó][k], im[nó][k] */
  re: number[][];
  im: number[][];
  /** correntes complexas de alguns elementos por nome */
  ire: Record<string, number[]>;
  iim: Record<string, number[]>;
}

export class Circuit {
  nodes: number;
  names: string[];
  devs: Dev[] = [];
  byName = new Map<string, Dev>();
  nbTotal = 0;
  size = 0;
  hasNL = false;
  hasPwl = false;
  warnings: string[] = [];
  /** solução do último ponto de operação, usada para linearizar (CA) e como palpite inicial */
  xop: Float64Array | null = null;

  constructor(nl: Netlist) {
    this.nodes = nl.nodes;
    this.names = nl.names.slice();
    const alloc = (name: string): number => {
      this.names.push(name);
      return this.nodes++;
    };
    const elems: Elem[] = [];
    for (const e of nl.elems) this.expand(e, elems, alloc);
    for (const e of elems) {
      const d = this.make(e);
      if (!d) continue;
      this.devs.push(d);
      this.byName.set(e.name, d);
    }
    let b = 0;
    for (const d of this.devs) {
      d.b0 = b;
      b += d.nb;
      if (d.nl) this.hasNL = true;
      if (d.pwl) this.hasPwl = true;
    }
    this.nbTotal = b;
    this.size = this.nodes - 1 + b;
    for (const d of this.devs) if (d instanceof CCVS || d instanceof CCCS) d.ctrl = this.byName.get(String(d.el.p.ctrl));
    this.checkDc();
  }

  private expand(e: Elem, out: Elem[], alloc: (n: string) => number): void {
    const p = e.p;
    const cap = (n: string, a: number, b: number, v: unknown) => {
      if (typeof v === "number" && v > 0) out.push({ kind: "C", name: `${e.name}.${n}`, nodes: [a, b], p: { c: v } });
    };
    switch (e.kind) {
      case "D": {
        const [a, k] = e.nodes as [number, number];
        let an = a;
        if (typeof p.rs === "number" && p.rs > 0) {
          an = alloc(`${e.name}.a`);
          out.push({ kind: "R", name: `${e.name}.rs`, nodes: [a, an], p: { r: p.rs } });
        }
        out.push({ ...e, nodes: [an, k] });
        cap("cj", an, k, p.cj);
        return;
      }
      case "Q":
        out.push(e);
        if (p.model === "gp") {
          const [c, b, em] = e.nodes as [number, number, number];
          cap("cpi", b, em, p.cpi);
          cap("cmu", b, c, p.cmu);
        }
        return;
      case "M":
      case "J": {
        out.push(e);
        const [d, g, s] = e.nodes as [number, number, number];
        cap("cgs", g, s, p.cgs);
        cap("cgd", g, d, p.cgd);
        return;
      }
      case "N555": {
        const [gnd, trig, o, rst, ctrl, thr, dis, vcc] = e.nodes as number[] as [number, number, number, number, number, number, number, number];
        const ref = alloc(`${e.name}.ref`);
        out.push({ kind: "R", name: `${e.name}.r1`, nodes: [vcc, ctrl], p: { r: 5e3 } });
        out.push({ kind: "R", name: `${e.name}.r2`, nodes: [ctrl, ref], p: { r: 5e3 } });
        out.push({ kind: "R", name: `${e.name}.r3`, nodes: [ref, gnd], p: { r: 5e3 } });
        out.push({ ...e, nodes: [gnd, trig, o, rst, ctrl, thr, dis, vcc, ref] });
        return;
      }
      default:
        out.push(e);
    }
  }

  private make(e: Elem): Dev | null {
    const p = e.p;
    switch (e.kind) {
      case "R":
        return new Res(e);
      case "SW":
        return new Switch(e);
      case "C":
        return new Cap(e);
      case "L":
        return new Ind(e);
      case "V":
        return new VSrc(e);
      case "AM":
        return new Ammeter(e);
      case "I":
        return new ISrc(e);
      case "E":
        return new VCVS(e);
      case "G":
        return new VCCS(e);
      case "H":
        return new CCVS(e);
      case "F":
        return new CCCS(e);
      case "T":
        return new Transformer(e);
      case "D":
        return p.model === "exp" ? new DiodeExp(e) : new DiodePwl(e);
      case "Q":
        return p.model === "gp" ? new BjtGp(e) : new BjtSimple(e);
      case "M":
        return new Mos(e);
      case "J":
        return new Jfet(e);
      case "OA":
        return new OpAmp(e);
      case "REG":
        return new Regulator(e);
      case "N555":
        return new Timer555(e);
      default:
        return null;
    }
  }

  /** Procura nós sem caminho de corrente contínua até o terra (só avisa; o gmin mantém o sistema resolúvel). */
  private checkDc(): void {
    const parent = Array.from({ length: this.nodes }, (_, i) => i);
    const find = (a: number): number => {
      while (parent[a] !== a) {
        parent[a] = parent[parent[a] as number] as number;
        a = parent[a] as number;
      }
      return a;
    };
    const join = (a: number, b: number) => {
      parent[find(a)] = find(b);
    };
    for (const d of this.devs) {
      const k = d.el.kind;
      if (k === "C" || k === "I" || k === "N555" || k === "G" || k === "F") continue;
      const ns = d.nodes;
      if (k === "Q") {
        join(ns[0] as number, ns[2] as number);
        join(ns[1] as number, ns[2] as number);
        continue;
      }
      if (k === "M" || k === "J") {
        join(ns[0] as number, ns[2] as number);
        continue;
      }
      if (k === "OA") {
        join(ns[2] as number, 0);
        continue;
      }
      if (k === "T") {
        join(ns[0] as number, ns[1] as number);
        join(ns[2] as number, ns[3] as number);
        continue;
      }
      for (let i = 1; i < ns.length; i++) join(ns[0] as number, ns[i] as number);
    }
    const bad: string[] = [];
    for (let n = 1; n < this.nodes; n++) if (find(n) !== find(0) && !String(this.names[n]).includes(".")) bad.push(this.names[n] ?? `n${n}`);
    if (bad.length) this.warnings.push(`floating:${bad.slice(0, 4).join(",")}`);
  }

  private ctx(mode: Mode): Ctx {
    const n = this.size;
    return { mode, n, x: new Float64Array(n), A: new Float64Array(n * n), Ai: mode === "ac" ? new Float64Array(n * n) : null, b: new Float64Array(n), bi: mode === "ac" ? new Float64Array(n) : null, t: 0, h: 1, order: 1, w: 0, scale: 1, limited: false, uic: false };
  }

  private assemble(c: Ctx, gmin: number): void {
    c.A.fill(0);
    c.b.fill(0);
    c.Ai?.fill(0);
    c.bi?.fill(0);
    c.limited = false;
    const nb = this.nodes - 1;
    for (const d of this.devs) d.stamp(c, nb);
    for (let i = 0; i < nb; i++) c.A[i * c.n + i] = (c.A[i * c.n + i] as number) + gmin;
  }

  /** Iteração de Newton (e dos estados dos modelos lineares por partes) a partir de c.x. */
  private newton(c: Ctx, gmin: number, maxIt: number): boolean {
    const n = c.n;
    if (n === 0) return true;
    const nb = this.nodes - 1;
    const iter = this.hasNL || this.hasPwl;
    for (let it = 0; it < maxIt; it++) {
      this.assemble(c, gmin);
      const sol = Float64Array.from(c.b);
      if (!luSolve(c.A, sol, n)) return false;
      let conv = true;
      for (let i = 0; i < n; i++) {
        const xn = sol[i] as number;
        const xo = c.x[i] as number;
        if (!Number.isFinite(xn)) return false;
        if (Math.abs(xn - xo) > (i < nb ? 1e-7 : 1e-10) + 1e-6 * Math.abs(xn)) conv = false;
      }
      c.x.set(sol);
      if (!iter) return true;
      if (c.limited) conv = false;
      // o modelo linear por partes que mais precisa mudar muda primeiro
      let worst: Dev | null = null;
      let wv = 0;
      for (const d of this.devs) {
        if (!d.pwl) continue;
        const v = d.violation(c, c.x, nb);
        if (v > wv) {
          wv = v;
          worst = d;
        }
      }
      if (worst) {
        worst.flip(c, c.x, nb);
        conv = false;
      }
      if (conv) return true;
    }
    return false;
  }

  private resetStates(): void {
    for (const d of this.devs) d.resetState();
  }

  /** Ponto de operação (DC). */
  op(uic = false): OpResult {
    const c = this.ctx("dc");
    c.uic = uic;
    const nb = this.nodes - 1;
    this.resetStates();
    c.scale = 1;
    let ok = this.newton(c, GMIN, 150);
    if (!ok) {
      // passo de gmin: começa com condutâncias grandes e as reduz
      this.resetStates();
      c.x.fill(0);
      ok = true;
      for (const g of [1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10, 1e-11, GMIN]) {
        if (!this.newton(c, g, 100)) {
          ok = false;
          break;
        }
      }
    }
    if (!ok) {
      // passo de fonte: liga as fontes aos poucos
      this.resetStates();
      c.x.fill(0);
      ok = true;
      for (let k = 1; k <= 20; k++) {
        c.scale = k / 20;
        if (!this.newton(c, GMIN, 100)) {
          ok = false;
          break;
        }
      }
    }
    const v = [0, ...Array.from(c.x.slice(0, nb))];
    this.xop = Float64Array.from(c.x);
    if (!ok) return { ok: false, error: "noconv", warnings: this.warnings, v, x: this.xop };
    return { ok: true, warnings: this.warnings, v, x: this.xop };
  }

  /** Correntes que entram nos terminais de um elemento, para a solução x. */
  terms(name: string, x: Float64Array, mode: Mode = "dc", t = 0, h = 1, order: 1 | 2 = 1): number[] | null {
    const d = this.byName.get(name);
    if (!d) return null;
    const c = { mode, t, h, order, scale: 1 } as Ctx;
    return d.terms(c, x, this.nodes - 1);
  }

  kindOf(name: string): string | undefined {
    return this.byName.get(name)?.el.kind;
  }

  region(name: string, x: Float64Array): string | undefined {
    return this.byName.get(name)?.region(x, this.nodes - 1);
  }

  small(name: string, x: Float64Array): Record<string, number> | undefined {
    return this.byName.get(name)?.small(x, this.nodes - 1);
  }

  /** Análise transitória a partir do ponto de operação. */
  tran(tstop: number, step: number, keepEvery = 1, watch: string[] = []): TranResult {
    const uic = this.devs.some((d) => (d.el.kind === "C" || d.el.kind === "L") && typeof d.el.p.ic === "number");
    const opr = this.op(uic);
    const t: number[] = [];
    const v: number[][] = Array.from({ length: this.nodes }, () => []);
    const iw: Record<string, number[]> = {};
    for (const w of watch) iw[w] = [];
    if (!opr.ok) return { ok: false, error: opr.error, t, v, i: iw };
    const c = this.ctx("tran");
    const nb = this.nodes - 1;
    c.x.set(opr.x);
    for (const d of this.devs) d.initTran(c.x, nb);
    c.h = step;
    const total = Math.max(1, Math.round(tstop / step));
    const record = (time: number) => {
      t.push(time);
      for (let k = 1; k < this.nodes; k++) (v[k] as number[]).push(c.x[k - 1] as number);
      (v[0] as number[]).push(0);
      for (const w of watch) (iw[w] as number[]).push(this.terms(w, c.x, "tran", time, step, c.order)?.[0] ?? 0);
    };
    record(0);
    let failed = false;
    for (let k = 1; k <= total; k++) {
      c.t = k * step;
      c.order = k === 1 ? 1 : 2;
      const ok = this.newton(c, GMIN, 100);
      if (!ok && !failed) {
        failed = true;
        this.warnings.push("tranconv");
      }
      for (const d of this.devs) d.accept(c, nb);
      if (k % keepEvery === 0 || k === total) record(c.t);
    }
    return { ok: true, t, v, i: iw };
  }

  /** Varredura em frequência (pequenos sinais em torno do ponto de operação). */
  ac(freqs: number[], watch: string[] = []): AcResult {
    const opr = this.op();
    const re: number[][] = Array.from({ length: this.nodes }, () => []);
    const im: number[][] = Array.from({ length: this.nodes }, () => []);
    const ire: Record<string, number[]> = {};
    const iim: Record<string, number[]> = {};
    for (const w of watch) {
      ire[w] = [];
      iim[w] = [];
    }
    if (!opr.ok) return { ok: false, error: opr.error, f: [], re, im, ire, iim };
    const c = this.ctx("ac");
    c.x.set(opr.x);
    const n = c.n;
    const nb = this.nodes - 1;
    for (const f of freqs) {
      c.w = TWO_PI * f;
      this.assemble(c, GMIN);
      const br = Float64Array.from(c.b);
      const bim = Float64Array.from(c.bi as Float64Array);
      if (!luSolveC(c.A, c.Ai as Float64Array, br, bim, n)) return { ok: false, error: "singular", f: freqs, re, im, ire, iim };
      (re[0] as number[]).push(0);
      (im[0] as number[]).push(0);
      for (let k = 1; k < this.nodes; k++) {
        (re[k] as number[]).push(br[k - 1] as number);
        (im[k] as number[]).push(bim[k - 1] as number);
      }
      for (const w of watch) {
        const r = this.byName.get(w)?.acTerm0(br, bim, c.w, nb);
        (ire[w] as number[]).push(r ? r[0] : NaN);
        (iim[w] as number[]).push(r ? r[1] : NaN);
      }
    }
    return { ok: true, f: freqs, re, im, ire, iim };
  }
}
