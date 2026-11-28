import { parseLine } from "@/asm/isa";
import type { Program } from "../types";

/** Chama uma função do aluno (convenção System V: rdi, rsi, rdx, rcx) e confere os registradores preservados. */
export const THUNK = `# Harness dos exercícios: chama a função do aluno e confere rbx, rbp e r12–r15.
    .globl buture_call
    .text
buture_call:
    push rbp
    push rbx
    push r12
    push r13
    push r14
    push r15
    push r9
    mov rax, rdi
    mov rdi, rsi
    mov rsi, rdx
    mov rdx, rcx
    mov rcx, r8
    movabs rbx, 0x1111111111111111
    movabs rbp, 0x2222222222222222
    movabs r12, 0x3333333333333333
    movabs r13, 0x4444444444444444
    movabs r14, 0x5555555555555555
    movabs r15, 0x6666666666666666
    call rax
    xor r8d, r8d
    movabs r11, 0x1111111111111111
    cmp rbx, r11
    setne r10b
    or r8b, r10b
    movabs r11, 0x2222222222222222
    cmp rbp, r11
    setne r10b
    or r8b, r10b
    movabs r11, 0x3333333333333333
    cmp r12, r11
    setne r10b
    or r8b, r10b
    movabs r11, 0x4444444444444444
    cmp r13, r11
    setne r10b
    or r8b, r10b
    movabs r11, 0x5555555555555555
    cmp r14, r11
    setne r10b
    or r8b, r10b
    movabs r11, 0x6666666666666666
    cmp r15, r11
    setne r10b
    or r8b, r10b
    pop r9
    movzx r8d, r8b
    or dword ptr [r9], r8d
    pop r15
    pop r14
    pop r13
    pop r12
    pop rbx
    pop rbp
    ret
`;

const PRELUDE = `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef long long i64;
extern i64 buture_call(void *fn, i64 a, i64 b, i64 c, i64 d, int *bad) __attribute__((sysv_abi));
static int bad_abi = 0;
#define CALL(f, a, b, c, d) buture_call((void *)(f), (i64)(a), (i64)(b), (i64)(c), (i64)(d), &bad_abi)
static i64 rd(void) { char b[64]; if (scanf("%63s", b) != 1) return 0; return b[0] == '-' ? (i64)strtoll(b, 0, 0) : (i64)strtoull(b, 0, 0); }
`;

export const asmNeedsCompose = (p: Program): boolean => !!p.asm && !!(p.asm.fns?.length || p.asm.main);

/** Arquivos que o app monta para testar um exercício de assembly. O primeiro é o do aluno. */
export function composeAsm(p: Program, doc: string): { name: string; content: string }[] | string {
  const spec = p.asm;
  if (!spec || !asmNeedsCompose(p)) return doc;
  const globls = spec.fns?.length ? `\n    .globl ${spec.fns.join(", ")}\n` : "";
  const decls = (spec.fns ?? []).map((f) => `extern void ${f}(void);`).join("\n");
  const harness = `${PRELUDE}${decls}\n${spec.decls ?? ""}\nint main(void) {\n${spec.main ?? ""}\n    if (bad_abi) printf("ERRO: sua função alterou rbx, rbp ou r12–r15 e não restaurou\\n");\n    return 0;\n}\n`;
  return [
    // as linhas do aluno ficam intactas e no mesmo lugar: o `.globl` vem depois
    { name: "user.s", content: `${doc}${doc.endsWith("\n") ? "" : "\n"}${globls}` },
    { name: "harness.c", content: harness },
    { name: "thunk.s", content: THUNK },
  ];
}

/** Conta as instruções do código do aluno (sem rótulos, diretivas e comentários). */
export function countInstructions(doc: string): number {
  let n = 0;
  for (const line of doc.split("\n")) {
    const p = parseLine(line);
    if (p.op && !p.op.startsWith(".")) n++;
  }
  return n;
}
