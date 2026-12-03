// @vitest-environment node
// Confere as trilhas de Python: cada solução de referência dá a saída esperada no CPython E no tradutor (Python → C → GCC).
// `PY_GEN=1 npx vitest run src/learn/py` regrava `expected.json` a partir do CPython (a saída esperada nunca é escrita à mão).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sameOutput } from "../check";
import { fitClass } from "../fit";
import { PY_ITEMS, PY_TRACKS } from "../tracks";
import { val, type Program } from "../types";
import { cForBuild, translatePy } from "@/py/translate";
import { composePy } from "./compose";
import { PY_SOLUTIONS } from "./solutions";

const have = (cmd: string): boolean => {
  try {
    execFileSync(cmd, ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
/** Só no Linux e com Python 3.12 ou mais novo: as mensagens de erro do CPython mudam entre versões, e o Windows termina linhas com \r\n. */
const pythonOk = (): boolean => {
  try {
    const v = execFileSync("python3", ["-c", "import sys; print(sys.version_info[1] if sys.version_info[0] == 3 else 0)"], { encoding: "utf8" });
    return process.platform === "linux" && Number(v.trim()) >= 12;
  } catch {
    return false;
  }
};
const ready = have("gcc") && pythonOk();
const GEN = process.env.PY_GEN === "1";
const dir = mkdtempSync(join(tmpdir(), "btpy-learn-"));
const programs = PY_ITEMS.filter((i): i is Program => i.kind === "program");
const full = (p: Program, user: string): string => (p.harness ? composePy(p, user) : user);

function cpython(code: string, input: string, tag: string): string {
  const f = join(dir, `${tag}.py`);
  writeFileSync(f, code);
  const r = spawnSync("python3", ["-I", f], { input, encoding: "utf8", timeout: 20000 });
  return r.stdout + (r.status === 0 ? "" : `\n[CPython falhou: ${r.stderr.split("\n").slice(-3).join(" | ")}]`);
}

function viaC(code: string, tag: string): { exe: string } {
  const res = translatePy(code, { lang: "en" });
  if (!res.ok) throw new Error(`${tag}: tradução falhou: ${res.errors.map((e) => `${e.line}:${e.col} ${e.message}`).join(" | ")}`);
  const py = join(dir, `${tag}.py`);
  const c = join(dir, `${tag}.c`);
  const exe = join(dir, tag);
  writeFileSync(py, code);
  writeFileSync(c, cForBuild(res, py));
  execFileSync("gcc", ["-std=gnu17", "-Wall", "-Wextra", "-Wno-unused-function", "-Wno-unused-parameter", "-Wno-unused-variable", c, "-o", exe, "-lm"], { stdio: ["ignore", "pipe", "pipe"] });
  return { exe };
}

const runExe = (exe: string, input: string, ms = 20000): string => {
  const r = spawnSync(exe, { input, encoding: "utf8", timeout: ms });
  return r.stdout;
};

describe("trilhas de Python: conteúdo", () => {
  it("ids únicos, com prefixo py-, e campos obrigatórios", () => {
    const ids = PY_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of PY_ITEMS) {
      expect(x.id.startsWith("py-"), x.id).toBe(true);
      expect(x.title.length, x.id).toBeGreaterThan(0);
      if (x.kind === "lesson") expect(x.body.length, x.id).toBeGreaterThan(200);
      if (x.kind === "program") {
        expect(x.brief.length, x.id).toBeGreaterThan(20);
        expect(x.tests.length, x.id).toBeGreaterThanOrEqual(1);
        expect(PY_SOLUTIONS[x.id], `solução de ${x.id}`).toBeTruthy();
      }
      if (x.kind === "quiz") expect(x.questions.length, x.id).toBeGreaterThanOrEqual(4);
      if (x.kind === "lab") expect(PY_SOLUTIONS[x.id], `solução de ${x.id}`).toBeTruthy();
    }
    for (const t of PY_TRACKS) for (const m of t.modules) expect(m.items.length, m.id).toBeGreaterThanOrEqual(3);
  });
  it("conta de itens", () => {
    const by = (k: string) => PY_ITEMS.filter((i) => i.kind === k).length;
    console.log(`python: ${PY_ITEMS.length} itens (aulas ${by("lesson")}, exercícios ${by("program")}, quizzes ${by("quiz")}, labs ${by("lab")})`);
    expect(PY_ITEMS.length).toBeGreaterThan(0);
  });
});

if (GEN) {
  describe.runIf(ready)("gerar expected.json a partir do CPython", () => {
    it("grava", async () => {
      const { writeFileSync: w } = await import("node:fs");
      const out: Record<string, string[]> = {};
      for (const p of programs) {
        const code = full(p, PY_SOLUTIONS[p.id] ?? "");
        out[p.id] = p.tests.map((t, i) => cpython(code, val(t.input), `${p.id}-g${i}`));
      }
      w(new URL("./expected.json", import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
    }, 600000);
  });
} else {
  describe.runIf(ready)("exercícios: a solução de referência passa em todos os testes", () => {
    for (const p of programs) {
      it(
        p.id,
        () => {
          const code = full(p, PY_SOLUTIONS[p.id] ?? "");
          // 1) o CPython confirma a saída esperada
          p.tests.forEach((t, i) => {
            const real = cpython(code, val(t.input), `${p.id}-p${i}`);
            expect(sameOutput(real, val(t.expected)), `${p.id} #${i} CPython deu ${JSON.stringify(real.slice(0, 120))}, esperado ${JSON.stringify(val(t.expected).slice(0, 120))}`).toBe(true);
          });
          // 2) o tradutor (Python → C → GCC) dá a mesma saída
          const { exe } = viaC(code, p.id);
          p.tests.forEach((t, i) => {
            const got = runExe(exe, val(t.input));
            expect(sameOutput(got, val(t.expected)), `${p.id} #${i} traduzido deu ${JSON.stringify(got.slice(0, 120))}, esperado ${JSON.stringify(val(t.expected).slice(0, 120))}`).toBe(true);
          });
        },
        60000,
      );
    }
  });

  describe.runIf(ready)("segurança dos exercícios", () => {
    it("nenhum código inicial já passa em todos os testes (e todos traduzem)", () => {
      for (const p of programs) {
        const code = full(p, p.starter);
        const { exe } = viaC(code, `${p.id}-starter`);
        const allPass = p.tests.every((t) => sameOutput(runExe(exe, val(t.input), 4000), val(t.expected)));
        expect(allPass, `${p.id}: o código inicial já passa nos testes`).toBe(false);
      }
    }, 600000);
    it("a saída esperada nunca é vazia (a não ser que o exercício peça isso)", () => {
      for (const p of programs) for (const t of p.tests) expect(val(t.expected).trim().length, p.id).toBeGreaterThan(0);
    });
  });

  describe.runIf(ready && PY_ITEMS.some((i) => i.kind === "lab"))("laboratórios: a medição bate com a resposta", () => {
    for (const l of PY_ITEMS) {
      if (l.kind !== "lab") continue;
      it(l.id, () => {
        const { exe } = viaC(PY_SOLUTIONS[l.id] ?? "", l.id);
        const pts = l.ns.map((n) => ({ n, ops: Number(runExe(exe, `${n}\n`).trim()) }));
        expect(pts.every((x) => x.ops > 0)).toBe(true);
        expect(fitClass(pts)).toBe(l.answer);
      }, 60000);
    }
  });
}
