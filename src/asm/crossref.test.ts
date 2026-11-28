// @vitest-environment node
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { groupByLine, parseGccAsm, toAsmSource } from "./crossref";

const C = `int dobro(int x) {
    int y = x * 2;
    return y + 1;
}
int main(void) { return dobro(4); }
`;

const LINUX = process.platform === "linux";

function gcc(opt: number): string | null {
  if (!LINUX) return null;
  const r = spawnSync(
    "gcc",
    ["-S", "-masm=intel", "-g", `-O${opt}`, "-fno-asynchronous-unwind-tables", "-fcf-protection=none", "-fno-stack-protector", "-fno-pie", "-fno-ident", "-x", "c", "-", "-o", "-"],
    { input: C, encoding: "utf8" },
  );
  return r.status === 0 ? r.stdout : null;
}

describe("assembly do GCC ligado ao C", () => {
  const raw = gcc(0);
  it.skipIf(raw === null)("agrupa instruções por linha de C e tira o ruído", () => {
    const entries = parseGccAsm(raw ?? "");
    const text = entries.map((e) => e.text).join("\n");
    expect(text).not.toMatch(/\.cfi|\.loc|\.file|Ldebug|\.ident/);
    expect(entries.some((e) => e.kind === "label" && e.text === "dobro:")).toBe(true);
    const blocks = groupByLine(entries);
    const lines = blocks.map((b) => b.cline).filter((x) => x !== null);
    expect(lines).toContain(2);
    expect(lines).toContain(3);
    const l2 = blocks.find((b) => b.cline === 2);
    expect(l2?.entries.map((e) => e.text).join(" ")).toMatch(/add|imul|shl|lea/);
  });
  it.skipIf(raw === null)("-O2 gera menos instruções que -O0", () => {
    const n = (o: number) => parseGccAsm(gcc(o) ?? "").filter((e) => e.kind === "ins").length;
    expect(n(2)).toBeLessThan(n(0));
  });
  it.skipIf(raw === null)("vira um .s que monta e roda", () => {
    const src = toAsmSource(parseGccAsm(raw ?? ""), C);
    expect(src).toContain(".globl main");
    expect(src).toContain("# int y = x * 2;");
    const asm = spawnSync("gcc", ["-x", "assembler", "-", "-no-pie", "-Wa,-msyntax=intel,-mnaked-reg", "-o", "/tmp/cbuture-crossref-test"], { input: src, encoding: "utf8" });
    expect(asm.stderr).toBe("");
    expect(spawnSync("/tmp/cbuture-crossref-test").status).toBe(9);
  });
});
