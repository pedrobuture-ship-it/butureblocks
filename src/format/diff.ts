// Diff por linha: transforma "texto velho → texto novo" em poucas edições pequenas.
// Assim o CodeMirror preserva cursor, histórico e marcadores nas linhas que não mudaram.

export interface Edit {
  from: number;
  to: number;
  insert: string;
}

const MAX_CELLS = 4_000_000;

const num = (a: ArrayLike<number>, i: number): number => a[i] ?? 0;
const str = (a: string[], i: number): string => a[i] ?? "";

/** LCS por linhas; devolve pares [i, k] de linhas iguais, em ordem. */
function matches(a: string[], b: string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  if (n * m > MAX_CELLS) return [];
  const w = m + 1;
  const dp = new Uint32Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * w + j] = a[i] === b[j] ? num(dp, (i + 1) * w + j + 1) + 1 : Math.max(num(dp, (i + 1) * w + j), num(dp, i * w + j + 1));
    }
  }
  const out: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push([i, j]);
      i++;
      j++;
    } else if (num(dp, (i + 1) * w + j) >= num(dp, i * w + j + 1)) i++;
    else j++;
  }
  return out;
}

export function diffToEdits(oldText: string, newText: string): Edit[] {
  if (oldText === newText) return [];
  const a = oldText.split("\n");
  const b = newText.split("\n");
  const starts: number[] = [];
  let off = 0;
  for (const l of a) {
    starts.push(off);
    off += l.length + 1;
  }
  const start = (i: number) => num(starts, i);
  const endOf = (i: number) => start(i) + str(a, i).length;

  // prefixo e sufixo comuns
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const am = a.slice(pre, a.length - suf);
  const bm = b.slice(pre, b.length - suf);

  // casa linhas ignorando espaços: o formatador muda a indentação de quase tudo, e o que importa
  // é saber QUAL linha virou qual (assim cursor e breakpoints seguem a linha certa)
  const key = (l: string) => l.replace(/\s+/g, "");
  const pairs = matches(am.map(key), bm.map(key)).map(([i, k]) => [i + pre, k + pre] as [number, number]);
  pairs.push([a.length - suf, b.length - suf]); // sentinela
  const edits: Edit[] = [];
  let i0 = pre;
  let k0 = pre;
  for (const [i1, k1] of pairs) {
    if (i1 > i0 || k1 > k0) block(i0, i1, k0, k1);
    if (i1 < a.length - suf) lineEdit(i1, k1); // linha pareada que só difere em espaços
    i0 = i1 + 1;
    k0 = k1 + 1;
  }
  return edits;

  function lineEdit(i: number, k: number): void {
    const o = str(a, i);
    const nw = str(b, k);
    if (o === nw) return;
    let p = 0;
    while (p < o.length && p < nw.length && o[p] === nw[p]) p++;
    let s = 0;
    while (s < o.length - p && s < nw.length - p && o[o.length - 1 - s] === nw[nw.length - 1 - s]) s++;
    edits.push({ from: start(i) + p, to: start(i) + o.length - s, insert: nw.slice(p, nw.length - s) });
  }

  function block(i: number, j: number, k: number, l: number): void {
    if (j - i === l - k) {
      // mesmo número de linhas: troca só o miolo de cada linha
      for (let t = 0; t < j - i; t++) lineEdit(i + t, k + t);
      return;
    }
    const ins = b.slice(k, l);
    if (j === i) {
      // só inserção
      if (i < a.length) edits.push({ from: start(i), to: start(i), insert: ins.join("\n") + "\n" });
      else edits.push({ from: endOf(a.length - 1), to: endOf(a.length - 1), insert: "\n" + ins.join("\n") });
    } else if (l === k) {
      // só remoção
      if (j < a.length) edits.push({ from: start(i), to: start(j), insert: "" });
      else edits.push({ from: i > 0 ? endOf(i - 1) : 0, to: endOf(j - 1), insert: "" });
    } else {
      edits.push({ from: start(i), to: endOf(j - 1), insert: ins.join("\n") });
    }
  }
}

export function applyEdits(text: string, edits: Edit[]): string {
  let out = "";
  let pos = 0;
  for (const e of [...edits].sort((x, y) => x.from - y.from)) {
    out += text.slice(pos, e.from) + e.insert;
    pos = e.to;
  }
  return out + text.slice(pos);
}
