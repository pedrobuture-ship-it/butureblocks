// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import { closeSync, mkdirSync, mkdtempSync, openSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sameOutput } from "./check";
import { compose, needsCompose } from "./compose";
import { fitClass } from "./fit";
import { SOL as SA } from "./solutions/algoritmos";
import { C_ITEMS as ITEMS, TRACKS } from "./tracks";
import { COMPLEXITIES, val, type Program } from "./types";
import { SLOW } from "./solutions/slow";
import { SOL as S1 } from "./solutions/ed1";
import { SOL as S2 } from "./solutions/ed2";
import { SOL as SN } from "./solutions/analise";

const SOLUTIONS: Record<string, string> = { ...SA, ...S1, ...S2, ...SN };
const dir = mkdtempSync(join(tmpdir(), "cbuture-learn-"));

/** Roda com stdin vindo de arquivo (evita EPIPE). Devolve null se estourar o tempo. */
function run(exe: string, input: string, ms: number): string | null {
  const cwd = join(dir, "run");
  mkdirSync(cwd, { recursive: true });
  const f = `${exe}.in`;
  writeFileSync(f, input);
  const fd = openSync(f, "r");
  try {
    const r = spawnSync(exe, { stdio: [fd, "pipe", "pipe"], timeout: ms, cwd, maxBuffer: 64 * 1024 * 1024 });
    if (r.error) return null;
    return r.stdout.toString();
  } finally {
    closeSync(fd);
  }
}

function compile(p: Program, user: string, tag: string, werror: boolean): string {
  const src = join(dir, `${tag}.c`);
  const exe = join(dir, tag);
  writeFileSync(src, needsCompose(p) ? compose(p, user) : user);
  execFileSync("gcc", ["-O0", "-Wall", "-Wextra", "-Wno-misleading-indentation", ...(werror ? ["-Werror"] : []), src, "-o", exe, "-lm"], { stdio: ["ignore", "pipe", "pipe"] });
  return exe;
}

describe("conteúdo", () => {
  it("ids únicos e campos obrigatórios", () => {
    const ids = ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of ITEMS) {
      expect(x.title.length, x.id).toBeGreaterThan(0);
      expect(x.xp, x.id).toBeGreaterThan(0);
      if (x.kind === "lesson") expect(x.body.length, x.id).toBeGreaterThan(80);
      if (x.kind === "program") {
        expect(x.brief.length, x.id).toBeGreaterThan(20);
        expect(x.hint.length, x.id).toBeGreaterThan(5);
        expect(x.tests.length, x.id).toBeGreaterThanOrEqual(1);
        if (x.tests.length < 3) expect(x.id).toBe("m01-first-access");
        expect(SOLUTIONS[x.id], `solução de ${x.id}`).toBeTruthy();
      }
      if (x.kind === "quiz") {
        expect(x.questions.length, x.id).toBeGreaterThanOrEqual(4);
        for (const q of x.questions) {
          expect(q.explain.length, x.id).toBeGreaterThan(5);
          if (q.type === "choice") {
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(q.answer).toBeLessThan(q.options.length);
          }
          if (q.type === "order") expect(q.items.length).toBeGreaterThanOrEqual(3);
        }
      }
      if (x.kind === "lab") {
        expect(COMPLEXITIES).toContain(x.answer);
        expect(SOLUTIONS[x.id], `solução de ${x.id}`).toBeTruthy();
      }
    }
  });
  it("conta de itens por trilha", () => {
    const counts = Object.fromEntries(TRACKS.map((t) => [t.id, t.modules.reduce((s, m) => s + m.items.length, 0)]));
    console.log("itens por trilha:", counts, "total", ITEMS.length);
    expect(ITEMS.length).toBeGreaterThanOrEqual(125);
  });
});

describe("exercícios: a solução de referência passa em todos os testes", () => {
  for (const p of ITEMS) {
    if (p.kind !== "program") continue;
    it(p.id, () => {
      const exe = compile(p, SOLUTIONS[p.id] ?? "", p.id, true);
      for (const t of p.tests) {
        const input = val(t.input);
        const out = run(exe, input, (t.ms ?? 4000) * 3);
        const expected = val(t.expected);
        expect(out !== null && sameOutput(out, expected), `${p.id} entrada=${JSON.stringify(input.slice(0, 80))} esperado=${JSON.stringify(expected.slice(0, 80))} obtido=${JSON.stringify((out ?? "TIMEOUT").slice(0, 80))}`).toBe(true);
      }
    });
  }
});

describe("exercícios de desempenho: a solução lenta é reprovada", () => {
  for (const p of ITEMS) {
    if (p.kind !== "program" || !p.perf) continue;
    it(p.id, () => {
      expect(SLOW[p.id], `solução lenta de ${p.id}`).toBeTruthy();
      const exe = compile(p, SLOW[p.id] ?? "", `${p.id}-slow`, false);
      const failed = p.tests.some((t) => {
        const out = run(exe, val(t.input), t.ms ?? 2000);
        return out === null || !sameOutput(out, val(t.expected));
      });
      expect(failed, `${p.id}: a solução lenta passou, o limite de tempo não separa`).toBe(true);
    }, 60000);
  }
});

describe("laboratórios: a medição bate com a resposta", () => {
  for (const l of ITEMS) {
    if (l.kind !== "lab") continue;
    it(l.id, () => {
      const exe = join(dir, l.id);
      const src = join(dir, `${l.id}.c`);
      writeFileSync(src, SOLUTIONS[l.id] ?? "");
      execFileSync("gcc", ["-O0", "-Wall", "-Wextra", "-Werror", src, "-o", exe, "-lm"]);
      const pts = l.ns.map((n) => ({ n, ops: Number((run(exe, `${n}\n`, 10000) ?? "").trim()) }));
      expect(pts.every((x) => x.ops > 0)).toBe(true);
      expect(fitClass(pts)).toBe(l.answer);
    });
  }
});

describe("fitClass", () => {
  const mk = (f: (n: number) => number) => [8, 16, 32, 64, 128, 256].map((n) => ({ n, ops: Math.round(f(n)) }));
  it("reconhece as classes", () => {
    expect(fitClass(mk((n) => n))).toBe("O(n)");
    expect(fitClass(mk((n) => 3 * n + 5))).toBe("O(n)");
    expect(fitClass(mk((n) => (n * n) / 2))).toBe("O(n²)");
    expect(fitClass(mk((n) => n * Math.log2(n)))).toBe("O(n log n)");
    expect(fitClass(mk((n) => Math.log2(n) + 1))).toBe("O(log n)");
    expect(fitClass(mk((n) => n ** 3))).toBe("O(n³)");
    expect(fitClass([4, 8, 12, 16, 20].map((n) => ({ n, ops: 2 ** n })))).toBe("O(2ⁿ)");
  });
});

describe("segurança dos exercícios", () => {
  it("nenhum código inicial já passa em todos os testes", () => {
    for (const p of ITEMS) {
      if (p.kind !== "program") continue;
      const src = join(dir, `starter-${p.id}.c`);
      const exe = join(dir, `starter-${p.id}`);
      writeFileSync(src, needsCompose(p) ? compose(p, p.starter) : p.starter);
      execFileSync("gcc", [src, "-o", exe, "-lm"], { stdio: "pipe" }); // o código inicial precisa compilar
      const allPass = p.tests.every((t) => {
        const out = run(exe, val(t.input), t.ms ?? 4000);
        return out !== null && sameOutput(out, val(t.expected));
      });
      expect(allPass, `${p.id}: o código inicial já passa nos testes`).toBe(false);
    }
  }, 120000);
  it("o detector acusa vazamento e erro de free duplo, e aceita o programa correto", () => {
    const leaks = ITEMS.find((i) => i.kind === "program" && i.id === "a-vetor-dinamico") as Program;
    const ok = SOLUTIONS["a-vetor-dinamico"] ?? "";
    const leaky = ok.replace("free(v);", "");
    const twice = ok.replace("free(v);", "free(v);free(v);");
    const out = (code: string, tag: string) => run(compile(leaks, code, tag, false), "3\n1 2 3\n", 4000) ?? "";
    // no Windows a saída em modo texto vem com \r\n
    expect(out(ok, "leak-ok").replace(/\r\n/g, "\n")).toBe("6\n");
    expect(out(leaky, "leak-bad")).toContain("VAZAMENTO");
    expect(out(twice, "leak-twice")).toContain("ERRO");
  });
  it("compose preserva os números de linha do aluno", () => {
    const p = ITEMS.find((i) => i.kind === "program" && i.id === "a-trocar") as Program;
    const src = join(dir, "lines.c");
    writeFileSync(src, compose(p, "#include <stdio.h>\nvoid trocar(int *a, int *b) {\n    int erro = ;\n}\n"));
    let err = "";
    try {
      execFileSync("gcc", ["-fsyntax-only", src], { stdio: "pipe" });
    } catch (e) {
      err = String((e as { stderr?: Buffer }).stderr ?? "");
    }
    expect(err).toMatch(/lines\.c:3:/);
  });
});
