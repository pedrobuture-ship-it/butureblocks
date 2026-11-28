import { describe, expect, it } from "vitest";
import { crashHint, dataLabels, fmtValue, parseMemoryBytes, parseRegisterNames, parseRegisterValues, qwords, stackSlots } from "./regs";
import { parseMi } from "./mi";

describe("registradores via MI", () => {
  const names = parseRegisterNames(parseMi('^done,register-names=["rax","rbx","rip","eflags"]'));
  it("nomes e valores", () => {
    expect(names).toEqual(["rax", "rbx", "rip", "eflags"]);
    const v = parseRegisterValues(parseMi('^done,register-values=[{number="0",value="0x2a"},{number="2",value="0x401126"},{number="3",value="0x246"}]'), names);
    expect(v).toEqual({ rax: "2a", rip: "401126", eflags: "246" });
  });
  it("formatos", () => {
    expect(fmtValue("2a", "hex")).toBe("0x000000000000002a");
    expect(fmtValue("ffffffffffffffff", "dec")).toBe("-1");
    expect(fmtValue("ffffffffffffffff", "udec")).toBe("18446744073709551615");
    expect(fmtValue("41", "chr")).toBe("'A'");
    expect(fmtValue("5", "bin")).toBe("…00000101");
  });
});

describe("memória e pilha", () => {
  it("lê bytes e monta qwords", () => {
    const m = parseMemoryBytes(parseMi('^done,memory=[{begin="0x7ffe0000",offset="0x0",end="0x7ffe0010",contents="2a00000000000000ffffffffffffffff"}]'));
    expect(m?.begin).toBe(0x7ffe0000n);
    expect(qwords(m?.bytes ?? [])).toEqual([42n, 0xffffffffffffffffn]);
    const slots = stackSlots(m as NonNullable<typeof m>, { rsp: "7ffe0000", rbp: "7ffe0008" }, "ret");
    expect(slots[0]?.tags).toEqual(["rsp", "ret"]);
    expect(slots[1]?.tags).toEqual(["rbp"]);
  });
  it("rótulos de dados", () => {
    expect(dataLabels(".text\nmain:\n.data\nmsg: .asciz \"a\"\nv: .quad 1\n.bss\nbuf: .zero 8\n.text\nfim:")).toEqual([
      { name: "msg", section: "data" },
      { name: "v", section: "data" },
      { name: "buf", section: "bss" },
    ]);
  });
});

describe("dicas de falha", () => {
  it("pilha desalinhada, ret ruim, divisão", () => {
    expect(crashHint("SIGSEGV", "movaps xmmword ptr [rsp+0x10],xmm0", { rsp: "7ffe0008" }, false, "pt")).toContain("alinhamento");
    expect(crashHint("SIGSEGV", "ret", { rsp: "7ffe0000", rip: "401000" }, true, "pt")).toContain("push");
    expect(crashHint("SIGSEGV", "mov rax,QWORD PTR [rbx]", { rsp: "7ffe0000", rip: "401000" }, true, "en")).toContain("invalid memory");
    expect(crashHint("SIGFPE", "idiv rcx", {}, true, "pt")).toContain("cqo");
    expect(crashHint("SIGILL", null, {}, true, "pt")).toContain("ret");
  });
});
