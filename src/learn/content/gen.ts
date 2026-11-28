/** Geradores determinísticos para os testes de desempenho (entradas grandes, só criadas quando usadas). */
export function lcg(seed: number): () => number {
  // xorshift32: todos os bits têm boa distribuição
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s;
  };
}

export function memo<T>(f: () => T): () => T {
  let done = false;
  let v: T;
  return () => {
    if (!done) {
      v = f();
      done = true;
    }
    return v;
  };
}

export const MOD = 1_000_000_007;

/** Ordena e devolve sum((i+1)*v[i]) mod 1e9+7. */
export function sortChecksum(values: number[]): number {
  const v = Int32Array.from(values).sort();
  let s = 0;
  for (let i = 0; i < v.length; i++) s = (s + (((i + 1) * (v[i] ?? 0)) % MOD)) % MOD;
  return s;
}

export class MinHeap {
  private a: number[] = [];
  get size(): number {
    return this.a.length;
  }
  push(x: number): void {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if ((a[p] ?? 0) <= (a[i] ?? 0)) break;
      [a[p], a[i]] = [a[i] ?? 0, a[p] ?? 0];
      i = p;
    }
  }
  pop(): number {
    const a = this.a;
    const top = a[0] ?? 0;
    const last = a.pop() ?? 0;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && (a[l] ?? 0) < (a[m] ?? 0)) m = l;
        if (r < a.length && (a[r] ?? 0) < (a[m] ?? 0)) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i] ?? 0, a[m] ?? 0];
        i = m;
      }
    }
    return top;
  }
}
