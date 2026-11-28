import { describe, expect, it } from "vitest";
import { formatAsm } from "./format";

describe("formatador de assembly", () => {
  const messy = `.globl main
.text
main:
mov rax,   5      # cinco
   add  rax,rbx
loop:   dec rcx
   jnz   loop
lea rdi, [ rip+msg ]
  call print_str


ret
# fim
.data
msg: .asciz   "a,  b # c"`;
  it("alinha e é idempotente", () => {
    const a = formatAsm(messy);
    expect(a).toBe(
      [
        "    .globl  main",
        "    .text",
        "main:",
        "    mov     rax, 5                  # cinco",
        "    add     rax, rbx",
        "loop: dec     rcx",
        "    jnz     loop",
        "    lea     rdi, [rip+msg]",
        "    call    print_str",
        "",
        "",
        "    ret",
        "# fim",
        "    .data",
        'msg: .asciz  "a,  b # c"',

      ].join("\n"),
    );
    expect(formatAsm(a)).toBe(a);
  });
  it("mantém o número de linhas e o texto sem espaços", () => {
    const out = formatAsm(messy);
    expect(out.split("\n").length).toBe(messy.split("\n").length);
    expect(out.replace(/\s+/g, "")).toBe(messy.replace(/\s+/g, ""));
    expect(out).toContain('"a,  b # c"');
  });
  it("não mexe em linhas com ponto e vírgula", () => {
    expect(formatAsm("mov rax, 1 ; x ; y")).toBe("mov rax, 1 ; x ; y");
  });
});
