import { describe, expect, it } from "vitest";
import { distance, parseAsmOutput, suggestMnemonic } from "./asm";

describe("tradutor de erros de assembly", () => {
  it("distância e sugestão", () => {
    expect(distance("mvo", "mov")).toBe(1);
    expect(suggestMnemonic("mvo")).toBe("mov");
    expect(suggestMnemonic("addd")).toBe("add");
    expect(suggestMnemonic("zzzzzz")).toBeUndefined();
  });
  it("instrução inexistente com sugestão e linha", () => {
    const [d] = parseAsmOutput("{standard input}:3: Error: no such instruction: `mvo rbx,2'", "pt");
    expect(d).toMatchObject({ line: 3, severity: "error" });
    expect(d?.friendly?.title).toContain("mvo");
    expect(d?.friendly?.tip).toContain("mov");
  });
  it("ponto e vírgula vira dica de comentário", () => {
    const [d] = parseAsmOutput("t.s:5: Error: no such instruction: `comment'", "pt", "a\nb\nc\nd\n mov rax, 1 ; comment");
    expect(d?.friendly?.title).toContain(";");
    expect(d?.friendly?.tip).toContain("#");
  });
  it("tamanho ambíguo, operandos e tipos", () => {
    const out = parseAsmOutput(
      ["Assembler messages:", "x.s:2: Error: ambiguous operand size for `mov'", "x.s:3: Error: number of operands mismatch for `add'", "x.s:4: Error: operand type mismatch for `mov'"].join("\n"),
      "en",
    );
    expect(out.map((d) => d.line)).toEqual([2, 3, 4]);
    expect(out[0]?.friendly?.tip).toContain("qword ptr");
    expect(out.every((d) => d.friendly)).toBe(true);
  });
  it("falta de main e referência indefinida com linha", () => {
    const out = parseAsmOutput(
      [
        "/usr/bin/ld: /usr/lib/gcc/x86_64-pc-linux-gnu/16/../../../../lib/crt1.o: in function `_start':",
        "(.text+0x1b): undefined reference to `main'",
        "/usr/bin/ld: /tmp/x.s:7: undefined reference to `prnt_int'",
        "collect2: error: ld returned 1 exit status",
      ].join("\n"),
      "pt",
    );
    expect(out[0]?.friendly?.title).toContain("main");
    expect(out[1]).toMatchObject({ line: 7 });
    expect(out[1]?.friendly?.tip).toContain("print_int");
  });
  it("avisos e linhas sem número", () => {
    const out = parseAsmOutput("x.s:9: Warning: end of file not at end of a line; newline inserted", "pt");
    expect(out[0]).toMatchObject({ severity: "warning", line: 9 });
  });
});
