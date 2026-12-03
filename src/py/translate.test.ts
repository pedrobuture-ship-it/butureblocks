import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { groupByLine, parseGccAsm } from "@/asm/crossref";
import { cBlocks, cForAsmView, cForBuild, cStandalone, PY_ASM_TAG, translatePy } from "./translate";

const tr = (src: string, lang: "pt" | "en" = "pt") => translatePy(src, { lang });

describe("tradutor Python → C: erros", () => {
  it("avisa sintaxe com linha e coluna", () => {
    const r = tr('print("oi"\nx = 1\n');
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.line).toBeGreaterThan(0);
  });
  it("recusa recursos fora do subconjunto com mensagem útil", () => {
    const r = tr("f = lambda x: x\n", "en");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.message.length).toBeGreaterThan(10);
  });
  it("nome inexistente aponta a linha", () => {
    const r = tr("a = 1\nprint(b)\n");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.line).toBe(2);
  });
  it("tipos incompatíveis na mesma variável dão erro didático", () => {
    const r = tr('x = 1\nx = "a"\n', "en");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.line).toBe(2);
  });
  it("programa vazio ou só comentário traduz", () => {
    expect(tr("# nada\n").ok).toBe(true);
    expect(tr("").ok).toBe(true);
  });
  it("mensagens saem no idioma pedido", () => {
    const pt = tr("print(b)\n", "pt").errors[0]?.message;
    const en = tr("print(b)\n", "en").errors[0]?.message;
    expect(pt).not.toBe(en);
  });
});

describe("tradutor Python → C: mapeamento", () => {
  const src = "def f(n):\n    return n + 1\n\nx = f(2)\nprint(x)\n";
  it("cForBuild põe #line com o arquivo .py e define BT_FILE", () => {
    const r = tr(src);
    expect(r.ok).toBe(true);
    const c = cForBuild(r, "/tmp/a b/prog.py");
    expect(c).toContain('#define BT_FILE "prog.py"');
    expect(c).toContain('#line 2 "/tmp/a b/prog.py"');
  });
  it("escapa barras invertidas do caminho do Windows", () => {
    const c = cForBuild(tr(src), "C:\\Users\\aluno\\prog.py");
    expect(c).toContain('#line 1 "C:\\\\Users\\\\aluno\\\\prog.py"');
  });
  it("cBlocks agrupa o C pela linha de Python e começa pelo include", () => {
    const b = cBlocks(tr(src));
    expect(b[0]?.py).toBeNull();
    expect(b.some((x) => x.py === 4)).toBe(true);
  });
  it("cStandalone traz o runtime e o Python como comentário", () => {
    const c = cStandalone(tr(src), src);
    expect(c).toContain("int main");
    expect(c).toContain("x = f(2)");
  });
});

describe("assembly de Python", () => {
  it("liga as instruções às linhas do .py", () => {
    const r = tr("def dobro(n):\n    return n * 2\n\nprint(dobro(21))\n");
    expect(r.ok).toBe(true);
    const asm = execFileSync("gcc", ["-S", "-O0", "-g0", "-masm=intel", "-fverbose-asm", "-x", "c", "-", "-o", "-"], { input: cForAsmView(r), encoding: "utf8" });
    // sem -g, o GCC não marca .loc: o app usa -g para gerar; aqui só confirmamos que a visão sem corpo de biblioteca compila
    expect(asm).toContain("dobro");
    expect(asm).not.toContain("bt_idiv:");
  });
  it("parseGccAsm aceita a marca <python> com -g", () => {
    const r = tr("def dobro(n):\n    return n * 2\n\nprint(dobro(21))\n");
    const asm = execFileSync("gcc", ["-S", "-O0", "-g", "-masm=intel", "-x", "c", "-", "-o", "-"], { input: cForAsmView(r), encoding: "utf8" });
    const blocks = groupByLine(parseGccAsm(asm, PY_ASM_TAG));
    expect(blocks.some((b) => b.cline === 2)).toBe(true);
    expect(blocks.some((b) => b.cline === 4)).toBe(true);
  });
});

describe("modelos de Python", () => {
  it("todos traduzem, nos dois idiomas", async () => {
    const { PY_TEMPLATES } = await import("./templates");
    for (const t of PY_TEMPLATES)
      for (const lang of ["pt", "en"] as const) {
        const r = translatePy(t.code(lang), { lang });
        expect(r.errors.map((e) => `${t.id}/${lang}: ${e.line} ${e.message}`)).toEqual([]);
      }
  });
});

describe("inteiros de 64 bits", () => {
  const run = (src: string): { out: string; err: string; code: number } => {
    const res = tr(src, "en");
    expect(res.errors).toEqual([]);
    const dir = mkdtempSync(join(tmpdir(), "btpy-"));
    try {
      writeFileSync(join(dir, "p.c"), cForBuild(res, join(dir, "p.py")));
      execFileSync("gcc", ["-std=gnu17", "-w", "-o", join(dir, "p"), join(dir, "p.c"), "-lm"]);
      const r = spawnSync(join(dir, "p"), { encoding: "utf8" });
      return { out: r.stdout.replace(/\r\n/g, "\n"), err: r.stderr.replace(/\r\n/g, "\n"), code: r.status ?? -1 };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };
  it("2 ** 70 vira OverflowError, não zero", () => {
    const r = run("print(2 ** 70)\n");
    expect(r.code).toBe(1);
    expect(r.err).toContain("OverflowError");
    expect(r.err).toContain("line 1");
  });
  it("fibonacci que passa de 64 bits estoura na linha da soma", () => {
    const r = run("a = 0\nb = 1\nfor i in range(100):\n    a, b = b, a + b\nprint(a)\n");
    expect(r.err).toContain("OverflowError");
    expect(r.err).toContain("line 4");
  });
  it("acumulador e produto são conferidos; contas pequenas continuam simples", () => {
    expect(run("t = 1\nfor i in range(1, 30):\n    t *= i\nprint(t)\n").err).toContain("OverflowError");
    expect(run("t = 9223372036854775807\nt += t\n").err).toContain("OverflowError");
    expect(run("print(sum([9223372036854775807, 1]))\n").err).toContain("OverflowError");
    expect(run("print(1 << 70)\n").err).toContain("OverflowError");
    const ok = run("t = 0\nfor i in range(10):\n    t += i * 2 + 1\nprint(t, 2 ** 62, 3 << 4)\n");
    expect(ok.out).toBe("100 4611686018427387904 48\n");
  });
  it("o C gerado mantém i + 1 e n - 1 sem chamada", () => {
    const c = cBlocks(tr("n = int(input())\nprint(n + 1, n - 1, n * 2)\n"))
      .flatMap((b) => b.lines)
      .join("\n");
    expect(c).toContain("n + 1");
    expect(c).toContain("n - 1");
    expect(c).toContain("bt_mul(n, 2");
  });
});

describe("tradutor Python → C: classes", () => {
  const cls = "class P:\n    def __init__(self, x):\n        self.x = x\n\n";
  it("traduz classe em struct, construtor e método", () => {
    const r = tr(cls + "    def dobro(self):\n        return self.x * 2\n\np = P(2)\nprint(p.dobro())\n", "en");
    expect(r.ok).toBe(true);
    const c = r.lines.map((l) => l.text).join("\n");
    expect(c).toContain("struct P {");
    expect(c).toContain("P *P_new(");
    expect(c).toContain("P_dobro(p)");
  });
  it("recusa campo que não existe", () => {
    const r = tr(cls + "p = P(1)\nprint(p.y)\n", "en");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.message).toContain('no field "y"');
  });
  it("recusa argumentos a mais no construtor", () => {
    expect(tr(cls + "p = P(1, 2)\n", "en").ok).toBe(false);
  });
  it("recusa ordenar sem __lt__", () => {
    const r = tr(cls + "xs = [P(2), P(1)]\nxs.sort()\n", "en");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.message).toContain("__lt__");
  });
  it("recusa objeto com __eq__ sem __hash__ como chave", () => {
    const r = tr(cls + "    def __eq__(self, o):\n        return self.x == o.x\n\nd = {P(1): 1}\n", "en");
    expect(r.ok).toBe(false);
    expect(r.errors[0]?.message).toContain("__hash__");
  });
  it("recusa self.x fora do __init__ como campo novo", () => {
    const r = tr(cls + "    def m(self):\n        self.novo = 1\n\np = P(1)\np.m()\n", "en");
    expect(r.ok).toBe(false);
  });
});
