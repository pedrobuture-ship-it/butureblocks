// Normalização: dependências funcionais, fecho, chaves candidatas, forma normal e decomposição em 3FN.
// Os atributos são letras (A, B, C…); as dependências, "A,B->C; C->D".
export interface Fd {
  l: string;
  r: string;
}
const sortStr = (s: string): string => [...new Set(s)].sort().join("");

export function parseFds(text: string): Fd[] {
  return text
    .split(/[;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const [l, r] = x.split(/->|→/);
      return { l: sortStr((l ?? "").replace(/[^A-Za-z]/g, "")), r: sortStr((r ?? "").replace(/[^A-Za-z]/g, "")) };
    });
}
export const fmtFd = (f: Fd): string => `${f.l.split("").join(",")} → ${f.r.split("").join(",")}`;

export function closure(attrs: string, fds: Fd[]): string {
  const c = new Set(attrs);
  let changed = true;
  while (changed) {
    changed = false;
    for (const f of fds) {
      if ([...f.l].every((a) => c.has(a))) {
        for (const a of f.r) {
          if (!c.has(a)) {
            c.add(a);
            changed = true;
          }
        }
      }
    }
  }
  return [...c].sort().join("");
}

const subsets = (s: string): string[] => {
  const out: string[] = [];
  const n = s.length;
  for (let m = 1; m < 1 << n; m++) out.push([...s].filter((_, i) => m & (1 << i)).join(""));
  return out.sort((a, b) => a.length - b.length || a.localeCompare(b));
};

/** Chaves candidatas (superchaves mínimas). */
export function keys(all: string, fds: Fd[]): string[] {
  const sup = subsets(sortStr(all)).filter((s) => closure(s, fds).length === sortStr(all).length);
  return sup.filter((s) => !sup.some((o) => o !== s && o.length < s.length && [...o].every((a) => s.includes(a))));
}

export const isSuper = (x: string, all: string, fds: Fd[]): boolean => closure(x, fds).length === sortStr(all).length;
const nontrivial = (fds: Fd[]): Fd[] => fds.map((f) => ({ l: f.l, r: [...f.r].filter((a) => !f.l.includes(a)).join("") })).filter((f) => f.r);

export type Nf = "1FN" | "2FN" | "3FN" | "FNBC";
export function normalForm(all: string, fds: Fd[]): Nf {
  const ks = keys(all, fds);
  const prime = new Set(ks.join(""));
  const nt = nontrivial(fds);
  if (nt.every((f) => isSuper(f.l, all, fds))) return "FNBC";
  if (nt.every((f) => isSuper(f.l, all, fds) || [...f.r].every((a) => prime.has(a)))) return "3FN";
  // 2FN: nenhum atributo não primo depende de parte de uma chave
  for (const k of ks) {
    if (k.length < 2) continue;
    for (const s of subsets(k)) {
      if (s.length === k.length) continue;
      if ([...closure(s, fds)].some((a) => !s.includes(a) && !prime.has(a))) return "1FN";
    }
  }
  return "2FN";
}

/** Cobertura mínima: lados direitos unitários, sem atributos extras à esquerda e sem dependências redundantes. */
export function minimalCover(fds: Fd[]): Fd[] {
  let g: Fd[] = nontrivial(fds).flatMap((f) => [...f.r].map((a) => ({ l: f.l, r: a })));
  g = g.map((f) => {
    let l = f.l;
    for (const a of f.l) {
      const t = l.replace(a, "");
      if (t && closure(t, g).includes(f.r)) l = t;
    }
    return { l, r: f.r };
  });
  const uniq = new Map(g.map((f) => [`${f.l}>${f.r}`, f]));
  g = [...uniq.values()];
  for (const f of [...g]) {
    const rest = g.filter((o) => o !== f);
    if (closure(f.l, rest).includes(f.r)) g = rest;
  }
  return g;
}

/** Decomposição em 3FN por síntese (preserva dependências e a junção sem perda). */
export function synth3nf(all: string, fds: Fd[]): string[] {
  const cover = minimalCover(fds);
  const byL = new Map<string, string>();
  for (const f of cover) byL.set(f.l, sortStr((byL.get(f.l) ?? "") + f.r));
  let rels = [...byL].map(([l, r]) => sortStr(l + r));
  const ks = keys(all, fds);
  if (!rels.some((r) => ks.some((k) => [...k].every((a) => r.includes(a))))) rels.push(ks[0] as string);
  rels = rels.filter((r, i) => !rels.some((o, j) => j !== i && o.length >= r.length && [...r].every((a) => o.includes(a)) && (o.length > r.length || j < i)));
  const left = [...sortStr(all)].filter((a) => !rels.some((r) => r.includes(a))).join("");
  if (left) rels.push(left);
  return rels.sort();
}

export const sameSet = (a: string, b: string): boolean => sortStr(a.replace(/[^A-Za-z]/g, "")) === sortStr(b.replace(/[^A-Za-z]/g, ""));
export const sameList = (a: string, b: string[]): boolean => {
  const x = a.split(/[;,\s]+/).map((t) => sortStr(t.replace(/[^A-Za-z]/g, ""))).filter(Boolean).sort();
  return x.length === b.length && x.every((t, i) => t === [...b].map(sortStr).sort()[i]);
};
