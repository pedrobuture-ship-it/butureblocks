// @vitest-environment node
// Confere os livros da Biblioteca: estrutura, textos nos dois idiomas e, nas atividades, que a solução de referência
// dá a saída esperada no CPython E no tradutor (Python → C → GCC). `LIB_GEN=1 npx vitest run src/library` regrava
// `expected.json` a partir do CPython (a saída esperada nunca é escrita à mão).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sameOutput } from "../learn/check";
import { loc } from "../learn/localize";
import { val, type Program } from "../learn/types";
import { cForBuild, translatePy } from "@/py/translate";
import { ALL_TERMS, BOOK_ITEMS, BOOK_TRACKS, BOOKS } from "./books";
import { TERMS } from "./h";
import { SOLUTIONS } from "./solutions";

const have = (cmd: string): boolean => {
  try {
    execFileSync(cmd, ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const pythonOk = (): boolean => {
  try {
    const v = execFileSync("python3", ["-c", "import sys; print(sys.version_info[1] if sys.version_info[0] == 3 else 0)"], { encoding: "utf8" });
    return process.platform === "linux" && Number(v.trim()) >= 12;
  } catch {
    return false;
  }
};
const ready = have("gcc") && pythonOk();
const GEN = process.env.LIB_GEN === "1";
const dir = mkdtempSync(join(tmpdir(), "btlib-"));
const programs = BOOK_ITEMS.filter((i): i is Program => i.kind === "program");

function cpython(code: string, input: string, tag: string): string {
  const f = join(dir, `${tag}.py`);
  writeFileSync(f, code);
  const r = spawnSync("python3", ["-I", f], { input, encoding: "utf8", timeout: 20000 });
  return r.stdout + (r.status === 0 ? "" : `\n[CPython falhou: ${r.stderr.split("\n").slice(-3).join(" | ")}]`);
}

function viaC(code: string, tag: string): string {
  const res = translatePy(code, { lang: "en" });
  if (!res.ok) throw new Error(`${tag}: tradução falhou: ${res.errors.map((e) => `${e.line}:${e.col} ${e.message}`).join(" | ")}`);
  const py = join(dir, `${tag}.py`);
  const c = join(dir, `${tag}.c`);
  const exe = join(dir, tag);
  writeFileSync(py, code);
  writeFileSync(c, cForBuild(res, py));
  execFileSync("gcc", ["-std=gnu17", "-Wall", "-Wextra", "-Wno-unused-function", "-Wno-unused-parameter", "-Wno-unused-variable", c, "-o", exe, "-lm"], { stdio: ["ignore", "pipe", "pipe"] });
  return exe;
}

const runExe = (exe: string, input: string, ms = 20000): string => spawnSync(exe, { input, encoding: "utf8", timeout: ms }).stdout;

describe("livros: estrutura", () => {
  it("a estante tem os 4 livros prontos e a capa em breve", () => {
    expect(BOOKS.filter((b) => b.status === "available").map((b) => b.id)).toEqual(["so", "arq", "redes", "engsw", "logica", "ciber"]);
    expect(BOOKS.filter((b) => b.status === "soon").map((b) => b.id)).toEqual([]);
    for (const b of BOOKS) expect(!!b.track, b.id).toBe(b.status === "available");
  });
  it("ids únicos com prefixo bk-, capítulos com 3 ou mais páginas, textos nos dois idiomas", () => {
    const ids = BOOK_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of BOOK_TRACKS) {
      expect(t.id.startsWith("bk-")).toBe(true);
      expect(t.modules.length, t.id).toBe(t.id === "bk-cy" ? 10 : 8);
      for (const m of t.modules) {
        expect(m.id.startsWith("bk-"), m.id).toBe(true);
        expect(m.items.length, m.id).toBeGreaterThanOrEqual(3);
        expect(m.items.some((i) => i.kind === "quiz"), `${m.id} sem quiz`).toBe(true);
      }
    }
    for (const x of BOOK_ITEMS) {
      expect(x.id.startsWith("bk-"), x.id).toBe(true);
      const en = loc(x, "en");
      // títulos de quiz como "Quiz: HTTP" são iguais nos dois idiomas
      if (x.kind !== "quiz") expect(en.title, `${x.id} sem título em inglês`).not.toBe(x.title);
      if (x.kind === "lesson") {
        expect(x.body.length, x.id).toBeGreaterThan(400);
        expect((en as typeof x).body, `${x.id} sem corpo em inglês`).not.toBe(x.body);
      }
      if (x.kind === "quiz") {
        expect(x.questions.length, x.id).toBeGreaterThanOrEqual(4);
        x.questions.forEach((q, i) => {
          const e = (en as typeof x).questions[i];
          expect(e?.q, `${x.id} q${i} sem inglês`).not.toBe(q.q);
          if (q.type === "choice") expect(q.answer).toBeLessThan(q.options.length);
        });
      }
      if (x.kind === "program") {
        expect(x.tests.length, x.id).toBeGreaterThanOrEqual(3);
        expect(SOLUTIONS[x.id], `solução de ${x.id}`).toBeTruthy();
        expect((en as typeof x).brief, `${x.id} sem enunciado em inglês`).not.toBe(x.brief);
      }
    }
  });
  it("glossário: termos com id único, nos dois idiomas, de páginas que existem", () => {
    const ids = ALL_TERMS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const pages = new Set(BOOK_ITEMS.map((i) => i.id));
    for (const k of Object.keys(TERMS)) expect(pages.has(k), `termos de página inexistente ${k}`).toBe(true);
    for (const t of ALL_TERMS) {
      expect(t.term[0].length, t.id).toBeGreaterThan(0);
      expect(t.term[1].length, t.id).toBeGreaterThan(0);
      expect(t.def[0].length, t.id).toBeGreaterThan(15);
      expect(t.def[1].length, t.id).toBeGreaterThan(15);
    }
    expect(ALL_TERMS.length).toBeGreaterThanOrEqual(50);
  });
});

if (GEN) {
  describe.runIf(ready)("gerar expected.json a partir do CPython", () => {
    it("grava", async () => {
      const { writeFileSync: w } = await import("node:fs");
      const out: Record<string, string[]> = {};
      for (const p of programs) out[p.id] = p.tests.map((t, i) => cpython(SOLUTIONS[p.id] ?? "", val(t.input), `${p.id}-g${i}`));
      w(new URL("./expected.json", import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
    }, 600000);
  });
} else {
  describe.runIf(ready)("atividades: a solução de referência passa em todos os testes", () => {
    for (const p of programs) {
      it(
        p.id,
        () => {
          const code = SOLUTIONS[p.id] ?? "";
          p.tests.forEach((t, i) => {
            const real = cpython(code, val(t.input), `${p.id}-p${i}`);
            expect(sameOutput(real, val(t.expected)), `${p.id} #${i} CPython deu ${JSON.stringify(real.slice(0, 120))}, esperado ${JSON.stringify(val(t.expected).slice(0, 120))}`).toBe(true);
          });
          const exe = viaC(code, p.id);
          p.tests.forEach((t, i) => {
            const got = runExe(exe, val(t.input));
            expect(sameOutput(got, val(t.expected)), `${p.id} #${i} traduzido deu ${JSON.stringify(got.slice(0, 120))}, esperado ${JSON.stringify(val(t.expected).slice(0, 120))}`).toBe(true);
          });
        },
        60000,
      );
    }
  });
  describe.runIf(ready)("segurança das atividades", () => {
    it("o código inicial traduz e não passa em todos os testes; a saída esperada não é vazia", () => {
      for (const p of programs) {
        const exe = viaC(p.starter, `${p.id}-starter`);
        const allPass = p.tests.every((t) => sameOutput(runExe(exe, val(t.input), 4000), val(t.expected)));
        expect(allPass, `${p.id}: o código inicial já passa nos testes`).toBe(false);
        for (const t of p.tests) expect(val(t.expected).trim().length, p.id).toBeGreaterThan(0);
      }
    }, 600000);
  });
}
