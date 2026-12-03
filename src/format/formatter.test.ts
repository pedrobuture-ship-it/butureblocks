// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import * as wasm from "@wasm-fmt/clang-format/node";
import { ITEMS } from "@/learn/tracks";
import { TEMPLATES } from "@/lib/templates";
import { runWithInput } from "@/lib/test-run";
import { formatCode, setBackend, stripSpace } from "./formatter";
import type { StyleId } from "./style";

beforeAll(() => setBackend(wasm));

const MESSY = `#include <stdio.h>
int main( void ){
int i,total=0;
for(i=0;i<10;i++){ total+=i; }
if(total>10){printf("grande %d\\n",total);}
else
{
printf("pequeno\\n");
}
    switch(i){
case 1: break;
default: break;}
 return 0;}
`;

describe("formatCode", () => {
  it("arruma código bagunçado no estilo ButureBlocks", async () => {
    const out = await formatCode(MESSY, "buture");
    expect(out).toContain("int main(void) {");
    expect(out).toContain("    int i, total = 0;");
    expect(out).toContain("for (i = 0; i < 10; i++) {");
    expect(out).toContain("} else {");
    expect(out).toContain("        printf(\"pequeno\\n\");");
    expect(out).toContain("    switch (i) {\n        case 1:\n            break;");
  });
  it("é idempotente", async () => {
    for (const style of ["buture", "kr", "allman"] as StyleId[]) {
      const once = await formatCode(MESSY, style);
      expect(await formatCode(once, style), style).toBe(once);
    }
  });
  it("os três estilos diferem só na posição das chaves", async () => {
    const [a = "", k = "", l = ""] = await Promise.all((["buture", "kr", "allman"] as StyleId[]).map((s) => formatCode(MESSY, s)));
    expect(a).toContain("int main(void) {");
    expect(k).toContain("int main(void)\n{");
    expect(k).toContain("if (total > 10) {");
    expect(l).toContain("if (total > 10)\n    {");
    expect(stripSpace(a)).toBe(stripSpace(k));
    expect(stripSpace(a)).toBe(stripSpace(l));
  });
  it("não reordena includes nem mexe em comentários", async () => {
    const src = '#include <string.h>\n#include <stdio.h>\n\n// comentário   com   espaços\nint main(void){return 0;}\n';
    const out = await formatCode(src, "buture");
    expect(out.indexOf("string.h")).toBeLessThan(out.indexOf("stdio.h"));
    expect(out).toContain("// comentário   com   espaços");
  });
  it("formata só um intervalo de linhas", async () => {
    const src = "int  a  =  1;\nint  b  =  2;\nint  c  =  3;\n";
    const out = await formatCode(src, "buture", { lines: [2, 2] });
    expect(out).toBe("int  a  =  1;\nint b = 2;\nint  c  =  3;\n");
  });
  it(".clang-format do projeto vence o estilo escolhido", async () => {
    const out = await formatCode("int main(){if(1){return 0;}}\n", "buture", { projectStyle: "BasedOnStyle: LLVM\nIndentWidth: 2\n" });
    expect(out).toContain("\n  if (1) {\n    return 0;");
  });
  it("código com erro de sintaxe ainda é formatado sem perder nada", async () => {
    const src = 'int main(void){\nprintf("oi")\nreturn 0;\n';
    const out = await formatCode(src, "buture");
    expect(stripSpace(out)).toBe(stripSpace(src));
  });
  it("recusa resultado que mude mais do que espaços", async () => {
    setBackend({ format: (c) => c + "x", format_line_range: (c) => c });
    await expect(formatCode("int a;\n", "buture")).rejects.toThrow(/mais do que espaços/);
    setBackend(wasm);
  });
});

describe("formatar nunca muda o programa", () => {
  const dir = mkdtempSync(join(tmpdir(), "buture-fmt-"));
  const strip = (s: string) => s.replace(/^[ \t]+/gm, ""); // tira toda a indentação
  it("os 10 modelos, sem indentação, voltam EXATAMENTE ao que escrevi", async () => {
    for (const t of TEMPLATES) {
      for (const lang of ["pt", "en"] as const) {
        const original = t.code(lang);
        expect(await formatCode(strip(original), "buture"), `${t.id}/${lang}`).toBe(original);
      }
    }
  });
  it("modelos e starters compilam e produzem a mesma saída antes e depois, nos 3 estilos", async () => {
    const programs = [...TEMPLATES.map((t) => ({ id: t.id, src: t.code("pt"), input: "Ana\n30\n7\n" })), ...ITEMS.flatMap((m) => (m.kind === "program" && !m.harness && !m.wrapMain && !m.leaks ? [{ id: m.id, src: m.starter, input: "3\n1 2 3\n" }] : [])).slice(0, 14)];
    for (const p of programs) {
      // bagunça só FORA das strings (dentro delas o espaço faz parte do programa)
      const messy = strip(p.src).replace(/"(?:[^"\\]|\\.)*"|[ \t]?([=+<>])[ \t]?/g, (m, op?: string) => op ?? m).replace(/\) \{/g, "){");
      const base = join(dir, p.id);
      writeFileSync(`${base}.c`, p.src);
      execFileSync("gcc", [`${base}.c`, "-o", base]);
      const ref = runWithInput(base, p.input);
      for (const style of ["buture", "kr", "allman"] as StyleId[]) {
        const f = await formatCode(messy, style);
        writeFileSync(`${base}-${style}.c`, f);
        execFileSync("gcc", [`${base}-${style}.c`, "-o", `${base}-${style}`]);
        expect(runWithInput(`${base}-${style}`, p.input), `${p.id}/${style}`).toBe(ref);
      }
    }
  });
  it("formata arquivo de 700 linhas em menos de 300 ms (depois do aquecimento)", async () => {
    const big = Array.from({ length: 45 }, (_, i) => strip((TEMPLATES[i % TEMPLATES.length]?.code("pt") ?? "")).replace(/main/g, `main${i}`)).join("\n");
    await formatCode(big, "buture");
    const t0 = performance.now();
    await formatCode(big, "buture");
    const ms = performance.now() - t0;
    expect(ms, `${ms.toFixed(0)} ms`).toBeLessThan(300);
  });
});
