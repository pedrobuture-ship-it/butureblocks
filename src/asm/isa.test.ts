import { describe, expect, it } from "vitest";
import { INSTRUCTIONS, instrOf, parseEflags, parseLine, predictJump, regInfo } from "./isa";

describe("tabela de instruções", () => {
  it("sem duplicatas e com explicação nos dois idiomas", () => {
    const ops = INSTRUCTIONS.map((i) => i.op);
    expect(new Set(ops).size).toBe(ops.length);
    for (const i of INSTRUCTIONS) {
      expect(i.pt.length, i.op).toBeGreaterThan(5);
      expect(i.en.length, i.op).toBeGreaterThan(5);
    }
    expect(instrOf("MOV")?.group).toBe("dados");
  });
  it("registradores e suas partes", () => {
    expect(regInfo("eax")).toMatchObject({ family: "rax", bits: 32 });
    expect(regInfo("al")?.parts).toEqual(["rax", "eax", "ax", "al"]);
    expect(regInfo("r9d")).toMatchObject({ family: "r9", bits: 32 });
    expect(regInfo("ah")?.family).toBe("rax");
    expect(regInfo("banana")).toBeUndefined();
  });
});

describe("flags e saltos", () => {
  it("lê eflags", () => {
    expect(parseEflags(0x246)).toMatchObject({ ZF: true, PF: true, SF: false, CF: false });
    expect(parseEflags(0x293)).toMatchObject({ CF: true, SF: true, ZF: false });
  });
  it("prevê saltos com e sem sinal", () => {
    const zf = parseEflags(0x246);
    expect(predictJump("    je .fim", zf)).toMatchObject({ taken: true, target: ".fim" });
    expect(predictJump("jne .fim", zf)?.taken).toBe(false);
    const neg = parseEflags(0x282); // SF=1 OF=0
    expect(predictJump("jl x", neg)?.taken).toBe(true);
    expect(predictJump("jb x", neg)?.taken).toBe(false);
    expect(predictJump("jge x", neg)?.taken).toBe(false);
    expect(predictJump("jmp x", neg)?.taken).toBe(true);
    expect(predictJump("mov rax, 1", neg)).toBeNull();
    expect(predictJump("loop: jz fim # volta", zf)).toMatchObject({ mnemonic: "jz", taken: true });
  });
});

describe("parseLine", () => {
  it("separa rótulo, instrução, operandos e comentário", () => {
    expect(parseLine("main: mov rax, [rbx+rcx*8] # ok")).toEqual({ label: "main", op: "mov", operands: ["rax", "[rbx+rcx*8]"], comment: "# ok" });
    expect(parseLine('msg: .asciz "a, # b"')).toMatchObject({ label: "msg", op: ".asciz", operands: ['"a, # b"'] });
    expect(parseLine("   ")).toEqual({ label: undefined, operands: [], comment: undefined });
  });
});
