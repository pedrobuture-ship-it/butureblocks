// clang-format em WebAssembly (carregado só na primeira vez que alguém formata).
import type { StyleId } from "./style";
import { styleConfig } from "./style";

export interface Backend {
  format: (content: string, filename?: string, style?: string) => string;
  format_line_range: (content: string, from: number, to: number, filename?: string, style?: string) => string;
}

let backend: Promise<Backend> | null = null;

/** Troca o backend (usado nos testes, que rodam em Node sem precisar de init). */
export function setBackend(b: Backend | null): void {
  backend = b ? Promise.resolve(b) : null;
}

function load(): Promise<Backend> {
  backend ??= import("@wasm-fmt/clang-format/vite").then(async (m) => {
    await m.default();
    return m;
  });
  return backend;
}

/** Só espaços e quebras de linha podem mudar. Se isso falhar, algo deu muito errado e não aplicamos. */
export const stripSpace = (s: string): string => s.replace(/\s+/g, "");

export interface FormatOptions {
  /** `.clang-format` do projeto (vence o estilo escolhido) */
  projectStyle?: string | null;
  /** formatar só estas linhas (1-based, inclusive) */
  lines?: [number, number];
  filename?: string;
}

export async function formatCode(source: string, style: StyleId, opts: FormatOptions = {}): Promise<string> {
  const b = await load();
  const cfg = opts.projectStyle?.trim() ? opts.projectStyle : styleConfig(style);
  const file = opts.filename ?? "main.c";
  const out = opts.lines ? b.format_line_range(source, opts.lines[0], opts.lines[1], file, cfg) : b.format(source, file, cfg);
  if (stripSpace(out) !== stripSpace(source)) throw new Error("O formatador alterou mais do que espaços; nada foi aplicado.");
  return out;
}
