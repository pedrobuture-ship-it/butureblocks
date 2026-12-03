// A linguagem do caderno: uma calculadora de engenharia. Cada linha é uma conta ou "nome = conta"; o resultado aparece ao lado.
//   2,2k   100u   4k7   1e-3     prefixos p n u µ m k M G T (e unidades coladas: 12V, 2,2kΩ)
//   R1 || R2          paralelo (liga mais forte que + e mais fraco que * e /)
//   10∠30   z°        polar (graus) e o sufixo de graus
//   j                 a unidade imaginária; funções com ";" entre os argumentos: par(1k; 2k)
import { fmtEng, parseQuantity } from "./num";

export interface Cx {
  re: number;
  im: number;
}
export const cx = (re: number, im = 0): Cx => ({ re, im });
export type Msg = { pt: string; en: string };

const PREFIX: Record<string, number> = { f: 1e-15, p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, "μ": 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9, T: 1e12 };

type Tok = { t: "num"; v: number; at: number; imag?: boolean } | { t: "id"; s: string; at: number } | { t: "op"; s: string; at: number } | { t: "end"; at: number };

class CalcError extends Error {
  constructor(
    public msg: Msg,
    public at = 0,
  ) {
    super(msg.en);
  }
}

const ID0 = /[A-Za-z_µμΩ]/;
const IDN = /[A-Za-z0-9_µμΩ']/;

function lex(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i] as string;
    if (ch === " " || ch === "\t") {
      i++;
      continue;
    }
    if (ch === "#") break;
    const at = i;
    if (/[0-9]/.test(ch) || ((ch === "." || ch === ",") && /[0-9]/.test(src[i + 1] ?? ""))) {
      let j = i;
      while (j < n && /[0-9]/.test(src[j] as string)) j++;
      if ((src[j] === "." || src[j] === ",") && /[0-9]/.test(src[j + 1] ?? "")) {
        j++;
        while (j < n && /[0-9]/.test(src[j] as string)) j++;
      }
      let text = src.slice(i, j).replace(",", ".");
      if ((src[j] === "e" || src[j] === "E") && /^[+-]?[0-9]/.test(src.slice(j + 1, j + 3))) {
        let k = j + 1;
        if (src[k] === "+" || src[k] === "-") k++;
        while (k < n && /[0-9]/.test(src[k] as string)) k++;
        text += src.slice(j, k);
        j = k;
      }
      let v = Number(text);
      // prefixo de engenharia colado (e a notação 4k7)
      const rest = src.slice(j);
      const meg = /^meg(?![A-Za-z0-9_])/i.exec(rest);
      const p = meg ? "M" : (src[j] ?? "");
      const plen = meg ? 3 : 1;
      if ((meg || p in PREFIX) && !/[A-Za-z0-9_µμ]/.test(src[j + plen] ?? "") ) {
        v *= PREFIX[p] as number;
        j += plen;
      } else if ((meg || p in PREFIX) && /^[0-9]+/.test(src.slice(j + plen))) {
        // 4k7
        const frac = /^[0-9]+/.exec(src.slice(j + plen)) as RegExpExecArray;
        v = Number(`${text}.${frac[0]}`) * (PREFIX[p] as number);
        j += plen + frac[0].length;
      } else if ((meg || p in PREFIX) && /^(Hz|[VAWFHΩ]|ohm)(?![A-Za-z0-9_])/.test(src.slice(j + plen))) {
        v *= PREFIX[p] as number;
        j += plen;
      }
      // unidade colada (ignorada)
      const u = /^(Hz|ohm|[VAWFHΩ])(?![A-Za-z0-9_µμ])/.exec(src.slice(j));
      if (u) j += u[0].length;
      const imag = /^j(?![A-Za-z0-9_µμ])/.test(src.slice(j));
      out.push({ t: "num", v, at, ...(imag ? { imag: true } : {}) });
      i = imag ? j + 1 : j;
      continue;
    }
    if (ID0.test(ch)) {
      let j = i + 1;
      while (j < n && IDN.test(src[j] as string)) j++;
      out.push({ t: "id", s: src.slice(i, j), at });
      i = j;
      continue;
    }
    if (ch === "|" && src[i + 1] === "|") {
      out.push({ t: "op", s: "||", at });
      i += 2;
      continue;
    }
    const map: Record<string, string> = { "−": "-", "×": "*", "·": "*", "÷": "/", "∥": "||", "²": "^2", "³": "^3" };
    const c2 = map[ch] ?? ch;
    if (c2 === "^2" || c2 === "^3") {
      out.push({ t: "op", s: "^", at });
      out.push({ t: "num", v: Number(c2[1]), at });
      i++;
      continue;
    }
    if ("+-*/^()=;∠°".includes(c2) || c2 === "||") {
      out.push({ t: "op", s: c2, at });
      i++;
      continue;
    }
    throw new CalcError({ pt: `Não entendi o símbolo "${ch}".`, en: `I did not understand the symbol "${ch}".` }, at);
  }
  out.push({ t: "end", at: n });
  return out;
}

/* ───────── árvore ───────── */

type Node =
  | { k: "num"; v: number; imag?: boolean }
  | { k: "var"; s: string; at: number }
  | { k: "call"; s: string; args: Node[]; at: number }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "neg"; a: Node }
  | { k: "deg"; a: Node }
  | { k: "polar"; a: Node; b: Node };

class Parser {
  p = 0;
  constructor(private toks: Tok[]) {}
  get tok(): Tok {
    return this.toks[this.p] as Tok;
  }
  op(s: string): boolean {
    return this.tok.t === "op" && this.tok.s === s;
  }
  eat(s: string): boolean {
    if (this.op(s)) {
      this.p++;
      return true;
    }
    return false;
  }
  expect(s: string): void {
    if (!this.eat(s)) throw new CalcError({ pt: `Faltou "${s}" aqui.`, en: `Missing "${s}" here.` }, this.tok.at);
  }
  parseAll(): Node {
    const e = this.add();
    if (this.tok.t !== "end") {
      const t = this.tok;
      throw new CalcError({ pt: `Sobrou algo no fim da conta: "${t.t === "op" ? t.s : t.t === "id" ? t.s : "número"}". Faltou um operador?`, en: `Something is left at the end: "${t.t === "op" ? t.s : t.t === "id" ? t.s : "number"}". Is an operator missing?` }, t.at);
    }
    return e;
  }
  add(): Node {
    let a = this.par();
    while (this.op("+") || this.op("-")) {
      const op = (this.tok as { s: string }).s;
      this.p++;
      a = { k: "bin", op, a, b: this.par() };
    }
    return a;
  }
  par(): Node {
    let a = this.mul();
    while (this.eat("||")) a = { k: "bin", op: "||", a, b: this.mul() };
    return a;
  }
  mul(): Node {
    let a = this.unary();
    while (this.op("*") || this.op("/")) {
      const op = (this.tok as { s: string }).s;
      this.p++;
      a = { k: "bin", op, a, b: this.unary() };
    }
    return a;
  }
  unary(): Node {
    if (this.eat("-")) return { k: "neg", a: this.unary() };
    if (this.eat("+")) return this.unary();
    return this.polar();
  }
  polar(): Node {
    const a = this.pow();
    if (this.eat("∠")) return { k: "polar", a, b: this.pow() };
    return a;
  }
  pow(): Node {
    const a = this.post();
    if (this.eat("^")) return { k: "bin", op: "^", a, b: this.unary() };
    return a;
  }
  post(): Node {
    let a = this.atom();
    while (this.eat("°")) a = { k: "deg", a };
    return a;
  }
  atom(): Node {
    const t = this.tok;
    if (t.t === "num") {
      this.p++;
      return { k: "num", v: t.v, ...(t.imag ? { imag: true } : {}) };
    }
    if (t.t === "id") {
      this.p++;
      if (this.eat("(")) {
        const args: Node[] = [];
        if (!this.op(")")) {
          args.push(this.add());
          while (this.eat(";")) args.push(this.add());
        }
        this.expect(")");
        return { k: "call", s: t.s, args, at: t.at };
      }
      return { k: "var", s: t.s, at: t.at };
    }
    if (this.eat("(")) {
      const e = this.add();
      this.expect(")");
      return e;
    }
    throw new CalcError(
      t.t === "end" ? { pt: "A conta termina cedo demais: falta um valor.", en: "The expression ends too early: a value is missing." } : { pt: `Esperava um valor, mas encontrei "${(t as { s: string }).s}".`, en: `Expected a value, but found "${(t as { s: string }).s}".` },
      t.at,
    );
  }
}

/* ───────── números complexos ───────── */

const cadd = (a: Cx, b: Cx): Cx => cx(a.re + b.re, a.im + b.im);
const csub = (a: Cx, b: Cx): Cx => cx(a.re - b.re, a.im - b.im);
const cmul = (a: Cx, b: Cx): Cx => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cdiv = (a: Cx, b: Cx): Cx => {
  const d = b.re * b.re + b.im * b.im;
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
export const cabs = (a: Cx): number => Math.hypot(a.re, a.im);
export const carg = (a: Cx): number => Math.atan2(a.im, a.re);
const cexp = (a: Cx): Cx => cx(Math.exp(a.re) * Math.cos(a.im), Math.exp(a.re) * Math.sin(a.im));
const clog = (a: Cx): Cx => cx(Math.log(cabs(a)), carg(a));
const csqrt = (a: Cx): Cx => {
  const m = Math.sqrt(cabs(a));
  const t = carg(a) / 2;
  return cx(m * Math.cos(t), m * Math.sin(t));
};
const isReal = (a: Cx): boolean => Math.abs(a.im) <= 1e-12 * Math.max(1, Math.abs(a.re));
const cpow = (a: Cx, b: Cx): Cx => {
  if (isReal(b) && Number.isInteger(b.re) && Math.abs(b.re) <= 64) {
    let r = cx(1);
    for (let k = 0; k < Math.abs(b.re); k++) r = cmul(r, a);
    return b.re < 0 ? cdiv(cx(1), r) : r;
  }
  if (a.re === 0 && a.im === 0) return cx(0);
  return cexp(cmul(b, clog(a)));
};
const par = (a: Cx, b: Cx): Cx => cdiv(cmul(a, b), cadd(a, b));

const fail = (pt: string, en: string, at = 0): never => {
  throw new CalcError({ pt, en }, at);
};

/** Funções e constantes de uso do circuito (nomes sem acento). */
const FN: Record<string, (a: Cx[]) => Cx> = {
  sqrt: ([a]) => csqrt(a as Cx),
  exp: ([a]) => cexp(a as Cx),
  ln: ([a]) => clog(a as Cx),
  log: ([a]) => cx(Math.log10(cabs(a as Cx))),
  log2: ([a]) => cx(Math.log2(cabs(a as Cx))),
  sin: ([a]) => cx(Math.sin((a as Cx).re)),
  cos: ([a]) => cx(Math.cos((a as Cx).re)),
  tan: ([a]) => cx(Math.tan((a as Cx).re)),
  asin: ([a]) => cx(Math.asin((a as Cx).re)),
  acos: ([a]) => cx(Math.acos((a as Cx).re)),
  atan: ([a]) => cx(Math.atan((a as Cx).re)),
  atan2: ([a, b]) => cx(Math.atan2((a as Cx).re, (b as Cx).re)),
  sinh: ([a]) => cx(Math.sinh((a as Cx).re)),
  cosh: ([a]) => cx(Math.cosh((a as Cx).re)),
  tanh: ([a]) => cx(Math.tanh((a as Cx).re)),
  abs: ([a]) => cx(cabs(a as Cx)),
  mag: ([a]) => cx(cabs(a as Cx)),
  ang: ([a]) => cx((carg(a as Cx) * 180) / Math.PI),
  re: ([a]) => cx((a as Cx).re),
  im: ([a]) => cx((a as Cx).im),
  conj: ([a]) => cx((a as Cx).re, -(a as Cx).im),
  db: ([a]) => cx(20 * Math.log10(cabs(a as Cx))),
  dbp: ([a]) => cx(10 * Math.log10(cabs(a as Cx))),
  floor: ([a]) => cx(Math.floor((a as Cx).re)),
  ceil: ([a]) => cx(Math.ceil((a as Cx).re)),
  round: ([a]) => cx(Math.round((a as Cx).re)),
  min: (a) => cx(Math.min(...a.map((x) => x.re))),
  max: (a) => cx(Math.max(...a.map((x) => x.re))),
  pol: ([m, a]) => cx((m as Cx).re * Math.cos(((a as Cx).re * Math.PI) / 180), (m as Cx).re * Math.sin(((a as Cx).re * Math.PI) / 180)),
  par: (a) => a.slice(1).reduce((s, x) => par(s, x), a[0] as Cx),
};
const ARITY: Record<string, [number, number]> = { atan2: [2, 2], pol: [2, 2], par: [1, 99], min: [1, 99], max: [1, 99] };
const CONST: Record<string, Cx> = { pi: cx(Math.PI), e: cx(Math.E), j: cx(0, 1), VT: cx(0.025852), q: cx(1.602176634e-19), kB: cx(1.380649e-23) };

export interface Env {
  vars: Map<string, Cx>;
  /** funções do circuito (v, i, p…): recebem os argumentos como números ou, se forem só um nome, como texto */
  ext?: (name: string, args: (Cx | string)[]) => Cx | undefined;
  /** nomes das funções do circuito cujos argumentos são nomes de nós e componentes, e não variáveis */
  raw?: Set<string>;
  /** quando os instrumentos estão travados: o que dizer ao tentar ler o circuito */
  locked?: Msg;
}

const lev = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) (d[0] as number[])[j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const up = (d[i - 1] as number[])[j] as number;
      const left = (d[i] as number[])[j - 1] as number;
      const diag = (d[i - 1] as number[])[j - 1] as number;
      (d[i] as number[])[j] = Math.min(up + 1, left + 1, diag + ((a[i - 1] as string).toLowerCase() === (b[j - 1] as string).toLowerCase() ? 0 : 1));
    }
  return (d[a.length] as number[])[b.length] as number;
};

function suggest(name: string, env: Env): string {
  const pool = [...env.vars.keys(), ...Object.keys(CONST)];
  let best = "";
  let bd = 3;
  for (const c of pool) {
    const d = lev(name, c);
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}

function evalNode(n: Node, env: Env): Cx {
  switch (n.k) {
    case "num":
      return n.imag ? cx(0, n.v) : cx(n.v);
    case "var": {
      const v = env.vars.get(n.s);
      if (v) return v;
      const c = CONST[n.s];
      if (c) return c;
      const s = suggest(n.s, env);
      return fail(`"${n.s}" ainda não existe.${s ? ` Você quis dizer ${s}?` : ""}`, `"${n.s}" does not exist yet.${s ? ` Did you mean ${s}?` : ""}`, n.at);
    }
    case "neg": {
      const a = evalNode(n.a, env);
      return cx(-a.re, -a.im);
    }
    case "deg": {
      const a = evalNode(n.a, env);
      return cx((a.re * Math.PI) / 180, (a.im * Math.PI) / 180);
    }
    case "polar": {
      const m = evalNode(n.a, env);
      const a = evalNode(n.b, env);
      return cx(m.re * Math.cos((a.re * Math.PI) / 180), m.re * Math.sin((a.re * Math.PI) / 180));
    }
    case "bin": {
      const a = evalNode(n.a, env);
      const b = evalNode(n.b, env);
      switch (n.op) {
        case "+":
          return cadd(a, b);
        case "-":
          return csub(a, b);
        case "*":
          return cmul(a, b);
        case "/":
          if (b.re === 0 && b.im === 0) return fail("Divisão por zero.", "Division by zero.");
          return cdiv(a, b);
        case "||":
          if (a.re + b.re === 0 && a.im + b.im === 0) return cx(Infinity);
          return par(a, b);
        default:
          return cpow(a, b);
      }
    }
    case "call": {
      const lname = n.s.toLowerCase();
      if (env.raw?.has(lname) && env.locked) return fail(env.locked.pt, env.locked.en, n.at);
      if (env.raw?.has(lname) && env.ext) {
        const args = n.args.map((a) => (a.k === "var" ? a.s : evalNode(a, env)));
        const r = env.ext(lname, args);
        if (r) return r;
        return fail(`Não consegui calcular ${n.s}(...). Confira os nomes dentro dos parênteses.`, `I could not compute ${n.s}(...). Check the names inside the parentheses.`, n.at);
      }
      const f = FN[lname];
      if (!f) {
        const all = [...Object.keys(FN), ...(env.raw ?? [])];
        let best = "";
        let bd = 3;
        for (const c of all) {
          const d = lev(lname, c);
          if (d < bd) {
            bd = d;
            best = c;
          }
        }
        return fail(`A função "${n.s}" não existe.${best ? ` Você quis dizer ${best}?` : ""}`, `The function "${n.s}" does not exist.${best ? ` Did you mean ${best}?` : ""}`, n.at);
      }
      const [lo, hi] = ARITY[lname] ?? [1, 1];
      if (n.args.length < lo || n.args.length > hi)
        return fail(`${n.s} recebe ${lo === hi ? lo : `de ${lo} a ${hi}`} valor(es); separe com ";".`, `${n.s} takes ${lo === hi ? lo : `${lo} to ${hi}`} value(s); separate them with ";".`, n.at);
      return f(n.args.map((a) => evalNode(a, env)));
    }
  }
}

/* ───────── caderno ───────── */

export interface Line {
  kind: "blank" | "comment" | "assign" | "expr" | "error";
  name?: string;
  val?: Cx;
  err?: Msg;
  at?: number;
}

export function evalLine(src: string, env: Env): Line {
  const text = src.trim();
  if (text === "") return { kind: "blank" };
  if (text.startsWith("#")) return { kind: "comment" };
  try {
    const toks = lex(src);
    if (toks.length === 1) return { kind: "blank" };
    let name: string | undefined;
    let start = 0;
    const t0 = toks[0] as Tok;
    const t1 = toks[1] as Tok;
    if (t0.t === "id" && t1.t === "op" && t1.s === "=") {
      name = t0.s;
      start = 2;
    }
    const p = new Parser(toks);
    p.p = start;
    const val = evalNode(p.parseAll(), env);
    if (!Number.isFinite(val.re) && !Number.isNaN(val.re) && val.re !== Infinity && val.re !== -Infinity) return { kind: "error", err: { pt: "Resultado inválido.", en: "Invalid result." } };
    if (name) {
      if (name in CONST) return { kind: "error", err: { pt: `"${name}" já é uma constante.`, en: `"${name}" is already a constant.` }, at: 0 };
      env.vars.set(name, val);
      return { kind: "assign", name, val };
    }
    env.vars.set("ans", val);
    return { kind: "expr", val };
  } catch (e) {
    if (e instanceof CalcError) return { kind: "error", err: e.msg, at: e.at };
    throw e;
  }
}

export function evalSheet(src: string, ext?: Env["ext"], raw?: Set<string>, locked?: Msg): { lines: Line[]; vars: Map<string, Cx> } {
  const env: Env = { vars: new Map(), ext, raw, locked };
  const lines = src.split("\n").map((l) => evalLine(l, env));
  return { lines, vars: env.vars };
}

/** Avalia uma resposta digitada: um número ("0,7", "700m", "0,7 V", "5,1k") ou uma conta ("= Ic", "(12-0,7)/2,2k"). */
export function evalAnswer(src: string, vars: Map<string, Cx>): { ok: true; val: Cx } | { ok: false; err: Msg } {
  let s = src.trim();
  if (s.startsWith("=")) s = s.slice(1);
  if (s === "") return { ok: false, err: { pt: "Escreva uma resposta.", en: "Write an answer." } };
  const q = parseQuantity(s);
  if (q) return { ok: true, val: cx(q.value) };
  const l = evalLine(s, { vars: new Map(vars) });
  if (l.kind === "error") return { ok: false, err: l.err as Msg };
  if (l.val) return { ok: true, val: l.val };
  return { ok: false, err: { pt: "Escreva uma resposta.", en: "Write an answer." } };
}

/** Texto do resultado de uma linha, em notação de engenharia. */
export function fmtCx(v: Cx, comma = true, digits = 4): string {
  if (isReal(v)) return fmtEng(v.re, digits, comma);
  const sign = v.im < 0 ? "−" : "+";
  const rect = `${fmtEng(v.re, digits, comma)} ${sign} ${fmtEng(Math.abs(v.im), digits, comma)}j`;
  const deg = (carg(v) * 180) / Math.PI;
  const polar = `${fmtEng(cabs(v), digits, comma)}∠${Number(deg.toPrecision(4)).toString().replace(".", comma ? "," : ".")}°`;
  return `${rect}  (${polar})`;
}
