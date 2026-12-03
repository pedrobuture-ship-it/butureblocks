// Uma simulação de um documento: monta a netlist, roda as análises (sob demanda) e responde às funções v(), i(), p()… do caderno.
import { cx, type Cx, type Env } from "./calc";
import { buildNetlist, type Built, type Doc } from "./doc";
import { DEFS } from "./catalog";
import { Circuit, type AcResult, type OpResult, type TranResult } from "./sim/engine";

/** Funções do circuito disponíveis no caderno e nas perguntas (os argumentos são nomes de nós e de componentes). */
export const CIRCUIT_FNS = ["v", "i", "p", "vdc", "vt", "vmax", "vmin", "vpp", "vavg", "vrms", "ripple", "freq", "duty", "gain", "gaindb", "phase", "f3db", "fl3db", "gm", "rpi", "ro", "val"];

export type Problem = [string, string];
export interface TranSpec {
  tstop: number;
  step: number;
}

const TERM_INDEX: Record<string, Record<string, number>> = {
  Q: { c: 0, b: 1, e: 2 },
  M: { d: 0, g: 1, s: 2 },
  J: { d: 0, g: 1, s: 2 },
  D: { a: 0, k: 1 },
  OA: { out: 2 },
};

export class Session {
  built: Built;
  circuit: Circuit | null = null;
  problems: Problem[];
  private opRes: OpResult | null = null;
  private tranRes: TranResult | null = null;
  private acCache = new Map<string, AcResult>();
  tranSpec: TranSpec;
  acRange: { f1: number; f2: number; ppd: number };

  constructor(
    public doc: Doc,
    opts: { tran?: TranSpec; ac?: { f1: number; f2: number; ppd: number } } = {},
  ) {
    this.built = buildNetlist(doc);
    this.problems = [...this.built.problems];
    const scope = this.built.instruments.find((i) => i.type === "SCOPE");
    const bode = this.built.instruments.find((i) => i.type === "BODE");
    this.tranSpec = opts.tran ?? doc.an.tran ?? { tstop: typeof scope?.p.tstop === "number" ? scope.p.tstop : 5e-3, step: typeof scope?.p.step === "number" ? scope.p.step : 5e-6 };
    this.acRange = opts.ac ?? (doc.an.ac ? { ...doc.an.ac } : { f1: typeof bode?.p.f1 === "number" ? bode.p.f1 : 10, f2: typeof bode?.p.f2 === "number" ? bode.p.f2 : 1e7, ppd: 20 });
    if (this.problems.length === 0) this.circuit = new Circuit(this.built.nl);
  }

  get names(): string[] {
    return this.circuit?.names ?? this.built.nl.names;
  }
  nodeIndex(name: string): number {
    if (name === "0" || name === "gnd" || name === "GND") return 0;
    return this.names.findIndex((x) => x === name);
  }

  /** Mensagem humana para o que impede de simular. */
  op(): OpResult | null {
    if (!this.circuit) return null;
    if (!this.opRes) this.opRes = this.circuit.op();
    return this.opRes;
  }
  get warnings(): string[] {
    return this.circuit?.warnings ?? [];
  }

  tran(): TranResult | null {
    if (!this.circuit) return null;
    if (!this.tranRes) {
      const { tstop, step } = this.tranSpec;
      const total = Math.max(1, Math.round(tstop / step));
      const keep = Math.max(1, Math.ceil(total / 4000));
      this.tranRes = this.circuit.tran(tstop, step, keep);
    }
    return this.tranRes;
  }

  acAt(freqs: number[]): AcResult | null {
    if (!this.circuit) return null;
    const k = freqs.join(",");
    let r = this.acCache.get(k);
    if (!r) {
      r = this.circuit.ac(freqs);
      this.acCache.set(k, r);
    }
    return r;
  }
  sweep(): number[] {
    const { f1, f2, ppd } = this.acRange;
    const n = Math.max(2, Math.round(Math.log10(f2 / f1) * ppd) + 1);
    return Array.from({ length: n }, (_, k) => f1 * 10 ** ((k * Math.log10(f2 / f1)) / (n - 1)));
  }

  /** Corrente que entra no terminal `pin` do componente (ou no primeiro). Para fontes e saídas, a corrente entregue. */
  current(part: string, pin?: string): number | null {
    const op = this.op();
    if (!op || !this.circuit) return null;
    const kind = this.circuit.kindOf(part);
    if (!kind) return null;
    const t = this.circuit.terms(part, op.x);
    if (!t) return null;
    if (pin) {
      const k = TERM_INDEX[kind]?.[pin];
      if (k !== undefined) return t[k] ?? null;
    }
    if (kind === "V") return -(t[0] ?? 0);
    if (kind === "OA") return -(t[2] ?? 0);
    if (kind === "REG") return -(t[1] ?? 0);
    return t[0] ?? null;
  }
  /** Potência: absorvida pelos passivos e entregue pelas fontes. */
  power(part: string): number | null {
    const op = this.op();
    if (!op || !this.circuit) return null;
    const el = this.circuit.byName.get(part);
    const t = this.circuit.terms(part, op.x);
    if (!el || !t) return null;
    let s = 0;
    el.nodes.forEach((nd, k) => {
      s += (op.v[nd] ?? 0) * (t[k] ?? 0);
    });
    const kind = el.el.kind;
    return kind === "V" || kind === "I" || kind === "E" || kind === "G" || kind === "H" || kind === "F" ? -s : s;
  }

  partValue(id: string): number | null {
    const part = this.doc.parts.find((p) => p.id === id);
    const v = part?.p.value;
    return typeof v === "number" ? v : null;
  }

  private series(node: string, t0?: number): number[] | null {
    const tr = this.tran();
    const k = this.nodeIndex(node);
    if (!tr?.ok || k < 0) return null;
    const v = tr.v[k] as number[];
    if (t0 === undefined) return v;
    const out: number[] = [];
    tr.t.forEach((t, j) => {
      if (t >= t0) out.push(v[j] as number);
    });
    return out;
  }

  private gainAt(out: string, inn: string, f: number): Cx | null {
    const r = this.acAt([f]);
    const a = this.nodeIndex(out);
    const b = this.nodeIndex(inn);
    if (!r?.ok || a < 0 || b < 0) return null;
    const or = (r.re[a] as number[])[0] as number;
    const oi = (r.im[a] as number[])[0] as number;
    const ir = (r.re[b] as number[])[0] as number;
    const ii = (r.im[b] as number[])[0] as number;
    const d = ir * ir + ii * ii;
    if (d === 0) return null;
    return cx((or * ir + oi * ii) / d, (oi * ir - or * ii) / d);
  }

  private gains(out: string, inn: string): { f: number[]; g: number[] } | null {
    const fs = this.sweep();
    const r = this.acAt(fs);
    const a = this.nodeIndex(out);
    const b = this.nodeIndex(inn);
    if (!r?.ok || a < 0 || b < 0) return null;
    const g = fs.map((_, j) => Math.hypot((r.re[a] as number[])[j] as number, (r.im[a] as number[])[j] as number) / Math.max(Math.hypot((r.re[b] as number[])[j] as number, (r.im[b] as number[])[j] as number), 1e-30));
    return { f: fs, g };
  }

  /** O ambiente das funções do circuito para o caderno e as perguntas. */
  env(): Pick<Env, "ext" | "raw"> {
    const num = (a: Cx | string | undefined): number | undefined => (typeof a === "string" || a === undefined ? undefined : a.re);
    const str = (a: Cx | string | undefined): string | undefined => (typeof a === "string" ? a : undefined);
    const ext: Env["ext"] = (name, args) => {
      const A = args[0];
      const B = args[1];
      const op = (): OpResult | null => this.op();
      switch (name) {
        case "v":
        case "vdc": {
          const a = str(A);
          const r = op();
          if (!a || !r) return undefined;
          const ia = this.nodeIndex(a);
          const ib = str(B) ? this.nodeIndex(str(B) as string) : 0;
          if (ia < 0 || ib < 0) return undefined;
          return cx((r.v[ia] as number) - (r.v[ib] as number));
        }
        case "i": {
          const a = str(A);
          if (!a) return undefined;
          const r = this.current(a, str(B));
          return r === null ? undefined : cx(r);
        }
        case "p": {
          const a = str(A);
          if (!a) return undefined;
          const r = this.power(a);
          return r === null ? undefined : cx(r);
        }
        case "val": {
          const a = str(A);
          const r = a ? this.partValue(a) : null;
          return r === null ? undefined : cx(r);
        }
        case "vt": {
          // tensão no tempo: vt(nó; t)
          const a = str(A);
          const t = num(B);
          const tr = this.tran();
          const s = a ? this.series(a) : null;
          if (!tr?.ok || !s || t === undefined) return undefined;
          let k = tr.t.findIndex((x) => x >= t);
          if (k < 0) k = tr.t.length - 1;
          if (k === 0) return cx(s[0] as number);
          const t0 = tr.t[k - 1] as number;
          const t1 = tr.t[k] as number;
          const f = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
          return cx((s[k - 1] as number) + f * ((s[k] as number) - (s[k - 1] as number)));
        }
        case "vmax":
        case "vmin":
        case "vpp":
        case "vavg":
        case "vrms":
        case "ripple": {
          const a = str(A);
          if (!a) return undefined;
          const tr = this.tran();
          const t0 = num(B) ?? (name === "ripple" ? (this.tranSpec.tstop * 1) / 2 : undefined);
          const s = this.series(a, t0);
          if (!tr?.ok || !s || s.length === 0) return undefined;
          const mx = Math.max(...s);
          const mn = Math.min(...s);
          if (name === "vmax") return cx(mx);
          if (name === "vmin") return cx(mn);
          if (name === "vpp" || name === "ripple") return cx(mx - mn);
          if (name === "vavg") return cx(s.reduce((x, y) => x + y, 0) / s.length);
          return cx(Math.sqrt(s.reduce((x, y) => x + y * y, 0) / s.length));
        }
        case "freq":
        case "duty": {
          const a = str(A);
          const tr = this.tran();
          const s = a ? this.series(a) : null;
          if (!tr?.ok || !s) return undefined;
          const mid = (Math.max(...s) + Math.min(...s)) / 2;
          const ups: number[] = [];
          let high = 0;
          for (let k = 1; k < s.length; k++) {
            if ((s[k - 1] as number) < mid && (s[k] as number) >= mid) {
              const f = (mid - (s[k - 1] as number)) / ((s[k] as number) - (s[k - 1] as number));
              ups.push((tr.t[k - 1] as number) + f * ((tr.t[k] as number) - (tr.t[k - 1] as number)));
            }
            if ((s[k] as number) >= mid) high++;
          }
          if (name === "duty") return cx(high / s.length);
          if (ups.length < 2) return undefined;
          return cx((ups.length - 1) / ((ups[ups.length - 1] as number) - (ups[0] as number)));
        }
        case "gain":
        case "gaindb":
        case "phase": {
          const o = str(A);
          const i = str(B);
          const f = num(args[2]);
          if (!o || !i || f === undefined) return undefined;
          const g = this.gainAt(o, i, f);
          if (!g) return undefined;
          const m = Math.hypot(g.re, g.im);
          return name === "gain" ? cx(m) : name === "gaindb" ? cx(20 * Math.log10(m)) : cx((Math.atan2(g.im, g.re) * 180) / Math.PI);
        }
        case "f3db":
        case "fl3db": {
          const o = str(A);
          const i = str(B);
          const gs = o && i ? this.gains(o, i) : null;
          if (!gs) return undefined;
          let pk = 0;
          gs.g.forEach((g, k) => {
            if (g > (gs.g[pk] as number)) pk = k;
          });
          const target = (gs.g[pk] as number) / Math.SQRT2;
          if (name === "f3db") {
            for (let k = pk + 1; k < gs.g.length; k++) {
              if ((gs.g[k] as number) < target) {
                const t = (Math.log(target) - Math.log(gs.g[k - 1] as number)) / (Math.log(gs.g[k] as number) - Math.log(gs.g[k - 1] as number));
                return cx(Math.exp(Math.log(gs.f[k - 1] as number) + t * (Math.log(gs.f[k] as number) - Math.log(gs.f[k - 1] as number))));
              }
            }
            return undefined;
          }
          for (let k = pk - 1; k >= 0; k--) {
            if ((gs.g[k] as number) < target) {
              const t = (Math.log(target) - Math.log(gs.g[k + 1] as number)) / (Math.log(gs.g[k] as number) - Math.log(gs.g[k + 1] as number));
              return cx(Math.exp(Math.log(gs.f[k + 1] as number) + t * (Math.log(gs.f[k] as number) - Math.log(gs.f[k + 1] as number))));
            }
          }
          return undefined;
        }
        case "gm":
        case "rpi":
        case "ro": {
          const a = str(A);
          const op2 = op();
          if (!a || !op2 || !this.circuit) return undefined;
          const s = this.circuit.small(a, op2.x);
          const r = s?.[name];
          return r === undefined ? undefined : cx(r);
        }
        default:
          return undefined;
      }
    };
    return { ext, raw: new Set(CIRCUIT_FNS) };
  }
}

/** A mensagem de um problema de simulação, no idioma pedido. */
export function problemText(s: Session, lang: "pt" | "en"): string | null {
  if (s.problems.length) return (s.problems[0] as Problem)[lang === "pt" ? 0 : 1];
  const op = s.op();
  if (op && !op.ok) return lang === "pt" ? "O circuito não convergiu: confira se há um caminho até o terra e se as fontes não estão em curto." : "The circuit did not converge: check there is a path to ground and that no sources are shorted.";
  const fl = s.warnings.find((w) => w.startsWith("floating:"));
  if (fl) return null;
  return null;
}

export const partLabel = (type: string, lang: "pt" | "en"): string => DEFS.get(type)?.name[lang === "pt" ? 0 : 1] ?? type;
