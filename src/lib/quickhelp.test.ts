import { describe, expect, it } from "vitest";
import { C_DOCS, quickHelp } from "./quickhelp";

describe("ajuda rápida", () => {
  it("assembly: instrução, registrador, biblioteca e diretiva", () => {
    expect(quickHelp("mov", "asm", "pt")?.sig).toContain("destino");
    expect(quickHelp("EAX", "asm", "en")?.extra?.[0]?.v).toBe("32 bits");
    expect(quickHelp("print_int", "asm", "pt")?.title).toBe("print_int");
    expect(quickHelp(".globl", "asm", "pt")?.text).toContain("ligador");
    expect(quickHelp("banana", "asm", "pt")).toBeNull();
  });
  it("C: função da libc com cabeçalho", () => {
    expect(quickHelp("printf", "c", "pt")?.extra?.[0]?.v).toBe("#include <stdio.h>");
    expect(quickHelp("main", "c", "pt")).toBeNull();
    for (const [name, d] of Object.entries(C_DOCS)) {
      expect(d.sig, name).toContain(name);
      expect(d.pt.length, name).toBeGreaterThan(5);
      expect(d.en.length, name).toBeGreaterThan(5);
    }
  });
});
