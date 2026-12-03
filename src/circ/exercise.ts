// Exercícios de circuito: sorteio dos valores, montagem do circuito de cada rodada e conferência das respostas e dos projetos.
import { create } from "zustand";
import type { CircAsk, CircuitEx } from "@/learn/types";
import { evalAnswer, evalLine, type Cx, type Msg } from "./calc";
import { parseCir } from "./doc";
import { fmtEng } from "./num";
import { Session } from "./session";

/** Gerador pseudoaleatório pequeno e repetível (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

export function pickValues(vars: CircuitEx["vars"], seed: number, id: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, vals] of Object.entries(vars ?? {})) {
    const r = rng(seed ^ hash(`${id}:${k}`));
    r();
    out[k] = vals[Math.floor(r() * vals.length)] as number;
  }
  return out;
}

/** Troca `{R1}` pelo valor, em notação de engenharia sem espaço (2,2k). */
export function fill(text: string, values: Record<string, number>, comma = true): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? fmtEng(values[k] as number, 5, comma).replace(" ", "") : m));
}

export interface Instance {
  cir: string;
  values: Record<string, number>;
}
export function instantiate(ex: CircuitEx, seed: number): Instance {
  const values = pickValues(ex.vars, seed, ex.id);
  // o texto do circuito leva os números "puros" (ponto decimal) para o analisador
  const cir = ex.cir.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m));
  return { cir, values };
}

const SEEDS = "buture.circ.seed.";
const loadSeed = (id: string): number => {
  try {
    const v = localStorage.getItem(SEEDS + id);
    if (v) return Number(v) || 1;
  } catch {
    /* ignore */
  }
  return 1;
};

export interface CircRun {
  seeds: Record<string, number>;
  /** itens cujos instrumentos foram liberados nesta sessão (depois de acertar ou de ver a solução) */
  revealed: Record<string, boolean>;
  /** resultado da última conferência */
  last: Record<string, { asks: AskResult[]; checks: CheckResult[] }>;
  seed: (id: string) => number;
  reroll: (id: string) => number;
  reveal: (id: string) => void;
  setLast: (id: string, r: { asks: AskResult[]; checks: CheckResult[] }) => void;
}
export const useCircRun = create<CircRun>((set, get) => ({
  seeds: {},
  revealed: {},
  last: {},
  seed: (id) => get().seeds[id] ?? loadSeed(id),
  reroll: (id) => {
    const n = Math.floor(Math.random() * 1e9) + 2;
    try {
      localStorage.setItem(SEEDS + id, String(n));
    } catch {
      /* ignore */
    }
    set((s) => ({ seeds: { ...s.seeds, [id]: n }, revealed: { ...s.revealed, [id]: false }, last: { ...s.last, [id]: { asks: [], checks: [] } } }));
    return n;
  },
  reveal: (id) => set((s) => ({ revealed: { ...s.revealed, [id]: true } })),
  setLast: (id, r) => set((s) => ({ last: { ...s.last, [id]: r } })),
}));

/* ───────── conferência ───────── */

export interface AskResult {
  id: string;
  ok: boolean;
  /** o valor que a pessoa deu, em números */
  got: number | null;
  /** o valor certo (só aparece depois de revelar) */
  want: number | null;
  err?: Msg;
}
export interface CheckResult {
  label: string;
  ok: boolean;
  value: number | null;
  min: number | null;
  max: number | null;
  err?: Msg;
}

const evalNum = (expr: string, s: Session, values: Record<string, number>): number | null => {
  const env = s.env();
  const vars = new Map<string, Cx>(Object.entries(values).map(([k, v]) => [k, { re: v, im: 0 }]));
  const l = evalLine(expr, { vars, ext: env.ext, raw: env.raw });
  return l.val ? l.val.re : null;
};

export function expectedAsk(a: CircAsk, s: Session, values: Record<string, number>): number | null {
  return evalNum(a.expr, s, values);
}

export function closeEnough(got: number, want: number, a: Pick<CircAsk, "tol" | "abs">): boolean {
  const tol = a.tol ?? 0.03;
  const abs = a.abs ?? Math.abs(want) * 1e-6 + 1e-12;
  return Math.abs(got - want) <= Math.max(tol * Math.abs(want), abs);
}

export function gradeAsks(ex: CircuitEx, inst: Instance, answers: Record<string, string>, sheet: Map<string, Cx>, reveal: boolean): AskResult[] {
  const s = new Session(parseCir(inst.cir).doc);
  return (ex.asks ?? []).map((a) => {
    const want = expectedAsk(a, s, inst.values);
    const raw = answers[a.id] ?? "";
    const r = evalAnswer(raw, sheet);
    if (!r.ok) return { id: a.id, ok: false, got: null, want: reveal ? want : null, err: r.err };
    const got = r.val.re;
    if (want === null) return { id: a.id, ok: false, got, want: null, err: { pt: "Não consegui calcular a resposta deste circuito.", en: "I could not compute this circuit's answer." } };
    return { id: a.id, ok: closeEnough(got, want, a), got, want: reveal ? want : null };
  });
}

export function gradeChecks(ex: CircuitEx, values: Record<string, number>, docText: string): CheckResult[] {
  const doc = parseCir(docText).doc;
  const s = new Session(doc);
  if (s.problems.length || !s.op()?.ok)
    return (ex.checks ?? []).map((c) => ({ label: c.label, ok: false, value: null, min: null, max: null, err: { pt: "O circuito ainda não simula (falta o terra, uma ligação ou há um curto).", en: "The circuit does not simulate yet (missing ground, a connection, or a short)." } }));
  return (ex.checks ?? []).map((c) => {
    const value = evalNum(c.expr, s, values);
    const min = c.min !== undefined ? evalNum(c.min, s, values) : null;
    const max = c.max !== undefined ? evalNum(c.max, s, values) : null;
    if (value === null) return { label: c.label, ok: false, value, min, max, err: { pt: "Não consegui medir isso no seu circuito: confira se os componentes e os nomes estão certos.", en: "I could not measure this on your circuit: check the components and their names." } };
    const ok = (min === null || value >= min) && (max === null || value <= max);
    return { label: c.label, ok, value, min, max };
  });
}

/** Testa o exercício por inteiro numa instância (usado nos testes de conteúdo). */
export function solveAsks(ex: CircuitEx, inst: Instance): Record<string, number | null> {
  const s = new Session(parseCir(inst.cir).doc);
  return Object.fromEntries((ex.asks ?? []).map((a) => [a.id, expectedAsk(a, s, inst.values)]));
}
