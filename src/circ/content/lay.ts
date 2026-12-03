// Leiaute automático dos circuitos das trilhas: uma "escada" com o trilho de cima, o de baixo (terra) e as peças em colunas.
// Peça em série fica sobre o trilho de cima; peça em paralelo desce do trilho de cima ao terra.
// Os números são escritos já em notação .cir (2.2k, 100n); `{R1}` é trocado pelo valor sorteado.
import { plain } from "../doc";

export interface Col {
  /** s: em série (trilho de cima), p: em paralelo (do trilho ao terra) */
  k: "s" | "p";
  t: string;
  id: string;
  v?: number | string;
  /** outras propriedades (model=2N2222, wave=sin…) */
  x?: string;
  /** rótulo do nó depois desta coluna */
  lab?: string;
  /** paralelo desenhado de baixo para cima (zener de regulador, fonte invertida) */
  up?: boolean;
  /** em série, com o sentido invertido (diodo ao contrário) */
  rev?: boolean;
}

const val = (v: number | string | undefined): string => (v === undefined ? "" : typeof v === "number" ? plain(v) : v);
export const S = (t: string, id: string, v?: number | string, o: Partial<Col> = {}): Col => ({ k: "s", t, id, v, ...o });
export const P = (t: string, id: string, v?: number | string, o: Partial<Col> = {}): Col => ({ k: "p", t, id, v, ...o });

export function ladder(cols: Col[], extra: string[] = [], title = ""): string {
  const out: string[] = [];
  if (title) out.push(`# ${title}`);
  let x = 0;
  let firstShunt = -1;
  let lastShunt = 0;
  const parts: string[] = [];
  const wires: string[] = [];
  const labels: string[] = [];
  cols.forEach((c, i) => {
    const tail = [val(c.v), c.x ?? ""].filter(Boolean).join(" ");
    if (c.k === "s") {
      parts.push(c.rev ? `${c.id} ${c.t} ${x + 4},0 r180 ${tail}`.trim() : `${c.id} ${c.t} ${x},0 r0 ${tail}`.trim());
      x += 4;
      if (i < cols.length - 1 || c.lab) wires.push(`W ${x},0 ${x + 4},0`);
      if (c.lab) labels.push(`@${c.lab} ${x + 2},0`);
      x += 4;
    } else {
      wires.push(`W ${x},0 ${x},2`, `W ${x},6 ${x},8`);
      parts.push(c.up ? `${c.id} ${c.t} ${x},6 r270 ${tail}`.trim() : `${c.id} ${c.t} ${x},2 r90 ${tail}`.trim());
      if (firstShunt < 0) firstShunt = x;
      lastShunt = x;
      if (c.lab) labels.push(`@${c.lab} ${x},0`);
      if (i < cols.length - 1) wires.push(`W ${x},0 ${x + 4},0`);
      x += 4;
    }
  });
  if (firstShunt >= 0) {
    if (lastShunt > firstShunt) wires.push(`W ${firstShunt},8 ${lastShunt},8`);
    parts.push(`GND1 GND ${firstShunt},8 r0`);
  }
  out.push(...parts, ...wires, ...labels, ...extra);
  return `${out.join("\n")}\n`;
}

/** Rótulos de nó ficam sobre fios: gira para cima os que o leiaute criou (o texto do rótulo é só o nome). */
export const net = (name: string, x: number, y: number): string => `@${name} ${x},${y}`;
