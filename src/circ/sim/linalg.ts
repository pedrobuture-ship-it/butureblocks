/** Resolve A·x = b por eliminação de Gauss com pivotamento parcial. A (n×n, linha a linha) e b são alterados; a solução fica em b. */
export function luSolve(A: Float64Array, b: Float64Array, n: number): boolean {
  for (let k = 0; k < n; k++) {
    let p = k;
    let best = Math.abs(A[k * n + k] as number);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(A[i * n + k] as number);
      if (v > best) {
        best = v;
        p = i;
      }
    }
    if (best < 1e-300) return false;
    if (p !== k) {
      for (let j = 0; j < n; j++) {
        const t = A[k * n + j] as number;
        A[k * n + j] = A[p * n + j] as number;
        A[p * n + j] = t;
      }
      const t = b[k] as number;
      b[k] = b[p] as number;
      b[p] = t;
    }
    const piv = A[k * n + k] as number;
    for (let i = k + 1; i < n; i++) {
      const f = (A[i * n + k] as number) / piv;
      if (f === 0) continue;
      for (let j = k; j < n; j++) A[i * n + j] = (A[i * n + j] as number) - f * (A[k * n + j] as number);
      b[i] = (b[i] as number) - f * (b[k] as number);
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i] as number;
    for (let j = i + 1; j < n; j++) s -= (A[i * n + j] as number) * (b[j] as number);
    b[i] = s / (A[i * n + i] as number);
  }
  return true;
}

/** O mesmo com números complexos (partes real e imaginária em vetores separados). */
export function luSolveC(Ar: Float64Array, Ai: Float64Array, br: Float64Array, bi: Float64Array, n: number): boolean {
  for (let k = 0; k < n; k++) {
    let p = k;
    let best = 0;
    for (let i = k; i < n; i++) {
      const re = Ar[i * n + k] as number;
      const im = Ai[i * n + k] as number;
      const m = re * re + im * im;
      if (m > best) {
        best = m;
        p = i;
      }
    }
    if (best < 1e-300) return false;
    if (p !== k) {
      for (let j = 0; j < n; j++) {
        let t = Ar[k * n + j] as number;
        Ar[k * n + j] = Ar[p * n + j] as number;
        Ar[p * n + j] = t;
        t = Ai[k * n + j] as number;
        Ai[k * n + j] = Ai[p * n + j] as number;
        Ai[p * n + j] = t;
      }
      let t = br[k] as number;
      br[k] = br[p] as number;
      br[p] = t;
      t = bi[k] as number;
      bi[k] = bi[p] as number;
      bi[p] = t;
    }
    const pr = Ar[k * n + k] as number;
    const pi = Ai[k * n + k] as number;
    const pm = pr * pr + pi * pi;
    for (let i = k + 1; i < n; i++) {
      const ar = Ar[i * n + k] as number;
      const ai = Ai[i * n + k] as number;
      if (ar === 0 && ai === 0) continue;
      const fr = (ar * pr + ai * pi) / pm;
      const fi = (ai * pr - ar * pi) / pm;
      for (let j = k; j < n; j++) {
        const xr = Ar[k * n + j] as number;
        const xi = Ai[k * n + j] as number;
        Ar[i * n + j] = (Ar[i * n + j] as number) - (fr * xr - fi * xi);
        Ai[i * n + j] = (Ai[i * n + j] as number) - (fr * xi + fi * xr);
      }
      const yr = br[k] as number;
      const yi = bi[k] as number;
      br[i] = (br[i] as number) - (fr * yr - fi * yi);
      bi[i] = (bi[i] as number) - (fr * yi + fi * yr);
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    let sr = br[i] as number;
    let si = bi[i] as number;
    for (let j = i + 1; j < n; j++) {
      const xr = Ar[i * n + j] as number;
      const xi = Ai[i * n + j] as number;
      const yr = br[j] as number;
      const yi = bi[j] as number;
      sr -= xr * yr - xi * yi;
      si -= xr * yi + xi * yr;
    }
    const dr = Ar[i * n + i] as number;
    const di = Ai[i * n + i] as number;
    const dm = dr * dr + di * di;
    br[i] = (sr * dr + si * di) / dm;
    bi[i] = (si * dr - sr * di) / dm;
  }
  return true;
}
