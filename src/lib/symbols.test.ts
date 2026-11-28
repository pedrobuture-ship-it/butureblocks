import { describe, expect, it } from "vitest";
import { listSymbols, symbolAt, wordAt } from "./symbols";

const C = `#include <stdio.h>

static int soma(int a, int b)
{
    return a + b;
}

int main(void) {
    for (int i = 0; i < 3; i++) {
        printf("%d", soma(i, 1));
    }
    return 0;
}
`;

describe("símbolos", () => {
  it("acha funções em C, com a chave na linha seguinte também", () => {
    expect(listSymbols(C, "c")).toEqual([
      { name: "soma", line: 3 },
      { name: "main", line: 8 },
    ]);
  });
  it("função que contém a linha", () => {
    expect(symbolAt(C, 5, "c")?.name).toBe("soma");
    expect(symbolAt(C, 10, "c")?.name).toBe("main");
    expect(symbolAt(C, 1, "c")).toBeNull();
  });
  it("rótulos em assembly (locais não contam como função)", () => {
    const asm = "    .globl main\nmain:\n    mov rax, 1\n.laco:\n    dec rax\nfim:\n    ret\n";
    expect(listSymbols(asm, "asm").map((s) => s.name)).toEqual(["main", "fim"]);
    expect(symbolAt(asm, 5, "asm")?.name).toBe("main");
  });
  it("palavra sob o cursor", () => {
    expect(wordAt("    mov rax, [rbx]", 9)).toBe("rax");
    expect(wordAt("    call print_int", 10)).toBe("print_int");
    expect(wordAt("    .globl main", 6)).toBe(".globl");
    expect(wordAt("   ", 2)).toBe("");
  });
});
