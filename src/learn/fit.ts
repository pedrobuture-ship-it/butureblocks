import type { Complexity } from "./types";

const FUNCS: [Complexity, (n: number) => number][] = [
  ["O(1)", () => 1],
  ["O(log n)", (n) => Math.log2(n)],
  ["O(n)", (n) => n],
  ["O(n log n)", (n) => n * Math.log2(n)],
  ["O(n²)", (n) => n * n],
  ["O(n³)", (n) => n * n * n],
  ["O(2ⁿ)", (n) => Math.pow(2, n)],
];

export const curveOf = (c: Complexity): ((n: number) => number) => FUNCS.find(([k]) => k === c)?.[1] ?? ((n) => n);

/** Descobre qual curva melhor descreve as medições: a que deixa ops/f(n) mais constante. */
export function fitClass(points: { n: number; ops: number }[]): Complexity | null {
  const pts = points.filter((p) => p.n >= 2 && p.ops > 0);
  if (pts.length < 3) return null;
  let best: Complexity | null = null;
  let bestScore = Infinity;
  for (const [name, f] of FUNCS) {
    const logs = pts.map((p) => Math.log(p.ops / f(p.n)));
    if (logs.some((x) => !Number.isFinite(x))) continue;
    const mean = logs.reduce((a, b) => a + b, 0) / logs.length;
    const variance = logs.reduce((a, b) => a + (b - mean) ** 2, 0) / logs.length;
    if (variance < bestScore) {
      bestScore = variance;
      best = name;
    }
  }
  return best;
}
