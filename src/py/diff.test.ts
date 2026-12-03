// Teste diferencial: o mesmo programa roda no CPython e no caminho Python → C → GCC; a saída tem de ser idêntica.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { cForBuild, translatePy } from "./translate";
import { FAILING as FAILING0, SAMPLES as SAMPLES0, type Sample } from "./programs";
import { POO_FAILING, POO_SAMPLES } from "./programs_poo";

const SAMPLES = [...SAMPLES0, ...POO_SAMPLES];
const FAILING = [...FAILING0, ...POO_FAILING];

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
const dir = mkdtempSync(join(tmpdir(), "cbuture-py-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function viaC(s: Sample, tag: string): { out: string; err: string; code: number | null } {
  const res = translatePy(s.src, { lang: "en" });
  if (!res.ok) throw new Error(`tradução falhou: ${res.errors.map((e) => `${e.line}:${e.col} ${e.message}`).join("; ")}`);
  const py = join(dir, `${tag}.py`);
  const c = join(dir, `${tag}.c`);
  const exe = join(dir, tag);
  writeFileSync(py, s.src);
  writeFileSync(c, cForBuild(res, py));
  const cc = spawnSync("gcc", ["-std=gnu17", "-Wall", "-Wno-unused-function", "-Wno-unused-variable", "-Wno-unused-but-set-variable", c, "-o", exe, "-lm"], { encoding: "utf8" });
  if (cc.status !== 0) throw new Error(`gcc falhou:\n${cc.stderr}\n${cForBuild(res, py).split("\n").slice(-60).join("\n")}`);
  const run = spawnSync(exe, [], { input: s.stdin ?? "", encoding: "utf8" });
  return { out: run.stdout, err: run.stderr, code: run.status };
}

function viaPython(s: Sample, tag: string): { out: string; err: string; code: number | null } {
  const py = join(dir, `${tag}-ref.py`);
  writeFileSync(py, s.src);
  const run = spawnSync("python3", ["-I", py], { input: s.stdin ?? "", encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  return { out: run.stdout, err: run.stderr, code: run.status };
}

describe.skipIf(!ready)("Python → C: mesma saída do CPython", () => {
  SAMPLES.forEach((s, i) => {
    it(s.name, () => {
      const a = viaPython(s, `s${i}`);
      const b = viaC(s, `s${i}`);
      expect(a.code).toBe(0);
      expect(b.out).toBe(a.out);
      expect(b.code).toBe(0);
    });
  });
  FAILING.forEach((s, i) => {
    it(`erro em execução: ${s.name}`, () => {
      const a = viaPython(s, `f${i}`);
      const b = viaC(s, `f${i}`);
      expect(a.code).toBe(1);
      expect(b.code).toBe(1);
      // a última linha do traceback é a mensagem do erro
      const last = (t: string): string => t.trim().split("\n").pop() ?? "";
      expect(last(b.err)).toBe(last(a.err));
      expect(b.err).toMatch(/line \d+/);
    });
  });
});
