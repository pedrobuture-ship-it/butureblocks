const M = (body: string, section = ""): string => `    .globl main\n${section ? `${section}\n` : ""}    .text\nmain:\n${body}\n    xor eax, eax\n    ret\n`;
const PI = "    mov rdi, rax\n    call print_int\n    call print_nl";
const F = (name: string, body: string): string => `    .text\n${name}:\n${body}\n`;

export const SOL: Record<string, string> = {
  "s4-p-div8": M("    call read_int\n    mov rdi, rax\n    lea rax, [rdi + 7]\n    test rdi, rdi\n    cmovs rdi, rax\n    sar rdi, 3\n    call print_int\n    call print_nl"),
  "s4-p-arredonda": M(`    call read_int\n    add rax, 15\n    and rax, -16\n${PI}`),
  "s4-f-minimo": F("minimo", "    mov rax, rsi\n    cmp rdi, rsi\n    cmovl rax, rdi\n    ret"),
  "s4-f-sinal": F("sinal", "    xor eax, eax\n    test rdi, rdi\n    setg al\n    sets dl\n    movzx edx, dl\n    sub rax, rdx\n    ret"),
  "s4-f-bswap": F("inverter_bytes", "    mov rax, rdi\n    bswap rax\n    ret"),
  "s4-f-popcnt": F("contar_bits", "    popcnt rax, rdi\n    ret"),
  "s4-f-rotacao": F("girar", "    mov rcx, rsi\n    mov rax, rdi\n    rol rax, cl\n    ret"),
  "s4-f-alinha": F("alinha16", "    lea rax, [rdi + 15]\n    and rax, -16\n    ret"),
  "s4-f-media": `    .data\nmetade: .double 0.5\n    .text\nmedia:\n    addsd xmm0, xmm1\n    mulsd xmm0, qword ptr [rip + metade]\n    ret\n`,
  "s4-f-hipotenusa": F("hipotenusa", "    mulsd xmm0, xmm0\n    mulsd xmm1, xmm1\n    addsd xmm0, xmm1\n    sqrtsd xmm0, xmm0\n    ret"),
};
